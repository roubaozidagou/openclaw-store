import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { logger } from "@/lib/logger";
import { ProductStatus } from "@prisma/client";

// GET /api/admin/products — 获取所有产品（支持状态筛选、分页）
export async function GET(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    let pageSize = parseInt(searchParams.get("pageSize") || "20");
    pageSize = Math.min(pageSize, 100);

    // 构建查询条件
    const where: Record<string, any> = {};
    if (status) {
      where.status = status;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          developer: {
            select: {
              id: true,
              storeName: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        products,
        total,
        page,
        pageSize,
      },
    });
  } catch (error) {
    logger.error("获取产品列表失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取产品列表失败" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/products — 审核产品（通过/拒绝/归档）
export async function PUT(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const body = await request.json();
    const { productId, action } = body;

    if (!productId || !action) {
      return NextResponse.json(
        { success: false, error: "缺少 productId 或 action 参数" },
        { status: 400 }
      );
    }

    // 验证 action 合法性
    const validActions: Record<string, ProductStatus> = {
      approve: "PUBLISHED",
      reject: "DRAFT",
      archive: "ARCHIVED",
    };

    if (!validActions[action]) {
      return NextResponse.json(
        {
          success: false,
          error: `无效的操作，可选值：${Object.keys(validActions).join(", ")}`,
        },
        { status: 400 }
      );
    }

    // 查找产品
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "产品不存在" },
        { status: 404 }
      );
    }

    // 更新产品状态
    const updated = await prisma.product.update({
      where: { id: productId },
      data: { status: validActions[action] },
    });

    const actionMessages: Record<string, string> = {
      approve: "产品已通过审核并发布",
      reject: "产品已被拒绝",
      archive: "产品已归档",
    };

    return NextResponse.json({
      success: true,
      data: updated,
      message: actionMessages[action],
    });
  } catch (error) {
    logger.error("审核产品失败:", { error });
    return NextResponse.json(
      { success: false, error: "审核产品失败" },
      { status: 500 }
    );
  }
}
