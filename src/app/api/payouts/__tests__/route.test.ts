import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock prisma - use vi.hoisted to avoid hoisting issues
const { mockPrisma, mockSessionUser } = vi.hoisted(() => {
  const mockPrisma: any = {
    developer: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    payout: {
      findFirst: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn((fn: any) => {
      if (typeof fn === "function") {
        return fn(mockPrisma);
      }
      return Promise.resolve([]);
    }),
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

// Mock rate-limit
vi.mock("@/lib/rate-limit", () => ({
  rateLimitByUser: vi.fn().mockReturnValue({ limited: false }),
  rateLimitByIp: vi.fn().mockResolvedValue(false),
}));

// Mock encryption
vi.mock("@/lib/encryption", () => ({
  encrypt: vi.fn((val: string) => `encrypted_${val}`),
  decrypt: vi.fn((val: string) => val.replace("encrypted_", "")),
}));

import { POST } from "../route";

function createRequest(body: Record<string, unknown>) {
  return new Request("http://localhost:3000/api/payouts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/payouts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("成功申请提现", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "dev@example.com",
    });

    mockPrisma.developer.findUnique.mockResolvedValue({
      id: "dev-1",
      userId: "user-1",
      status: "APPROVED",
      balance: 50000, // 500 元
    });

    mockPrisma.payout.findFirst.mockResolvedValue(null);

    mockPrisma.$transaction.mockImplementation(async (fn: any) => {
      mockPrisma.developer.update.mockResolvedValue({
        id: "dev-1",
        balance: 40000,
      });
      mockPrisma.payout.create.mockResolvedValue({
        id: "payout-1",
        developerId: "dev-1",
        amount: 10000,
        bankInfo: null,
        remark: null,
        status: "PENDING",
        createdAt: new Date(),
      });
      return fn(mockPrisma);
    });

    const req = createRequest({ amount: 10000 }); // 100 元
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.amount).toBe(10000);
    expect(data.data.status).toBe("PENDING");
    expect(data.message).toBe("提现申请已提交，等待审核");
  });

  it("余额不足拒绝提现", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "dev@example.com",
    });

    mockPrisma.developer.findUnique.mockResolvedValue({
      id: "dev-1",
      userId: "user-1",
      status: "APPROVED",
      balance: 5000, // 50 元
    });

    const req = createRequest({ amount: 10000 }); // 100 元
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain("余额不足");
  });

  it("非开发者拒绝提现", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "normal@example.com",
    });

    mockPrisma.developer.findUnique.mockResolvedValue(null);

    const req = createRequest({ amount: 10000 });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(403);
    expect(data.success).toBe(false);
    expect(data.error).toBe("您不是已认证的开发者");
  });

  it("开发者未通过审核拒绝提现", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "dev@example.com",
    });

    mockPrisma.developer.findUnique.mockResolvedValue({
      id: "dev-1",
      userId: "user-1",
      status: "PENDING", // 尚未审核通过
      balance: 50000,
    });

    const req = createRequest({ amount: 10000 });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(403);
    expect(data.success).toBe(false);
    expect(data.error).toBe("您不是已认证的开发者");
  });

  it("最低提现金额为 1000 分（10 元）", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "dev@example.com",
    });

    mockPrisma.developer.findUnique.mockResolvedValue({
      id: "dev-1",
      userId: "user-1",
      status: "APPROVED",
      balance: 50000,
    });

    const req = createRequest({ amount: 500 }); // 5 元，低于最低提现额
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("最低提现金额为 10 元");
  });

  it("提现金额必须为整数", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "dev@example.com",
    });

    mockPrisma.developer.findUnique.mockResolvedValue({
      id: "dev-1",
      userId: "user-1",
      status: "APPROVED",
      balance: 50000,
    });

    const req = createRequest({ amount: 1000.5 });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("提现金额必须为整数（单位：分）");
  });

  it("未登录返回 401", async () => {
    mockSessionUser.mockResolvedValue(null);

    const req = createRequest({ amount: 10000 });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBe("请先登录");
  });

  it("缺少金额返回 400", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "dev@example.com",
    });

    mockPrisma.developer.findUnique.mockResolvedValue({
      id: "dev-1",
      userId: "user-1",
      status: "APPROVED",
      balance: 50000,
    });

    const req = createRequest({});
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("请提供提现金额");
  });

  it("有待处理提现申请时拒绝重复提交", async () => {
    mockSessionUser.mockResolvedValue({
      id: "user-1",
      email: "dev@example.com",
    });

    mockPrisma.developer.findUnique.mockResolvedValue({
      id: "dev-1",
      userId: "user-1",
      status: "APPROVED",
      balance: 50000,
    });

    mockPrisma.payout.findFirst.mockResolvedValue({
      id: "existing-payout",
      status: "PENDING",
      amount: 10000,
    });

    const req = createRequest({ amount: 10000 });
    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain("正在处理的提现申请");
  });
});
