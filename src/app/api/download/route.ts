import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { logger } from "@/lib/logger";

// 下载文件
export async function GET(request: Request) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "缺少订单ID" },
        { status: 400 }
      );
    }

    // 查询订单
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        product: {
          select: {
            name: true,
            packageFileUrl: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "订单不存在" },
        { status: 404 }
      );
    }

    // 验证订单归属
    if (order.userId !== user.id) {
      return NextResponse.json(
        { success: false, error: "无权操作此订单" },
        { status: 403 }
      );
    }

    // 验证订单已支付
    if (order.status !== "PAID") {
      return NextResponse.json(
        { success: false, error: "订单尚未支付" },
        { status: 400 }
      );
    }

    // 验证产品有下载文件
    if (!order.product.packageFileUrl) {
      return NextResponse.json(
        { success: false, error: "产品暂无可下载文件" },
        { status: 404 }
      );
    }

    // 获取客户端信息
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    // 记录下载信息
    await prisma.downloadRecord.create({
      data: {
        orderId: order.id,
        ipAddress,
        userAgent,
      },
    });

    // S6: 使用服务端代理下载，不暴露文件 URL
    const fileResponse = await fetch(order.product.packageFileUrl);
    if (!fileResponse.ok) {
      return NextResponse.json(
        { success: false, error: "文件下载失败" },
        { status: 502 }
      );
    }
    const buffer = await fileResponse.arrayBuffer();
    return new Response(buffer, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${order.product?.name || order.id}.openclawsync"`,
      },
    });
  } catch (error) {
    logger.error("下载失败:", { error });
    return NextResponse.json(
      { success: false, error: "下载失败，请稍后重试" },
      { status: 500 }
    );
  }
}
