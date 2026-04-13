import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

// GET /api/health — 健康检查
export async function GET() {
  const timestamp = new Date().toISOString();

  // 检查环境变量是否配置完整
  const requiredEnvVars = ["NEXTAUTH_SECRET", "DATABASE_URL"];
  const missingEnvVars = requiredEnvVars.filter(
    (key) => !process.env[key]
  );

  // 读取版本号
  let version = "unknown";
  try {
    const packageJson = await import("../../../../package.json");
    version = (packageJson as { version: string }).version;
  } catch {
    // 读取失败时使用默认值
  }

  try {
    // 检查数据库连接
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      success: true,
      data: {
        status: "ok",
        timestamp,
        db: "connected",
        version,
        uptime: process.uptime(),
        envCheck:
          missingEnvVars.length === 0
            ? "complete"
            : `missing: ${missingEnvVars.join(", ")}`,
      },
    });
  } catch (error) {
    logger.error("健康检查失败 - 数据库连接异常:", { error });
    return NextResponse.json(
      {
        success: false,
        data: {
          status: "error",
          timestamp,
          db: "disconnected",
          version,
          uptime: process.uptime(),
          envCheck:
            missingEnvVars.length === 0
              ? "complete"
              : `missing: ${missingEnvVars.join(", ")}`,
        },
        error: "数据库连接失败",
      },
      { status: 503 }
    );
  }
}
