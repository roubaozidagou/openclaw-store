import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { logger } from "@/lib/logger";
import { Prisma } from "@prisma/client";

// GET /api/admin/orders — 获取所有订单（支持状态筛选、分页、搜索）
export async function GET(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    let pageSize = parseInt(searchParams.get("pageSize") || "20");
    pageSize = Math.min(pageSize, 100);

    // 构建查询条件
    const where: Prisma.OrderWhereInput = {};

    if (status) {
      where.status = status as any;
    }

    if (search) {
      where.OR = [
        { orderNo: { contains: search, mode: "insensitive" } },
        { paymentNo: { contains: search, mode: "insensitive" } },
        { user: { email: { contains: search, mode: "insensitive" } } },
        { user: { nickname: { contains: search, mode: "insensitive" } } },
        { product: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              nickname: true,
            },
          },
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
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
    logger.error("获取订单列表失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取订单列表失败" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/orders — 更新订单状态（如退款）
export async function PUT(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const body = await request.json();
    const { orderId, status, reason } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { success: false, error: "缺少 orderId 或 status 参数" },
        { status: 400 }
      );
    }

    // 验证状态合法性
    const validStatuses = ["PENDING", "PAID", "CANCELLED", "REFUNDED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          error: `无效的订单状态，可选值：${validStatuses.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // 查找订单
    const order = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "订单不存在" },
        { status: 404 }
      );
    }

    // 退款操作：如果从 PAID 改为 REFUNDED，需要处理分成和余额
    if (order.status === "PAID" && status === "REFUNDED") {
      await prisma.$transaction(async (tx: any) => {
        // 更新订单状态
        await tx.order.update({
          where: { id: orderId },
          data: { status: "REFUNDED" },
        });

        // 查找并更新分成记录
        const commission = await tx.commission.findUnique({
          where: { orderId: order.id },
        });

        if (commission && commission.status !== "WITHHELD") {
          // 扣回开发者余额
          const developer = await tx.developer.findUnique({
            where: { id: commission.developerId },
          });

          if (developer) {
            const balance = Number(developer.balance);
            const currentTotalEarnings = Number(developer.totalEarnings);
            const shareToDeduct = commission.developerShare;
            const actualEarningsDeduction = Math.min(shareToDeduct, currentTotalEarnings);

            if (balance >= shareToDeduct) {
              await tx.developer.update({
                where: { id: commission.developerId },
                data: {
                  balance: { decrement: shareToDeduct },
                  totalEarnings: { decrement: actualEarningsDeduction },
                },
              });
            } else {
              // 余额不足时扣除全部余额
              await tx.developer.update({
                where: { id: commission.developerId },
                data: {
                  balance: 0,
                  totalEarnings: { decrement: actualEarningsDeduction },
                },
              });
            }
          }

          // 更新分成记录状态
          await tx.commission.update({
            where: { orderId: order.id },
            data: { status: "WITHHELD" },
          });
        }
      });

      return NextResponse.json({
        success: true,
        message: "订单已退款，相关分成已处理",
      });
    }

    // 其他状态变更
    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "订单状态已更新",
    });
  } catch (error) {
    logger.error("更新订单状态失败:", { error });
    return NextResponse.json(
      { success: false, error: "更新订单状态失败" },
      { status: 500 }
    );
  }
}
