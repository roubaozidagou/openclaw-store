import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/middleware";
import { logger } from "@/lib/logger";

// POST /api/refund — 退款操作（需管理员权限）
export async function POST(request: Request) {
  try {
    const adminCheck = await requireAdmin(request);
    if (adminCheck.error) {
      return adminCheck.response!;
    }

    const body = await request.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "缺少 orderId 参数" },
        { status: 400 }
      );
    }

    // 查找订单
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        product: {
          select: {
            name: true,
            developerId: true,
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

    if (order.status !== "PAID") {
      return NextResponse.json(
        { success: false, error: "仅已支付订单可退款" },
        { status: 400 }
      );
    }

    // 事务处理：更新订单状态、扣回开发者余额、更新分成记录
    const result = await prisma.$transaction(async (tx: any) => {
      // 更新订单状态为 REFUNDED
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: { status: "REFUNDED" },
      });

      // 查找分成记录
      const commission = await tx.commission.findUnique({
        where: { orderId: order.id },
      });

      if (commission && commission.status !== "WITHHELD") {
        // 扣回开发者余额
        const developer = await tx.developer.findUnique({
          where: { id: commission.developerId },
        });

        if (developer) {
          const balance = Number(developer.balance);
          const currentTotalEarnings = Number(developer.totalEarnings);
          const shareToDeduct = commission.developerShare;
          const actualEarningsDeduction = Math.min(shareToDeduct, currentTotalEarnings);

          if (balance >= shareToDeduct) {
            await tx.developer.update({
              where: { id: commission.developerId },
              data: {
                balance: { decrement: shareToDeduct },
                totalEarnings: { decrement: actualEarningsDeduction },
              },
            });
          } else {
            // 余额不足时扣除全部余额
            await tx.developer.update({
              where: { id: commission.developerId },
              data: {
                balance: 0,
                totalEarnings: { decrement: actualEarningsDeduction },
              },
            });
          }
        }

        // 更新分成记录状态为 WITHHELD
        await tx.commission.update({
          where: { orderId: order.id },
          data: { status: "WITHHELD" },
        });
      }

      return updatedOrder;
    });

    logger.info("订单退款成功", {
      orderId: result.id,
      orderNo: result.orderNo,
    });

    return NextResponse.json({
      success: true,
      data: {
        orderId: result.id,
        orderNo: result.orderNo,
        status: result.status,
        amount: result.amount,
      },
      message: "退款成功，相关分成已处理",
    });
  } catch (error) {
    logger.error("退款操作失败:", { error });
    return NextResponse.json(
      { success: false, error: "退款操作失败" },
      { status: 500 }
    );
  }
}
