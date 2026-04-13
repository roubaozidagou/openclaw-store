import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { rateLimitByUser } from "@/lib/rate-limit";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

const ALLOWED_EXTENSIONS = [".openclawsync", ".zip", ".json"];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export async function POST(request: Request) {
  try {
    // 验证用户已登录
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 验证是否是开发者
    const developer = await prisma.developer.findUnique({
      where: { userId: user.id },
    });

    if (!developer) {
      return NextResponse.json(
        { success: false, error: "仅开发者可上传文件" },
        { status: 403 }
      );
    }

    if (developer.status !== "APPROVED") {
      return NextResponse.json(
        { success: false, error: "开发者账号未通过审核，无法上传" },
        { status: 403 }
      );
    }

    // 速率限制：每用户 10 次/分钟
    const userLimit = rateLimitByUser(user.id, 10, 60 * 1000);
    if (userLimit.limited) {
      return userLimit.response!;
    }

    // 解析 FormData
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "请选择要上传的文件" },
        { status: 400 }
      );
    }

    // 验证文件类型
    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: `不支持的文件类型，仅支持 ${ALLOWED_EXTENSIONS.join("、")} 格式`,
        },
        { status: 400 }
      );
    }

    // 验证文件大小
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: "文件大小不能超过 50MB" },
        { status: 400 }
      );
    }

    // 生成存储路径: public/uploads/{developerId}/{timestamp}_{filename}
    const timestamp = Date.now();
    const sanitizedFilename = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const relativePath = `uploads/${developer.id}/${timestamp}_${sanitizedFilename}`;
    const absolutePath = path.join(process.cwd(), "public", relativePath);

    // 确保目录存在
    const dir = path.dirname(absolutePath);
    await mkdir(dir, { recursive: true });

    // 写入文件
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(absolutePath, buffer);

    return NextResponse.json({
      success: true,
      data: {
        url: `/${relativePath}`,
      },
    });
  } catch (error) {
    logger.error("文件上传失败:", { error });
    return NextResponse.json(
      { success: false, error: "文件上传失败" },
      { status: 500 }
    );
  }
}
