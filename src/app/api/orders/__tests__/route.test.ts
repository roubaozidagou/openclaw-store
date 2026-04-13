import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock prisma - use vi.hoisted to avoid hoisting issues
const { mockPrisma, mockSessionUser } = vi.hoisted(() => {
  const mockPrisma = {
    product: {
      findUnique: vi.fn(),
    },
    order: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  };
  const mockSessionUser = vi.fn();
  return { mockPrisma, mockSessionUser };
});

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

// Mock auth
vi.mock("@/lib/auth", () => ({
  getSessionUser: (...args: any[]) => mockSessionUser(...args),
}));

vi.mock("@/lib/rate-limit", () => ({
  rateLimitByIp: () => ({ limited: false }),
  getClientIp: () => "127.0.0.1",
}));

import { POST } from "../route";

function createRequest(body: Record<string, unknown>) {
  return new Request("http://localhost:3000/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/orders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("成功创建订单", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    mockPrisma.product.findUnique.mockResolvedValue({
      id: "prod-1",
      name: "测试产品",
      price: 9900,
      status: "PUBLISHED",
    });

    mockPrisma.order.findFirst.mockResolvedValue(null);
    mockPrisma.order.findUnique.mockResolvedValue(null);
    mockPrisma.order.create.mockResolvedValue({
      id: "order-1",
      orderNo: "OC20260409123456",
      userId: "user-1",
      productId: "prod-1",
      amount: 9900,
      platformFee: 495,
      developerShare: 9405,
      status: "PENDING",
      product: {
        name: "测试产品",
        slug: "test-product",
        price: 9900,
      },
    });

    const req = createRequest({ productId: "prod-1" });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.orderNo).toBeDefined();
    expect(data.data.amount).toBe(9900);
  });

  it("金额计算正确：PLATINUM 等级 5% 平台费", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    const price = 10000; // 100 元
    mockPrisma.product.findUnique.mockResolvedValue({
      id: "prod-1",
      price,
      status: "PUBLISHED",
      developer: { tier: "PLATINUM" },
    });

    mockPrisma.order.findFirst.mockResolvedValue(null);
    mockPrisma.order.findUnique.mockResolvedValue(null);

    let createdData: any = null;
    mockPrisma.order.create.mockImplementation((args: any) => {
      createdData = args.data;
      return Promise.resolve({
        id: "order-1",
        ...args.data,
        product: { name: "测试", slug: "test", price },
      });
    });

    const req = createRequest({ productId: "prod-1" });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    // PLATINUM 平台费 = 10000 * 0.05 = 500
    expect(createdData.platformFee).toBe(500);
    // 开发者分成 = 10000 - 500 = 9500
    expect(createdData.developerShare).toBe(9500);
    expect(createdData.amount).toBe(10000);
  });

  it("金额计算正确：BRONZE 等级 30% 平台费", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    const price = 10000; // 100 元
    mockPrisma.product.findUnique.mockResolvedValue({
      id: "prod-1",
      price,
      status: "PUBLISHED",
      developer: { tier: "BRONZE" },
    });

    mockPrisma.order.findFirst.mockResolvedValue(null);
    mockPrisma.order.findUnique.mockResolvedValue(null);

    let createdData: any = null;
    mockPrisma.order.create.mockImplementation((args: any) => {
      createdData = args.data;
      return Promise.resolve({
        id: "order-1",
        ...args.data,
        product: { name: "测试", slug: "test", price },
      });
    });

    const req = createRequest({ productId: "prod-1" });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    // BRONZE 平台费 = 10000 * 0.30 = 3000
    expect(createdData.platformFee).toBe(3000);
    // 开发者分成 = 10000 - 3000 = 7000
    expect(createdData.developerShare).toBe(7000);
  });

  it("金额计算正确：非整除情况四舍五入", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    const price = 9900; // 99 元
    mockPrisma.product.findUnique.mockResolvedValue({
      id: "prod-1",
      price,
      status: "PUBLISHED",
      developer: { tier: "PLATINUM" },
    });

    mockPrisma.order.findFirst.mockResolvedValue(null);
    mockPrisma.order.findUnique.mockResolvedValue(null);

    let createdData: any = null;
    mockPrisma.order.create.mockImplementation((args: any) => {
      createdData = args.data;
      return Promise.resolve({
        id: "order-1",
        ...args.data,
        product: { name: "测试", slug: "test", price },
      });
    });

    const req = createRequest({ productId: "prod-1" });
    await POST(req);

    // 平台费 = Math.round(9900 * 0.05) = Math.round(495) = 495
    expect(createdData.platformFee).toBe(495);
    // 开发者分成 = 9900 - 495 = 9405
    expect(createdData.developerShare).toBe(9405);
  });

  it("订单号格式以 OC 开头", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    mockPrisma.product.findUnique.mockResolvedValue({
      id: "prod-1",
      price: 9900,
      status: "PUBLISHED",
    });

    mockPrisma.order.findFirst.mockResolvedValue(null);
    mockPrisma.order.findUnique.mockResolvedValue(null);

    let createdData: any = null;
    mockPrisma.order.create.mockImplementation((args: any) => {
      createdData = args.data;
      return Promise.resolve({
        id: "order-1",
        ...args.data,
        product: { name: "测试", slug: "test", price: 9900 },
      });
    });

    const req = createRequest({ productId: "prod-1" });
    await POST(req);

    expect(createdData.orderNo).toMatch(/^OC\d{14}$/);
  });

  it("未登录返回 401", async () => {
    mockSessionUser.mockResolvedValue(null);

    const req = createRequest({ productId: "prod-1" });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe("请先登录");
  });

  it("产品不存在返回 404", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    mockPrisma.product.findUnique.mockResolvedValue(null);

    const req = createRequest({ productId: "non-existent-id" });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.success).toBe(false);
    expect(data.error).toBe("产品不存在或已下架");
  });

  it("缺少 productId 返回 400", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    const req = createRequest({});
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("缺少产品ID");
  });

  it("已购买过的产品返回 400", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    mockPrisma.product.findUnique.mockResolvedValue({
      id: "prod-1",
      price: 9900,
      status: "PUBLISHED",
    });

    mockPrisma.order.findFirst.mockResolvedValue({
      id: "existing-order",
      status: "PAID",
    });

    const req = createRequest({ productId: "prod-1" });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("您已购买过该产品");
  });
});
