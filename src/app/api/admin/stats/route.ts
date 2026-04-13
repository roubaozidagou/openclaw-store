import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { logger } from "@/lib/logger";

// 获取管理后台统计数据
export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "无权访问" },
        { status: 403 }
      );
    }

    // 获取今天零点时间
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // 并行查询所有统计数据
    const [
      totalUsers,
      todayOrders,
      todayRevenue,
      totalRevenue,
      pendingProducts,
      pendingDevelopers,
      pendingPayouts,
      recentOrders,
      pendingProductList,
      pendingDeveloperList,
      pendingPayoutList,
    ] = await Promise.all([
      // 总用户数
      prisma.user.count(),
      // 今日订单数
      prisma.order.count({
        where: { createdAt: { gte: todayStart } },
      }),
      // 今日收入
      prisma.order.aggregate({
        _sum: { amount: true },
        where: {
          status: "PAID",
          paidAt: { gte: todayStart },
        },
      }),
      // 总收入
      prisma.order.aggregate({
        _sum: { amount: true },
        where: { status: "PAID" },
      }),
      // 待审核产品
      prisma.product.count({
        where: { status: "DRAFT" },
      }),
      // 待审核开发者
      prisma.developer.count({
        where: { status: "PENDING" },
      }),
      // 待处理提现
      prisma.payout.count({
        where: { status: "PENDING" },
      }),
      // 最近订单（10条）
      prisma.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          product: {
            select: { name: true },
          },
          user: {
            select: { email: true, nickname: true },
          },
        },
      }),
      // 待审核产品列表
      prisma.product.findMany({
        where: { status: "DRAFT" },
        take: 5,
        select: { id: true, name: true },
        orderBy: { createdAt: "desc" },
      }),
      // 待审核开发者列表
      prisma.developer.findMany({
        where: { status: "PENDING" },
        take: 5,
        select: { id: true, storeName: true },
        orderBy: { createdAt: "desc" },
      }),
      // 待处理提现列表
      prisma.payout.findMany({
        where: { status: "PENDING" },
        take: 5,
        include: {
          developer: {
            select: { storeName: true },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        todayRevenue: todayRevenue._sum.amount || 0,
        todayOrders,
        totalUsers,
        pendingProducts,
        pendingDevelopers,
        pendingPayouts,
        totalRevenue: totalRevenue._sum.amount || 0,
        recentOrders,
        pendingProductList,
        pendingDeveloperList,
        pendingPayoutList,
      },
    });
  } catch (error) {
    logger.error("获取管理统计数据失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取统计数据失败" },
      { status: 500 }
    );
  }
}
