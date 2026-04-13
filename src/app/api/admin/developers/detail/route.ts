import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { logger } from "@/lib/logger";
import { getTierLabel, getTierColor } from "@/lib/developer-tier";

// GET /api/admin/developers/detail?id=xxx — 获取开发者详细统计
export async function GET(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "缺少开发者ID参数" },
        { status: 400 }
      );
    }

    // 查询开发者基础信息
    const developer = await prisma.developer.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            nickname: true,
            createdAt: true,
          },
        },
      },
    });

    if (!developer) {
      return NextResponse.json(
        { success: false, error: "开发者不存在" },
        { status: 404 }
      );
    }

    // 1. 产品列表（含评分和销量）
    const products = await prisma.product.findMany({
      where: { developerId: id },
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        status: true,
        salesCount: true,
        avgRating: true,
        ratingCount: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // 2. 订单统计
    const orderStats = await prisma.order.aggregate({
      where: {
        product: { developerId: id },
        status: "PAID",
      },
      _count: true,
      _sum: {
        amount: true,
        developerShare: true,
      },
    });

    // 各状态订单数量
    const orderCountByStatus = await prisma.order.groupBy({
      by: ["status"],
      where: { product: { developerId: id } },
      _count: true,
    });

    // 3. 收入趋势（最近30天，按天分组）
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const revenueTrend = await prisma.order.findMany({
      where: {
        product: { developerId: id },
        status: "PAID",
        paidAt: { gte: thirtyDaysAgo },
      },
      select: {
        paidAt: true,
        developerShare: true,
      },
      orderBy: { paidAt: "asc" },
    });

    // 按天聚合收入
    const dailyRevenue: Record<string, number> = {};
    for (const order of revenueTrend) {
      if (order.paidAt) {
        const dateKey = order.paidAt.toISOString().split("T")[0];
        dailyRevenue[dateKey] = (dailyRevenue[dateKey] || 0) + order.developerShare;
      }
    }

    const revenueTrendData = Object.entries(dailyRevenue)
      .map(([date, revenue]) => ({ date, revenue }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // 4. 评价统计
    const devProductIds = products.map((p) => p.id);

    const reviewStats = await prisma.review.aggregate({
      where: { productId: { in: devProductIds } },
      _count: true,
      _avg: { rating: true },
    });

    // 评分分布
    const ratingDistribution = await prisma.review.groupBy({
      by: ["rating"],
      where: { productId: { in: devProductIds } },
      _count: true,
    });

    // 最近评价
    const recentReviews = await prisma.review.findMany({
      where: { productId: { in: devProductIds } },
      include: {
        user: {
          select: {
            id: true,
            nickname: true,
            email: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    // 5. 提现统计
    const payoutStats = await prisma.payout.aggregate({
      where: { developerId: id },
      _count: true,
      _sum: { amount: true },
    });

    const payoutByStatus = await prisma.payout.groupBy({
      by: ["status"],
      where: { developerId: id },
      _count: true,
      _sum: { amount: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        // 开发者基础信息
        developer: {
          id: developer.id,
          storeName: developer.storeName,
          description: developer.description,
          avatar: developer.avatar,
          contactEmail: developer.contactEmail,
          status: developer.status,
          rejectReason: developer.rejectReason,
          reviewedAt: developer.reviewedAt,
          reviewedBy: developer.reviewedBy,
          tier: developer.tier,
          tierLabel: getTierLabel(developer.tier),
          tierColor: getTierColor(developer.tier),
          avgRating: developer.avgRating,
          ratingCount: developer.ratingCount,
          totalSales: developer.totalSales,
          totalEarnings: developer.totalEarnings,
          balance: developer.balance,
          createdAt: developer.createdAt,
          user: developer.user,
        },
        // 产品列表
        products,
        productCount: products.length,
        // 订单统计
        orders: {
          totalPaid: orderStats._count,
          totalAmount: orderStats._sum.amount || 0,
          totalDeveloperShare: orderStats._sum.developerShare || 0,
          byStatus: orderCountByStatus.map((item) => ({
            status: item.status,
            count: item._count,
          })),
        },
        // 收入趋势
        revenueTrend: revenueTrendData,
        // 评价统计
        reviews: {
          totalCount: reviewStats._count,
          avgRating: reviewStats._avg.rating
            ? Number(reviewStats._avg.rating.toFixed(2))
            : 0,
          distribution: ratingDistribution
            .sort((a, b) => b.rating - a.rating)
            .map((item) => ({
              rating: item.rating,
              count: item._count,
            })),
          recent: recentReviews.map((r) => ({
            id: r.id,
            rating: r.rating,
            content: r.content,
            createdAt: r.createdAt,
            user: {
              nickname: r.user.nickname || r.user.email.split("@")[0],
            },
            product: {
              id: r.product.id,
              name: r.product.name,
            },
          })),
        },
        // 提现统计
        payouts: {
          total: payoutStats._count,
          totalAmount: payoutStats._sum.amount || 0,
          byStatus: payoutByStatus.map((item) => ({
            status: item.status,
            count: item._count,
            amount: item._sum.amount || 0,
          })),
        },
      },
    });
  } catch (error) {
    logger.error("获取开发者统计失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取开发者统计失败" },
      { status: 500 }
    );
  }
}
