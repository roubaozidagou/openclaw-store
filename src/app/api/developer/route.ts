import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { rateLimitByIp, getClientIp } from "@/lib/rate-limit";

// 申请成为开发者
export async function POST(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 速率限制：每 IP 3 次/小时
    const ip = getClientIp(request);
    const ipLimit = rateLimitByIp(ip, 3, 60 * 60 * 1000);
    if (ipLimit.limited) {
      return ipLimit.response!;
    }

    const body = await request.json();
    const { storeName, description, avatar, contactEmail } = body;

    if (!storeName) {
      return NextResponse.json(
        { success: false, error: "请提供店铺名称" },
        { status: 400 }
      );
    }

    if (storeName.length < 2 || storeName.length > 50) {
      return NextResponse.json(
        { success: false, error: "店铺名称长度应在2-50个字符之间" },
        { status: 400 }
      );
    }

    if (description && description.length > 500) {
      return NextResponse.json(
        { success: false, error: "店铺描述过长，最多500个字符" },
        { status: 400 }
      );
    }

    // 联系邮箱格式验证
    if (contactEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactEmail)) {
        return NextResponse.json(
          { success: false, error: "联系邮箱格式不正确" },
          { status: 400 }
        );
      }
    }

    // 检查用户是否已有开发者记录
    const existing = await prisma.developer.findUnique({
      where: { userId: user.id },
    });

    if (existing) {
      // 如果状态为 REJECTED，允许重新申请
      if (existing.status === "REJECTED") {
        const updated = await prisma.developer.update({
          where: { id: existing.id },
          data: {
            storeName,
            description: description || null,
            avatar: avatar || null,
            contactEmail: contactEmail || null,
            status: "PENDING",
            rejectReason: null,
            reviewedAt: null,
            reviewedBy: null,
          },
        });

        return NextResponse.json({
          success: true,
          data: {
            developerId: updated.id,
            storeName: updated.storeName,
            status: updated.status,
          },
          message: "开发者申请已重新提交，等待审核",
        });
      }

      // 如果状态为 PENDING 或 APPROVED，不允许重复申请
      return NextResponse.json(
        { success: false, error: "请勿重复申请" },
        { status: 400 }
      );
    }

    // 创建开发者申请
    const developer = await prisma.developer.create({
      data: {
        userId: user.id,
        storeName,
        description: description || null,
        avatar: avatar || null,
        contactEmail: contactEmail || null,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        developerId: developer.id,
        storeName: developer.storeName,
        status: developer.status,
      },
      message: "开发者申请已提交，等待审核",
    });
  } catch (error) {
    logger.error("开发者申请失败:", { error });
    return NextResponse.json(
      { success: false, error: "申请失败" },
      { status: 500 }
    );
  }
}

// 获取开发者信息
export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const developer = await prisma.developer.findUnique({
      where: { userId: user.id },
      include: {
        products: {
          select: {
            id: true,
            name: true,
            status: true,
            salesCount: true,
            price: true,
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { products: true },
        },
      },
    });

    if (!developer) {
      return NextResponse.json(
        { success: false, error: "您还不是开发者" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: developer.id,
        storeName: developer.storeName,
        description: developer.description,
        avatar: developer.avatar,
        status: developer.status,
        tier: developer.tier,
        avgRating: developer.avgRating,
        ratingCount: developer.ratingCount,
        totalSales: developer.totalSales,
        totalEarnings: developer.totalEarnings,
        balance: developer.balance,
        productCount: developer._count.products,
        products: developer.products,
        createdAt: developer.createdAt,
      },
    });
  } catch (error) {
    logger.error("获取开发者信息失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取失败" },
      { status: 500 }
    );
  }
}

// 更新开发者信息
export async function PUT(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { storeName, description, avatar } = body;

    // 检查开发者是否存在
    const existing = await prisma.developer.findUnique({
      where: { userId: user.id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "您还不是开发者" },
        { status: 404 }
      );
    }

    // 只允许已通过审核的开发者更新信息
    if (existing.status !== "APPROVED") {
      return NextResponse.json(
        { success: false, error: "开发者账号未通过审核，无法修改信息" },
        { status: 400 }
      );
    }

    // 构建更新数据
    const updateData: Record<string, any> = {};
    if (storeName !== undefined) {
      if (storeName.length < 2 || storeName.length > 50) {
        return NextResponse.json(
          { success: false, error: "店铺名称长度应在2-50个字符之间" },
          { status: 400 }
        );
      }
      updateData.storeName = storeName;
    }
    if (description !== undefined) {
      if (description && description.length > 500) {
        return NextResponse.json(
          { success: false, error: "店铺描述过长，最多500个字符" },
          { status: 400 }
        );
      }
      updateData.description = description;
    }
    if (avatar !== undefined) {
      updateData.avatar = avatar;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "没有需要更新的内容" },
        { status: 400 }
      );
    }

    const updated = await prisma.developer.update({
      where: { id: existing.id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id,
        storeName: updated.storeName,
        description: updated.description,
        avatar: updated.avatar,
        status: updated.status,
      },
      message: "更新成功",
    });
  } catch (error) {
    logger.error("更新开发者信息失败:", { error });
    return NextResponse.json(
      { success: false, error: "更新失败" },
      { status: 500 }
    );
  }
}
