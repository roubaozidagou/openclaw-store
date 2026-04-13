import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { Prisma } from "@prisma/client";
import { calculateTier } from "@/lib/developer-tier";
import { rateLimitByUser } from "@/lib/rate-limit";

// GET /api/reviews — 获取产品评价列表
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    const page = parseInt(searchParams.get("page") || "1");
    let pageSize = parseInt(searchParams.get("pageSize") || "20");
    pageSize = Math.min(pageSize, 100);

    if (!productId) {
      return NextResponse.json(
        { success: false, error: "缺少 productId 参数" },
        { status: 400 }
      );
    }

    // 验证产品存在
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "产品不存在" },
        { status: 404 }
      );
    }

    const where = { productId };

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.review.count({ where }),
    ]);

    // 脱敏：隐藏用户邮箱详情，显示昵称或邮箱前缀
    const sanitizedReviews = reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      content: review.content,
      createdAt: review.createdAt,
      user: {
        id: review.user.id,
        nickname: review.user.nickname || review.user.email.split("@")[0],
      },
    }));

    return NextResponse.json({
      success: true,
      data: {
        reviews: sanitizedReviews,
        total,
        page,
        pageSize,
      },
    });
  } catch (error) {
    logger.error("获取评价列表失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取评价列表失败" },
      { status: 500 }
    );
  }
}

// POST /api/reviews — 创建评价
export async function POST(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 速率限制
    const userLimit = rateLimitByUser(user.id, 5, 60 * 60 * 1000);
    if (userLimit.limited) {
      return userLimit.response!;
    }

    const body = await request.json();
    const { productId, rating, content } = body;

    // 参数验证
    if (!productId) {
      return NextResponse.json(
        { success: false, error: "缺少产品ID" },
        { status: 400 }
      );
    }

    if (!rating || typeof rating !== "number" || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: "评分必须为1-5之间的整数" },
        { status: 400 }
      );
    }

    if (!content || typeof content !== "string" || content.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "请填写评价内容" },
        { status: 400 }
      );
    }

    if (content.length > 1000) {
      return NextResponse.json(
        { success: false, error: "评价内容过长，最多1000个字符" },
        { status: 400 }
      );
    }

    // 验证产品存在
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        developer: {
          select: { id: true },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "产品不存在" },
        { status: 404 }
      );
    }

    // 验证用户已购买该产品（status === PAID）
    const paidOrder = await prisma.order.findFirst({
      where: {
        userId: user.id,
        productId,
        status: "PAID",
      },
    });

    if (!paidOrder) {
      return NextResponse.json(
        { success: false, error: "只有购买过该产品的用户才能评价" },
        { status: 403 }
      );
    }

    // 验证用户未重复评价
    const existingReview = await prisma.review.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    if (existingReview) {
      return NextResponse.json(
        { success: false, error: "您已经评价过该产品，不能重复评价" },
        { status: 400 }
      );
    }

    // 使用事务：创建评价 + 更新 Product 评分 + 更新 Developer 评分
    const review = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. 创建评价
      const newReview = await tx.review.create({
        data: {
          userId: user.id,
          productId,
          rating,
          content: content.trim(),
        },
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              email: true,
            },
          },
        },
      });

      // 2. 更新产品评分和评价数量
      const productReviews = await tx.review.findMany({
        where: { productId },
        select: { rating: true },
      });

      const productRatingCount = productReviews.length;
      const productAvgRating =
        productRatingCount > 0
          ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productRatingCount
          : 0;

      await tx.product.update({
        where: { id: productId },
        data: {
          avgRating: new Prisma.Decimal(productAvgRating.toFixed(2)),
          ratingCount: productRatingCount,
        },
      });

      // 3. 更新开发者评分、评价数量和总销量
      const developerId = product.developer.id;

      // 获取开发者所有产品的评价
      const devProducts = await tx.product.findMany({
        where: { developerId },
        select: { id: true, salesCount: true },
      });

      const devProductIds = devProducts.map((p) => p.id);
      const devTotalSales = devProducts.reduce((sum, p) => sum + p.salesCount, 0);

      const devReviews = await tx.review.findMany({
        where: { productId: { in: devProductIds } },
        select: { rating: true },
      });

      const devRatingCount = devReviews.length;
      const devAvgRating =
        devRatingCount > 0
          ? devReviews.reduce((sum, r) => sum + r.rating, 0) / devRatingCount
          : 0;

      await tx.developer.update({
        where: { id: developerId },
        data: {
          avgRating: new Prisma.Decimal(devAvgRating.toFixed(2)),
          ratingCount: devRatingCount,
          totalSales: devTotalSales,
          tier: calculateTier(devTotalSales, devRatingCount),
        },
      });

      return newReview;
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: review.id,
          rating: review.rating,
          content: review.content,
          createdAt: review.createdAt,
          user: {
            id: review.user.id,
            nickname: review.user.nickname || review.user.email.split("@")[0],
          },
        },
        message: "评价发布成功",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error("创建评价失败:", { error });
    return NextResponse.json(
      { success: false, error: "创建评价失败" },
      { status: 500 }
    );
  }
}
