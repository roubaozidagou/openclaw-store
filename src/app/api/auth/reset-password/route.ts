import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimitByIp, getClientIp } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const ipLimit = rateLimitByIp(ip, 10, 60 * 60 * 1000);
    if (ipLimit.limited) {
      return ipLimit.response!;
    }

    let body: { token?: string; newPassword?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "无效的请求数据" },
        { status: 400 }
      );
    }

    const { token, newPassword } = body;

    if (!token || !newPassword) {
      return NextResponse.json(
        { success: false, error: "参数不完整" },
        { status: 400 }
      );
    }

    // 验证密码强度
    if (
      typeof newPassword !== "string" ||
      newPassword.length < 6 ||
      !/[a-zA-Z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "密码至少6位，需包含字母和数字",
        },
        { status: 400 }
      );
    }

    // 查找有效的 token
    const resetRecord = await prisma.passwordReset.findUnique({
      where: { token },
    });

    if (!resetRecord || resetRecord.usedAt || resetRecord.expiresAt < new Date()) {
      return NextResponse.json(
        { success: false, error: "重置链接无效或已过期" },
        { status: 400 }
      );
    }

    // 哈希新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码并标记 token 已使用
    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash: hashedPassword },
      }),
      prisma.passwordReset.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return NextResponse.json({ success: true, message: "密码重置成功" });
  } catch (error) {
    logger.error("重置密码失败", { error });
    return NextResponse.json(
      { success: false, error: "服务器错误，请稍后重试" },
      { status: 500 }
    );
  }
}
