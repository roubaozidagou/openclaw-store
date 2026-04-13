import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { decrypt } from "@/lib/encryption";
import { logger } from "@/lib/logger";
import { Prisma } from "@prisma/client";

// GET /api/admin/payouts — 获取所有提现申请（状态筛选、分页）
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
    const where: Prisma.PayoutWhereInput = {};
    if (status) {
      where.status = status as any;
    }

    const [payouts, total] = await Promise.all([
      prisma.payout.findMany({
        where,
        include: {
          developer: {
            select: {
              id: true,
              storeName: true,
              balance: true,
              user: {
                select: {
                  id: true,
                  email: true,
                  nickname: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.payout.count({ where }),
    ]);

    // 解密 bankInfo
    const decryptedPayouts = payouts.map((payout) => ({
      ...payout,
      bankInfo: payout.bankInfo ? decrypt(payout.bankInfo) : null,
    }));

    return NextResponse.json({
      success: true,
      data: {
        payouts: decryptedPayouts,
        total,
        page,
        pageSize,
      },
    });
  } catch (error) {
    logger.error("获取提现列表失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取提现列表失败" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/payouts — 审批提现（批准/拒绝/完成）
export async function PUT(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const body = await request.json();
    const { payoutId, action } = body;

    if (!payoutId || !action) {
      return NextResponse.json(
        { success: false, error: "缺少 payoutId 或 action 参数" },
        { status: 400 }
      );
    }

    // 验证 action 合法性
    if (!["approve", "reject", "complete"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "无效的操作，可选值：approve, reject, complete" },
        { status: 400 }
      );
    }

    // 查找提现记录
    const payout = await prisma.payout.findUnique({
      where: { id: payoutId },
    });

    if (!payout) {
      return NextResponse.json(
        { success: false, error: "提现记录不存在" },
        { status: 404 }
      );
    }

    // 状态流转验证
    const statusFlow: Record<string, string> = {
      approve: "APPROVED",   // PENDING -> APPROVED
      reject: "REJECTED",    // PENDING -> REJECTED
      complete: "COMPLETED", // APPROVED -> COMPLETED
    };

    const newStatus = statusFlow[action];

    // 验证当前状态是否允许该操作
    if (action === "approve" && payout.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: "只有待处理的提现才能批准" },
        { status: 400 }
      );
    }
    if (action === "reject" && payout.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: "只有待处理的提现才能拒绝" },
        { status: 400 }
      );
    }
    if (action === "complete" && payout.status !== "APPROVED") {
      return NextResponse.json(
        { success: false, error: "只有已批准的提现才能标记完成" },
        { status: 400 }
      );
    }

    // 拒绝时：退还余额给开发者
    if (action === "reject") {
      await prisma.$transaction(async (tx: any) => {
        await tx.payout.update({
          where: { id: payoutId },
          data: { status: "REJECTED", processedAt: new Date() },
        });

        await tx.developer.update({
          where: { id: payout.developerId },
          data: {
            balance: { increment: payout.amount },
          },
        });
      });

      return NextResponse.json({
        success: true,
        message: "提现已拒绝，金额已退还开发者余额",
      });
    }

    // 批准时：不可修改金额，仅更新状态
    if (action === "approve") {
      const updated = await prisma.payout.update({
        where: { id: payoutId },
        data: { status: "APPROVED" },
      });

      return NextResponse.json({
        success: true,
        data: updated,
        message: "提现已批准",
      });
    }

    // 完成时：记录 processedAt
    if (action === "complete") {
      const updated = await prisma.payout.update({
        where: { id: payoutId },
        data: {
          status: "COMPLETED",
          processedAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        data: updated,
        message: "提现已完成",
      });
    }

    return NextResponse.json(
      { success: false, error: "未知操作" },
      { status: 400 }
    );
  } catch (error) {
    logger.error("审批提现失败:", { error });
    return NextResponse.json(
      { success: false, error: "审批提现失败" },
      { status: 500 }
    );
  }
}
