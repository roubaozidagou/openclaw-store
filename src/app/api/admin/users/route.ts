import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { logger } from "@/lib/logger";
import { Prisma } from "@prisma/client";

// GET /api/admin/users — 获取用户列表（分页、搜索）
export async function GET(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    let pageSize = parseInt(searchParams.get("pageSize") || "20");
    pageSize = Math.min(pageSize, 100);

    // 构建查询条件
    const where: Prisma.UserWhereInput = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { nickname: { contains: search, mode: "insensitive" } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          nickname: true,
          role: true,
          isDeveloper: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: { orders: true },
          },
          developer: {
            select: {
              id: true,
              storeName: true,
              status: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        users,
        total,
        page,
        pageSize,
      },
    });
  } catch (error) {
    logger.error("获取用户列表失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取用户列表失败" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/users — 更新用户信息（禁用/启用等）
export async function PUT(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const body = await request.json();
    const { userId, role } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "缺少 userId 参数" },
        { status: 400 }
      );
    }

    // 防止管理员修改自己的角色
    if (adminCheck.user!.id === userId && role && role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "不能修改自己的角色" },
        { status: 400 }
      );
    }

    // 查找用户
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "用户不存在" },
        { status: 404 }
      );
    }

    // 构建更新数据
    const updateData: Record<string, any> = {};
    if (role !== undefined) {
      if (!["USER", "ADMIN"].includes(role)) {
        return NextResponse.json(
          { success: false, error: "无效的角色，可选值：USER, ADMIN" },
          { status: 400 }
        );
      }
      updateData.role = role;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "没有需要更新的内容" },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        nickname: true,
        role: true,
        isDeveloper: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "用户信息已更新",
    });
  } catch (error) {
    logger.error("更新用户信息失败:", { error });
    return NextResponse.json(
      { success: false, error: "更新用户信息失败" },
      { status: 500 }
    );
  }
}
