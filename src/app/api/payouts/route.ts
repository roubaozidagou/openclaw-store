import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { encrypt, decrypt } from "@/lib/encryption";
import { rateLimitByUser } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

// 申请提现
export async function POST(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // Rate Limiting：5次/小时/用户
    const userLimit = rateLimitByUser(user.id, 5, 60 * 60 * 1000);
    if (userLimit.limited) {
      return userLimit.response!;
    }

    // 验证开发者身份
    const developer = await prisma.developer.findUnique({
      where: { userId: user.id },
    });

    if (!developer || developer.status !== "APPROVED") {
      return NextResponse.json(
        { success: false, error: "您不是已认证的开发者" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { amount, bankInfo, remark } = body;

    if (!amount) {
      return NextResponse.json(
        { success: false, error: "请提供提现金额" },
        { status: 400 }
      );
    }

    if (typeof amount !== "number" || amount <= 0) {
      return NextResponse.json(
        { success: false, error: "提现金额必须为正整数（单位：分）" },
        { status: 400 }
      );
    }

    // M9: 提现金额必须为整数
    if (!Number.isInteger(amount)) {
      return NextResponse.json(
        { success: false, error: "提现金额必须为整数（单位：分）" },
        { status: 400 }
      );
    }

    // 最低提现金额：10 元 = 1000 分
    if (amount < 1000) {
      return NextResponse.json(
        { success: false, error: "最低提现金额为 10 元" },
        { status: 400 }
      );
    }

    // 检查余额是否充足
    const balance = Number(developer.balance);
    if (amount > balance) {
      return NextResponse.json(
        { success: false, error: `余额不足，当前可提现余额：${(balance / 100).toFixed(2)} 元` },
        { status: 400 }
      );
    }

    // 检查是否有待处理的提现申请
    const pendingPayout = await prisma.payout.findFirst({
      where: {
        developerId: developer.id,
        status: "PENDING",
      },
    });

    if (pendingPayout) {
      return NextResponse.json(
        { success: false, error: "您有正在处理的提现申请，请等待审核后再提交" },
        { status: 400 }
      );
    }

    // 使用事务创建提现并扣减余额
    const payout = await prisma.$transaction(async (tx: any) => {
      // 扣减开发者余额
      await tx.developer.update({
        where: { id: developer.id },
        data: {
          balance: { decrement: amount },
        },
      });

      // 创建提现记录（加密银行信息）
      return tx.payout.create({
        data: {
          developerId: developer.id,
          amount,
          bankInfo: bankInfo ? encrypt(bankInfo) : null,
          remark: remark || null,
          status: "PENDING",
        },
      });
    });

    return NextResponse.json({
      success: true,
      data: {
        payoutId: payout.id,
        amount: payout.amount,
        status: payout.status,
        createdAt: payout.createdAt,
      },
      message: "提现申请已提交，等待审核",
    });
  } catch (error) {
    logger.error("提现申请失败:", { error });
    return NextResponse.json(
      { success: false, error: "提现申请失败" },
      { status: 500 }
    );
  }
}

// 查询提现记录
export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 验证开发者身份
    const developer = await prisma.developer.findUnique({
      where: { userId: user.id },
    });

    if (!developer) {
      return NextResponse.json(
        { success: false, error: "您还不是开发者" },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    let pageSize = parseInt(searchParams.get("pageSize") || "20");
    // L5: 分页参数上限校验
    pageSize = Math.min(pageSize, 100);

    // 构建查询条件
    const where: Record<string, any> = { developerId: developer.id };
    if (status) {
      where.status = status;
    }

    const [payouts, total] = await Promise.all([
      prisma.payout.findMany({
        where,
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
        balance: developer.balance,
      },
    });
  } catch (error) {
    logger.error("查询提现记录失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取提现记录失败" },
      { status: 500 }
    );
  }
}
