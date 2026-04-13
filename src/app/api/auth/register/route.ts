import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { rateLimitByIp, getClientIp } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

// 用户注册
export async function POST(request: Request) {
  try {
    // Rate Limiting：5次/小时/IP
    const ip = getClientIp(request);
    const ipLimit = rateLimitByIp(ip, 5, 60 * 60 * 1000);
    if (ipLimit.limited) {
      return ipLimit.response!;
    }

    const body = await request.json();
    const { email, password, nickname } = body;

    // 参数验证
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "请提供邮箱和密码" },
        { status: 400 }
      );
    }

    // M5: 输入长度限制
    if (email.length > 255) {
      return NextResponse.json(
        { success: false, error: "邮箱过长" },
        { status: 400 }
      );
    }
    if (nickname && nickname.length > 50) {
      return NextResponse.json(
        { success: false, error: "昵称过长，最多50个字符" },
        { status: 400 }
      );
    }

    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: "邮箱格式不正确" },
        { status: 400 }
      );
    }

    // 密码长度验证
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: "密码长度不能少于6位" },
        { status: 400 }
      );
    }

    // 密码强度验证：必须同时包含字母和数字
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    if (!hasLetter || !hasDigit) {
      return NextResponse.json(
        { success: false, error: "密码必须同时包含字母和数字" },
        { status: 400 }
      );
    }

    // 验证邮箱唯一性
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "该邮箱已被注册" },
        { status: 409 }
      );
    }

    // 加密密码
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // 创建用户
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        nickname: nickname || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: user.id,
          email: user.email,
          nickname: user.nickname,
        },
        message: "注册成功",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error("注册失败:", { error });
    return NextResponse.json(
      { success: false, error: "注册失败，请稍后重试" },
      { status: 500 }
    );
  }
}
