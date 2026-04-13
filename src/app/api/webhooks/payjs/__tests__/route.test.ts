import { describe, it, expect, vi, beforeEach } from "vitest";
import crypto from "crypto";

// Mock prisma - use vi.hoisted to avoid hoisting issues
const { mockPrisma } = vi.hoisted(() => {
  const mockPrisma: any = {
    order: {
      findUnique: vi.fn(),
      updateMany: vi.fn(),
    },
    product: {
      update: vi.fn(),
      findMany: vi.fn().mockResolvedValue([{ salesCount: 1 }]),
    },
    commission: {
      create: vi.fn(),
    },
    developer: {
      update: vi.fn(),
      findUnique: vi.fn().mockResolvedValue({ ratingCount: 0 }),
    },
    downloadRecord: {
      create: vi.fn(),
    },
    $transaction: vi.fn((fn: any) => {
      if (typeof fn === "function") {
        return fn(mockPrisma);
      }
      return Promise.resolve([]);
    }),
  };
  return { mockPrisma };
});

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

// Helper: 生成正确的 PayJS 签名
function generateSign(params: Record<string, string>, key: string): string {
  const sortedKeys = Object.keys(params)
    .filter((k) => k !== "sign" && params[k] !== "")
    .sort();

  const queryString = sortedKeys
    .map((k) => `${k}=${params[k]}`)
    .join("&");

  const signStr = `${queryString}&key=${key}`;
  return crypto.createHash("md5").update(signStr, "utf8").digest("hex");
}

import { POST } from "../route";

const PAYJS_KEY = "test-payjs-key-1234567890abcdef";

function createCallbackRequest(params: Record<string, string>) {
  return new Request("http://localhost:3000/api/webhooks/payjs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
}

describe("POST /api/webhooks/payjs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("签名验证失败拒绝请求", async () => {
    const params = {
      payjs_order_id: "payjs-123",
      out_trade_no: "OC20260409123456",
      trade_status: "SUCCESS",
      total_fee: "9900",
      transaction_id: "tx-123",
      time_end: "20260409120000",
      openid: "openid-123",
      sign: "invalid-signature",
    };

    const req = createCallbackRequest(params);
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("签名验证失败");
  });

  it("金额不一致拒绝请求", async () => {
    const params: Record<string, string> = {
      payjs_order_id: "payjs-123",
      out_trade_no: "OC20260409123456",
      trade_status: "SUCCESS",
      total_fee: "5000", // 回调金额
      transaction_id: "tx-123",
      time_end: "20260409120000",
      openid: "openid-123",
    };

    // 生成正确签名
    params.sign = generateSign(params, PAYJS_KEY);

    mockPrisma.order.findUnique.mockResolvedValue({
      id: "order-1",
      orderNo: "OC20260409123456",
      amount: 9900, // 订单金额与回调金额不一致
      platformFee: 495,
      developerShare: 9405,
      status: "PENDING",
      productId: "prod-1",
      product: { developerId: "dev-1", id: "prod-1" },
    });

    const req = createCallbackRequest(params);
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("金额不一致");
  });

  it("成功回调更新订单状态", async () => {
    const params: Record<string, string> = {
      payjs_order_id: "payjs-123",
      out_trade_no: "OC20260409123456",
      trade_status: "SUCCESS",
      total_fee: "9900",
      transaction_id: "tx-123",
      time_end: "20260409120000",
      openid: "openid-123",
    };

    params.sign = generateSign(params, PAYJS_KEY);

    mockPrisma.order.findUnique.mockResolvedValue({
      id: "order-1",
      orderNo: "OC20260409123456",
      amount: 9900,
      platformFee: 495,
      developerShare: 9405,
      status: "PENDING",
      productId: "prod-1",
      product: { developerId: "dev-1", id: "prod-1" },
    });

    mockPrisma.order.updateMany.mockResolvedValue({ count: 1 });
    mockPrisma.product.update.mockResolvedValue({});
    mockPrisma.commission.create.mockResolvedValue({});
    mockPrisma.developer.update.mockResolvedValue({});
    mockPrisma.downloadRecord.create.mockResolvedValue({});

    const req = createCallbackRequest(params);
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);

    // 验证事务内操作被调用
    expect(mockPrisma.$transaction).toHaveBeenCalled();
  });

  it("重复回调幂等处理（订单已为 PAID 状态）", async () => {
    const params: Record<string, string> = {
      payjs_order_id: "payjs-123",
      out_trade_no: "OC20260409123456",
      trade_status: "SUCCESS",
      total_fee: "9900",
      transaction_id: "tx-123",
      time_end: "20260409120000",
      openid: "openid-123",
    };

    params.sign = generateSign(params, PAYJS_KEY);

    // 订单已经是 PAID 状态
    mockPrisma.order.findUnique.mockResolvedValue({
      id: "order-1",
      orderNo: "OC20260409123456",
      amount: 9900,
      platformFee: 495,
      developerShare: 9405,
      status: "PAID",
      productId: "prod-1",
      product: { developerId: "dev-1", id: "prod-1" },
    });

    const req = createCallbackRequest(params);
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);

    // 已 PAID 的订单不应触发事务更新
    expect(mockPrisma.$transaction).not.toHaveBeenCalled();
  });

  it("订单不存在返回 404", async () => {
    const params: Record<string, string> = {
      payjs_order_id: "payjs-123",
      out_trade_no: "OC20260409999999",
      trade_status: "SUCCESS",
      total_fee: "9900",
      transaction_id: "tx-123",
      time_end: "20260409120000",
      openid: "openid-123",
    };

    params.sign = generateSign(params, PAYJS_KEY);

    mockPrisma.order.findUnique.mockResolvedValue(null);

    const req = createCallbackRequest(params);
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe("订单不存在");
  });
});
