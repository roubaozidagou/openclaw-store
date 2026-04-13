import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { logger } from "@/lib/logger";

// GET /api/admin/developers — 获取所有开发者（支持状态筛选）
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

    const [developers, total] = await Promise.all([
      prisma.developer.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              nickname: true,
            },
          },
          _count: {
            select: { products: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.developer.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        developers,
        total,
        page,
        pageSize,
      },
    });
  } catch (error) {
    logger.error("获取开发者列表失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取开发者列表失败" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/developers — 审核开发者（通过/拒绝）
export async function PUT(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const adminUser = adminCheck.user;
    const body = await request.json();
    const { developerId, action, rejectReason } = body;

    if (!developerId || !action) {
      return NextResponse.json(
        { success: false, error: "缺少 developerId 或 action 参数" },
        { status: 400 }
      );
    }

    // 验证 action 合法性
    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "无效的操作，可选值：approve, reject" },
        { status: 400 }
      );
    }

    // 拒绝时必须填写拒绝原因
    if (action === "reject" && !rejectReason) {
      return NextResponse.json(
        { success: false, error: "拒绝时必须填写拒绝原因" },
        { status: 400 }
      );
    }

    // 查找开发者
    const developer = await prisma.developer.findUnique({
      where: { id: developerId },
    });

    if (!developer) {
      return NextResponse.json(
        { success: false, error: "开发者不存在" },
        { status: 404 }
      );
    }

    const newStatus = action === "approve" ? "APPROVED" : "REJECTED";
    const now = new Date();

    // 构建审核更新数据
    const reviewData: Record<string, unknown> = {
      status: newStatus,
      reviewedAt: now,
      reviewedBy: adminUser!.id,
    };

    if (action === "reject") {
      reviewData.rejectReason = rejectReason;
    } else {
      // 通过时清空之前的拒绝原因
      reviewData.rejectReason = null;
    }

    // 使用事务：更新开发者状态 + 更新用户 isDeveloper 标记
    const updated = await prisma.$transaction(async (tx: any) => {
      const dev = await tx.developer.update({
        where: { id: developerId },
        data: reviewData,
      });

      // 通过审核时，自动更新 User.isDeveloper = true
      if (action === "approve") {
        await tx.user.update({
          where: { id: developer.userId },
          data: { isDeveloper: true },
        });
      }

      return dev;
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: action === "approve" ? "开发者已通过审核" : "开发者已被拒绝",
    });
  } catch (error) {
    logger.error("审核开发者失败:", { error });
    return NextResponse.json(
      { success: false, error: "审核开发者失败" },
      { status: 500 }
    );
  }
}
