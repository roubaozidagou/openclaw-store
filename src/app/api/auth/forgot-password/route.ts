import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rateLimitByIp, getClientIp } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    // 速率限制：每小时 3 次
    const ip = getClientIp(request);
    const ipLimit = rateLimitByIp(ip, 3, 60 * 60 * 1000);
    if (ipLimit.limited) {
      return ipLimit.response!;
    }

    let body: { email?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "无效的请求数据" },
        { status: 400 }
      );
    }

    const { email } = body;
    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { success: false, error: "请输入有效的邮箱地址" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (normalizedEmail.length > 255) {
      return NextResponse.json(
        { success: false, error: "邮箱地址过长" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { success: false, error: "邮箱格式不正确" },
        { status: 400 }
      );
    }

    // 查找用户（不暴露用户是否存在）
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (user) {
      // 生成安全 token
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 小时有效

      // 使旧 token 失效
      await prisma.passwordReset.updateMany({
        where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
        data: { usedAt: new Date() },
      });

      // 创建新 token
      await prisma.passwordReset.create({
        data: {
          userId: user.id,
          token,
          expiresAt,
        },
      });

      // 仅非生产环境记录 token（生产环境禁止泄露）
      if (process.env.NODE_ENV !== "production") {
        logger.info("密码重置 token 已生成", {
          email: normalizedEmail,
          tokenPrefix: token.slice(0, 8) + "...",
        });
      } else {
        logger.info("密码重置 token 已生成", { email: normalizedEmail });
      }

      // TODO: 生产环境发送邮件
      // await sendPasswordResetEmail(normalizedEmail, token);
    }

    // 无论用户是否存在，都返回成功（防止用户枚举）
    return NextResponse.json({
      success: true,
      message: "如果该邮箱已注册，重置链接将发送到您的邮箱",
    });
  } catch (error) {
    logger.error("忘记密码请求失败", { error });
    return NextResponse.json(
      { success: false, error: "服务器错误，请稍后重试" },
      { status: 500 }
    );
  }
}
