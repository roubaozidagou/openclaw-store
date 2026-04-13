import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { rateLimitByUser } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import crypto from "crypto";

// PayJS 配置
const PAYJS_MCHID = process.env.PAYJS_MCHID || ""; // 商户号
const PAYJS_KEY = process.env.PAYJS_KEY || ""; // 通信密钥
const PAYJS_API_URL = "https://payjs.cn/api/native"; // 扫码支付接口
const PAYJS_CASH_URL = "https://payjs.cn/api/cashier"; // 收银台支付接口

// MD5 签名
function createSign(params: Record<string, string>, key: string): string {
  // 按 ASCII 字典序排序 key
  const sortedKeys = Object.keys(params).sort();
  // 拼接键值对（跳过空值和 sign）
  const queryString = sortedKeys
    .filter((k) => k !== "sign" && params[k] !== "")
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  // 末尾拼接 key
  const signStr = `${queryString}&key=${key}`;
  // MD5 并转小写
  return crypto.createHash("md5").update(signStr, "utf8").digest("hex");
}

// 创建支付
export async function POST(request: Request) {
  try {
    // S7: 校验 PayJS 环境变量
    if (!PAYJS_KEY || !PAYJS_MCHID) {
      return NextResponse.json(
        { success: false, error: "支付配置缺失" },
        { status: 500 }
      );
    }

    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "请先登录" },
        { status: 401 }
      );
    }

    // Rate Limiting：10次/分钟/用户
    const userLimit = rateLimitByUser(user.id, 10, 60 * 1000);
    if (userLimit.limited) {
      return userLimit.response!;
    }

    const body = await request.json();
    const { orderId, payType = "native" } = body;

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
          select: { name: true },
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

    // 检查订单状态
    if (order.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: "订单状态不允许支付" },
        { status: 400 }
      );
    }

    // 构建支付参数
    const params: Record<string, string> = {
      mchid: PAYJS_MCHID,
      out_trade_no: order.orderNo,
      total_fee: String(order.amount),
      body: order.product.name,
      notify_url: `${process.env.NEXT_PUBLIC_BASE_URL || ""}/api/webhooks/payjs`,
    };

    // 添加用户标识（可选，用于防重复支付）
    if (user.email) {
      params.attach = user.id;
    }

    // 生成签名
    const sign = createSign(params, PAYJS_KEY);
    params.sign = sign;

    // 选择支付方式
    const apiUrl = payType === "cashier" ? PAYJS_CASH_URL : PAYJS_API_URL;

    // 调用 PayJS API
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    });

    const result = await response.json();

    if (result.return_code !== 1) {
      logger.error("PayJS 支付创建失败:", { result });
      return NextResponse.json(
        { success: false, error: result.return_msg || "创建支付失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        orderId: order.id,
        orderNo: order.orderNo,
        amount: order.amount,
        // native 支付返回二维码链接
        qrcode: result.qrcode || null,
        // cashier 支付返回跳转链接
        payjs_order_id: result.payjs_order_id || null,
        redirectUrl: payType === "cashier" ? result.cashier_url || null : null,
      },
    });
  } catch (error) {
    logger.error("创建支付失败:", { error });
    return NextResponse.json(
      { success: false, error: "创建支付失败" },
      { status: 500 }
    );
  }
}
