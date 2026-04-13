import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import crypto from "crypto";
import { calculateTier } from "@/lib/developer-tier";

// PayJS 通信密钥
const PAYJS_KEY = process.env.PAYJS_KEY || "";

if (!PAYJS_KEY) {
  logger.error("PAYJS_KEY 未配置，Webhook 签名验证将无法正常工作");
}

// MD5 签名验证（使用 timingSafeEqual 防止时序攻击）
function verifySign(params: Record<string, string>, key: string): boolean {
  const receivedSign = params.sign;
  if (!receivedSign) return false;

  // 按 ASCII 字典序排序 key，跳过 sign 和空值
  const sortedKeys = Object.keys(params)
    .filter((k) => k !== "sign" && params[k] !== "")
    .sort();

  const queryString = sortedKeys
    .map((k) => `${k}=${params[k]}`)
    .join("&");

  const signStr = `${queryString}&key=${key}`;
  const calculatedSign = crypto
    .createHash("md5")
    .update(signStr, "utf8")
    .digest("hex");

  const a = Buffer.from(calculatedSign, "hex");
  const b = Buffer.from(receivedSign, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// PayJS 支付回调
export async function POST(request: Request) {
  // 密钥空值守卫：PAYJS_KEY 未配置时直接返回 500
  if (!PAYJS_KEY) {
    logger.error("PAYJS_KEY 未配置，拒绝处理 Webhook 请求");
    return NextResponse.json(
      { success: false, error: "服务端支付密钥未配置" },
      { status: 500 }
    );
  }

  try {
    // PayJS 回调可能是 form-data 或 JSON
    const contentType = request.headers.get("content-type") || "";
    let body: Record<string, string>;

    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      // form-data 格式
      const text = await request.text();
      const params = new URLSearchParams(text);
      body = Object.fromEntries(params.entries());
    }

    const {
      payjs_order_id,
      out_trade_no,
      trade_status,
      total_fee,
      transaction_id,
      time_end,
      openid,
      attach,
    } = body;

    // 验证签名
    if (!verifySign(body, PAYJS_KEY)) {
      logger.error("PayJS 回调签名验证失败:", { body });
      return NextResponse.json(
        { success: false, error: "签名验证失败" },
        { status: 400 }
      );
    }

    // 只处理支付成功的回调
    if (trade_status !== "SUCCESS") {
      return NextResponse.json({ success: true });
    }

    // S2: 校验回调金额与订单金额是否一致
    if (!total_fee) {
      return NextResponse.json(
        { success: false, error: "缺少金额参数" },
        { status: 400 }
      );
    }

    // 查询订单
    const order = await prisma.order.findUnique({
      where: { orderNo: out_trade_no },
      include: {
        product: {
          select: {
            developerId: true,
            id: true,
          },
        },
      },
    });

    if (!order) {
      logger.error("PayJS 回调：订单不存在:", { out_trade_no });
      return NextResponse.json(
        { success: false, error: "订单不存在" },
        { status: 404 }
      );
    }

    // S2: 校验回调金额与订单金额是否一致
    if (parseInt(total_fee) !== order.amount) {
      logger.error("PayJS 回调金额不一致:", { total_fee, orderAmount: order.amount });
      return NextResponse.json(
        { success: false, error: "金额不一致" },
        { status: 400 }
      );
    }

    // 已处理过的订单直接返回成功
    if (order.status === "PAID") {
      return NextResponse.json({ success: true });
    }

    // 使用事务确保数据一致性
    await prisma.$transaction(async (tx: any) => {
      // S1: 使用 updateMany + status 条件防止重放攻击
      const result = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING" },
        data: {
          status: "PAID",
          paymentMethod: "payjs",
          paymentNo: payjs_order_id || transaction_id || "",
          paidAt: time_end ? new Date(time_end) : new Date(),
        },
      });

      // 如果 count === 0 说明已处理过，直接返回成功（幂等）
      if (result.count === 0) {
        return;
      }

      // 2. 更新产品销量
      const product = await tx.product.update({
        where: { id: order.productId },
        data: {
          salesCount: { increment: 1 },
        },
        select: {
          developerId: true,
        },
      });

      // 3. 生成 Commission 分成记录
      const developerId = order.product?.developerId;
      if (developerId) {
        await tx.commission.create({
          data: {
            orderId: order.id,
            developerId: developerId,
            productId: order.productId,
            amount: order.amount,
            platformFee: order.platformFee,
            developerShare: order.developerShare,
            status: "PENDING",
          },
        });

        // 4. 更新开发者余额和累计收入
        await tx.developer.update({
          where: { id: developerId },
          data: {
            balance: { increment: order.developerShare },
            totalEarnings: { increment: order.developerShare },
          },
        });

        // 5. 重新计算开发者等级
        const devProducts = await tx.product.findMany({
          where: { developerId },
          select: { salesCount: true },
        });
        const devTotalSales = devProducts.reduce((sum, p) => sum + p.salesCount, 0);
        const devInfo = await tx.developer.findUnique({
          where: { id: developerId },
          select: { ratingCount: true },
        });
        const newTier = calculateTier(devTotalSales, devInfo?.ratingCount ?? 0);
        await tx.developer.update({
          where: { id: developerId },
          data: { tier: newTier, totalSales: devTotalSales },
        });
      }

      // 6. 生成 DownloadRecord 下载记录
      await tx.downloadRecord.create({
        data: {
          orderId: order.id,
        },
      });
    });

    logger.info(`订单 ${out_trade_no} 支付成功，已更新状态`);

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("PayJS 回调处理失败:", { error });
    return NextResponse.json(
      { success: false, error: "处理失败" },
      { status: 500 }
    );
  }
}
