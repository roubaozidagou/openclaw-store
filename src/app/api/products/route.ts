import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { logger } from "@/lib/logger";

// 获取产品列表
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const productId = searchParams.get("id");
    const developerId = searchParams.get("developerId");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    let pageSize = parseInt(searchParams.get("pageSize") || "20");
    // L5: 分页参数上限校验
    pageSize = Math.min(pageSize, 100);

    // 查询单个产品（通过 slug 或 id）
    if (slug || productId) {
      const product = await prisma.product.findUnique({
        where: slug ? { slug } : { id: productId! },
        include: {
          developer: {
            select: {
              id: true,
              storeName: true,
              avatar: true,
            },
          },
        },
      });

      if (!product) {
        return NextResponse.json(
          { success: false, error: "产品不存在" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data: product });
    }

    // 构建查询条件
    const where: Record<string, any> = {};

    // 非开发者只能看到已发布的产品
    if (developerId) {
      where.developerId = developerId;
      // 如果是查询自己开发者的产品，可以看到非发布状态的
      if (status) {
        where.status = status;
      }
    } else {
      where.status = "PUBLISHED";
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        select: {
          id: true,
          name: true,
          slug: true,
          tagline: true,
          description: true,
          price: true,
          originalPrice: true,
          coverImage: true,
          features: true,
          version: true,
          status: true,
          salesCount: true,
          createdAt: true,
          updatedAt: true,
          developer: {
            select: {
              id: true,
              storeName: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        products,
        total,
        page,
        pageSize,
      },
    });
  } catch (error) {
    logger.error("获取产品列表失败:", { error });
    return NextResponse.json(
      { success: false, error: "获取产品列表失败" },
      { status: 500 }
    );
  }
}

// 创建产品（开发者权限）
export async function POST(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 验证开发者身份
    const developer = await prisma.developer.findUnique({
      where: { userId: user.id },
    });

    if (!developer || developer.status !== "APPROVED") {
      return NextResponse.json(
        { success: false, error: "您不是已认证的开发者" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      slug,
      tagline,
      description,
      price,
      originalPrice,
      coverImage,
      features,
      packageFileUrl,
      version,
      status: productStatus,
    } = body;

    // 参数验证
    if (!name || !slug || !tagline || !description || price === undefined) {
      return NextResponse.json(
        { success: false, error: "缺少必填字段（name, slug, tagline, description, price）" },
        { status: 400 }
      );
    }

    // 输入长度限制
    if (name.length > 100) {
      return NextResponse.json(
        { success: false, error: "产品名称过长，最多100个字符" },
        { status: 400 }
      );
    }
    if (tagline.length > 200) {
      return NextResponse.json(
        { success: false, error: "简短描述过长，最多200个字符" },
        { status: 400 }
      );
    }
    if (description.length > 5000) {
      return NextResponse.json(
        { success: false, error: "详细描述过长，最多5000个字符" },
        { status: 400 }
      );
    }

    // 价格验证
    if (typeof price !== "number" || price <= 0) {
      return NextResponse.json(
        { success: false, error: "价格必须为正整数（单位：分）" },
        { status: 400 }
      );
    }

    // slug 格式验证
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(slug)) {
      return NextResponse.json(
        { success: false, error: "slug 只能包含小写字母、数字和连字符" },
        { status: 400 }
      );
    }

    // slug 唯一性检查
    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) {
      return NextResponse.json(
        { success: false, error: "slug 已被使用" },
        { status: 409 }
      );
    }

    // 创建产品
    const product = await prisma.product.create({
      data: {
        developerId: developer.id,
        name,
        slug,
        tagline,
        description,
        price,
        originalPrice: originalPrice || null,
        coverImage: coverImage || null,
        features: features || null,
        packageFileUrl: packageFileUrl || null,
        version: version || "1.0",
        status: productStatus || "DRAFT",
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: product,
        message: "产品创建成功",
      },
      { status: 201 }
    );
  } catch (error) {
    logger.error("创建产品失败:", { error });
    return NextResponse.json(
      { success: false, error: "创建产品失败" },
      { status: 500 }
    );
  }
}

// 更新产品
export async function PUT(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // 验证开发者身份
    const developer = await prisma.developer.findUnique({
      where: { userId: user.id },
    });

    if (!developer || developer.status !== "APPROVED") {
      return NextResponse.json(
        { success: false, error: "您不是已认证的开发者" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      id: productId,
      name,
      slug,
      tagline,
      description,
      price,
      originalPrice,
      coverImage,
      features,
      packageFileUrl,
      version,
      status: productStatus,
    } = body;

    if (!productId) {
      return NextResponse.json(
        { success: false, error: "缺少产品ID" },
        { status: 400 }
      );
    }

    // 验证产品归属
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: "产品不存在" },
        { status: 404 }
      );
    }

    if (existingProduct.developerId !== developer.id) {
      return NextResponse.json(
        { success: false, error: "无权修改此产品" },
        { status: 403 }
      );
    }

    // 构建更新数据
    const updateData: Record<string, any> = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) {
      const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
      if (!slugRegex.test(slug)) {
        return NextResponse.json(
          { success: false, error: "slug 只能包含小写字母、数字和连字符" },
          { status: 400 }
        );
      }
      // 检查 slug 是否被其他产品占用
      if (slug !== existingProduct.slug) {
        const slugOwner = await prisma.product.findUnique({ where: { slug } });
        if (slugOwner) {
          return NextResponse.json(
            { success: false, error: "slug 已被使用" },
            { status: 409 }
          );
        }
      }
      updateData.slug = slug;
    }
    if (tagline !== undefined) updateData.tagline = tagline;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) {
      if (typeof price !== "number" || price <= 0) {
        return NextResponse.json(
          { success: false, error: "价格必须为正整数（单位：分）" },
          { status: 400 }
        );
      }
      updateData.price = price;
    }
    if (originalPrice !== undefined) updateData.originalPrice = originalPrice;
    if (coverImage !== undefined) updateData.coverImage = coverImage;
    if (features !== undefined) updateData.features = features;
    if (packageFileUrl !== undefined) updateData.packageFileUrl = packageFileUrl;
    if (version !== undefined) updateData.version = version;
    if (productStatus !== undefined) {
      if (!["DRAFT", "PUBLISHED", "ARCHIVED"].includes(productStatus)) {
        return NextResponse.json(
          { success: false, error: "无效的产品状态" },
          { status: 400 }
        );
      }
      updateData.status = productStatus;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "没有需要更新的内容" },
        { status: 400 }
      );
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "产品更新成功",
    });
  } catch (error) {
    logger.error("更新产品失败:", { error });
    return NextResponse.json(
      { success: false, error: "更新产品失败" },
      { status: 500 }
    );
  }
}
