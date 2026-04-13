import { describe, it, expect, vi, beforeEach } from "vitest";

// 使用 vi.hoisted() 创建所有 mock 对象，避免变量提升问题
const { mockPrisma, mockGetSessionUser } = vi.hoisted(() => {
  const mockPrisma: any = {
    review: {
      findMany: vi.fn(),
      count: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    product: {
      findUnique: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn().mockResolvedValue([{ id: "prod-1", salesCount: 1 }]),
    },
    developer: {
      update: vi.fn(),
      findUnique: vi.fn().mockResolvedValue({ ratingCount: 1 }),
    },
    order: {
      findFirst: vi.fn(),
    },
    $transaction: vi.fn((fn: any) => {
      if (typeof fn === "function") {
        return fn(mockPrisma);
      }
      return Promise.resolve([]);
    }),
  };
  const mockGetSessionUser = vi.fn();
  return { mockPrisma, mockGetSessionUser };
});

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("@/lib/auth", () => ({
  getSessionUser: (...args: any[]) => mockGetSessionUser(...args),
}));

vi.mock("@/lib/rate-limit", () => ({
  rateLimitByUser: () => ({ limited: false }),
}));

import { GET, POST } from "../route";

// 辅助函数：创建 mock Request
function createGetRequest(params: Record<string, string> = {}) {
  const url = new URL("http://localhost:3000/api/reviews");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return new Request(url.toString());
}

function createPostRequest(body: Record<string, unknown>) {
  return new Request("http://localhost:3000/api/reviews", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("评价 API - GET", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("获取产品评价列表成功（含分页）", async () => {
    const mockReviews = [
      {
        id: "review-1",
        userId: "user-1",
        productId: "product-1",
        rating: 5,
        content: "非常好",
        createdAt: new Date(),
        user: { id: "user-1", nickname: "测试用户", avatar: null },
      },
      {
        id: "review-2",
        userId: "user-2",
        productId: "product-1",
        rating: 4,
        content: "不错",
        createdAt: new Date(),
        user: { id: "user-2", nickname: "用户2", avatar: null },
      },
    ];

    mockPrisma.review.findMany.mockResolvedValue(mockReviews);
    mockPrisma.review.count.mockResolvedValue(2);
    mockPrisma.product.findUnique.mockResolvedValue({ id: "product-1", name: "测试产品" });

    const request = createGetRequest({
      productId: "product-1",
      page: "1",
      pageSize: "20",
    });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.reviews).toHaveLength(2);
    expect(body.data.total).toBe(2);
    expect(body.data.page).toBe(1);
    expect(body.data.pageSize).toBe(20);

    expect(mockPrisma.review.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { productId: "product-1" },
        skip: 0,
        take: 20,
      })
    );
  });

  it("缺少 productId 返回 400", async () => {
    const request = createGetRequest();
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("缺少 productId 参数");
  });
});

describe("评价 API - POST", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // 默认 mock：产品存在，含 developer 信息
    mockPrisma.product.findUnique.mockResolvedValue({
      id: "product-1",
      name: "测试产品",
      developer: { id: "dev-1" },
    });
  });

  it("成功提交评价（已购买用户）", async () => {
    mockGetSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "测试用户",
    });
    mockPrisma.order.findFirst.mockResolvedValue({
      id: "order-1",
      status: "PAID",
    });
    mockPrisma.$transaction.mockImplementation(async (fn: any) => {
      const mockTx = {
        review: {
          create: vi.fn().mockResolvedValue({
            id: "review-1",
            userId: "user-1",
            productId: "product-1",
            rating: 5,
            content: "非常好用的工具！",
            createdAt: new Date(),
            user: { id: "user-1", nickname: "测试用户", email: "test@example.com" },
          }),
          findMany: vi.fn().mockResolvedValue([{ rating: 5 }]),
        },
        product: {
          update: vi.fn(),
          findMany: vi.fn().mockResolvedValue([{ id: "product-1", salesCount: 10 }]),
        },
        developer: {
          update: vi.fn(),
        },
      };
      return fn(mockTx);
    });

    const request = createPostRequest({
      productId: "product-1",
      rating: 5,
      content: "非常好用的工具！",
    });
    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.success).toBe(true);
    expect(body.data.rating).toBe(5);
    expect(body.data.content).toBe("非常好用的工具！");
  });

  it("未登录返回 401", async () => {
    mockGetSessionUser.mockResolvedValue(null);

    const request = createPostRequest({
      productId: "product-1",
      rating: 5,
      content: "test",
    });
    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toBe("请先登录");
  });

  it("未购买该产品返回 403", async () => {
    mockGetSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "测试用户",
    });
    mockPrisma.order.findFirst.mockResolvedValue(null);

    const request = createPostRequest({
      productId: "product-1",
      rating: 5,
      content: "test",
    });
    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(403);
    expect(body.success).toBe(false);
    expect(body.error).toBe("只有购买过该产品的用户才能评价");
  });

  it("重复评价返回 409", async () => {
    mockGetSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "测试用户",
    });
    mockPrisma.order.findFirst.mockResolvedValue({
      id: "order-1",
      status: "PAID",
    });
    mockPrisma.review.findUnique.mockResolvedValue({
      id: "existing-review",
      userId: "user-1",
      productId: "product-1",
      rating: 4,
      content: "已评价",
    });

    const request = createPostRequest({
      productId: "product-1",
      rating: 5,
      content: "再次评价",
    });
    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toBe("您已经评价过该产品，不能重复评价");
  });

  it("评分超出范围（<1 或 >5）返回 400", async () => {
    mockGetSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "测试用户",
    });

    // 评分 < 1
    const requestLow = createPostRequest({
      productId: "product-1",
      rating: 0,
      content: "test",
    });
    const responseLow = await POST(requestLow);
    const bodyLow = await responseLow.json();

    expect(responseLow.status).toBe(400);
    expect(bodyLow.error).toBe("评分必须为1-5之间的整数");

    // 评分 > 5
    const requestHigh = createPostRequest({
      productId: "product-1",
      rating: 6,
      content: "test",
    });
    const responseHigh = await POST(requestHigh);
    const bodyHigh = await responseHigh.json();

    expect(responseHigh.status).toBe(400);
    expect(bodyHigh.error).toBe("评分必须为1-5之间的整数");
  });

  it("缺少必填字段返回 400", async () => {
    mockGetSessionUser.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "测试用户",
    });

    // 缺少 productId
    const requestNoProduct = createPostRequest({
      rating: 5,
      content: "test",
    });
    const responseNoProduct = await POST(requestNoProduct);
    const bodyNoProduct = await responseNoProduct.json();

    expect(responseNoProduct.status).toBe(400);
    expect(bodyNoProduct.error).toContain("产品ID");

    // 缺少 rating
    const requestNoRating = createPostRequest({
      productId: "product-1",
      content: "test",
    });
    const responseNoRating = await POST(requestNoRating);
    const bodyNoRating = await responseNoRating.json();

    expect(responseNoRating.status).toBe(400);
    expect(bodyNoRating.error).toContain("评分");

    // 缺少 content
    const requestNoContent = createPostRequest({
      productId: "product-1",
      rating: 5,
    });
    const responseNoContent = await POST(requestNoContent);
    const bodyNoContent = await responseNoContent.json();

    expect(responseNoContent.status).toBe(400);
    expect(bodyNoContent.error).toContain("评价内容");
  });
});
