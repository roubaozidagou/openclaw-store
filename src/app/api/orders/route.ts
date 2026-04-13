import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import crypto from "crypto";
import { calculateCommission } from "@/lib/commission";
import { DeveloperTier } from "@/lib/developer-tier";
import { rateLimitByIp, getClientIp } from "@/lib/rate-limit";

// 生成唯一订单号：OC + 年月日 + 6位随机数
function generateOrderNo(): string {
  const now = new Date();
  const dateStr = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const random = crypto.randomInt(100000, 999999);
  return `OC${dateStr}${random}`;
}

// 创建订单
export async function POST(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 速率限制
    const ip = getClientIp(request);
    const ipLimit = rateLimitByIp(ip, 20, 60 * 1000);
    if (ipLimit.limited) {
      return ipLimit.response!;
    }

    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json(
        { success: false, error: "缺少产品ID" },
        { status: 400 }
      );
    }

    // 查询产品
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { developer: { select: { tier: true } } },
    });

    if (!product || product.status !== "PUBLISHED") {
      return NextResponse.json(
        { success: false, error: "产品不存在或已下架" },
        { status: 404 }
      );
    }

    // 检查用户是否已购买该产品（已有 PAID 状态的订单）
    const existingOrder = await prisma.order.findFirst({
      where: {
        userId: user.id,
        productId: product.id,
        status: "PAID",
      },
    });

    if (existingOrder) {
      return NextResponse.json(
        { success: false, error: "您已购买过该产品" },
        { status: 400 }
      );
    }

    // 计算分成（根据开发者等级）
    const amount = product.price;
    const developerTier = product.developer?.tier ?? DeveloperTier.BRONZE;
    const { platformFee, developerShare } = calculateCommission(amount, developerTier);

    // 生成唯一订单号
    let orderNo = generateOrderNo();
    // 确保订单号唯一
    let existing = await prisma.order.findUnique({ where: { orderNo } });
    while (existing) {
      orderNo = generateOrderNo();
      existing = await prisma.order.findUnique({ where: { orderNo } });
    }

    // 创建订单
    const order = await prisma.order.create({
      data: {
        orderNo,
        userId: user.id,
        productId: product.id,
        amount,
        platformFee,
        developerShare,
        status: "PENDING",
      },
      include: {
        product: {
          select: {
            name: true,
            slug: true,
            price: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        orderId: order.id,
        orderNo: order.orderNo,
        amount: order.amount,
        platformFee: order.platformFee,
        developerShare: order.developerShare,
        product: order.product,
      },
    });
  } catch (error) {
    logger.error("创建订单失败:", { error });
    return NextResponse.json(
      { success: false, error: "创建订单失败" },
      { status: 500 }
    );
  }
}

// 查询用户订单列表
export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");
    const orderNo = searchParams.get("orderNo");
    const status = searchParams.get("status");
    const isDeveloper = searchParams.get("developer") === "true";
    const page = parseInt(searchParams.get("page") || "1");
    let pageSize = parseInt(searchParams.get("pageSize") || "20");
    // L5: 分页参数上限校验
    pageSize = Math.min(pageSize, 100);

    // 查询单个订单
    if (orderId || orderNo) {
      const order = await prisma.order.findFirst({
        where: {
          userId: user.id,
          ...(orderId ? { id: orderId } : { orderNo: orderNo! }),
        },
        include: {
          product: {
            select: {
              name: true,
              slug: true,
              coverImage: true,
            },
          },
        },
      });

      if (!order) {
        return NextResponse.json(
          { success: false, error: "订单不存在" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data: order });
    }

    // 开发者模式：获取该开发者所有产品的订单
    if (isDeveloper) {
      const developer = await prisma.developer.findUnique({
        where: { userId: user.id },
      });

      if (!developer) {
        return NextResponse.json(
          { success: false, error: "您还不是开发者" },
          { status: 404 }
        );
      }

      const devWhere: any = { product: { developerId: developer.id } };
      if (status) {
        devWhere.status = status;
      }

      const [orders, total] = await Promise.all([
        prisma.order.findMany({
          where: devWhere,
          include: {
            product: {
              select: {
                name: true,
                slug: true,
                coverImage: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        prisma.order.count({ where: devWhere }),
      ]);

      return NextResponse.json({
        success: true,
        data: {
          orders,
          total,
          page,
          pageSize,
        },
      });
    }

    // 查询用户订单列表
    const where: any = { userId: user.id };
    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          product: {
            select: {
              name: true,
              slug: true,
              coverImage: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        orders,
        total,
        page,
        pageSize,
      },
    });
  } catch (error) {
    logger.error("查询订单失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取订单失败" },
      { status: 500 }
    );
  }
}
