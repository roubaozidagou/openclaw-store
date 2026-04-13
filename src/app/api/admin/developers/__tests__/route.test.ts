import { describe, it, expect, vi, beforeEach } from "vitest";

// 使用 vi.hoisted() 创建所有 mock 对象，避免变量提升问题
const { mockPrisma, mockRequireAdmin, mockLogger } = vi.hoisted(() => {
  const mockPrisma = {
    developer: {
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    user: {
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const mockRequireAdmin = vi.fn();
  const mockLogger = {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  };
  return { mockPrisma, mockRequireAdmin, mockLogger };
});

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("@/lib/middleware", () => ({
  requireAdmin: (...args: any[]) => mockRequireAdmin(...args),
}));

vi.mock("@/lib/logger", () => ({
  logger: mockLogger,
}));

import { GET, PUT } from "../route";

// 辅助函数：创建 mock Request
function createGetRequest(params: Record<string, string> = {}) {
  const url = new URL("http://localhost:3000/api/admin/developers");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return new Request(url.toString());
}

function createPutRequest(body: Record<string, unknown>) {
  return new Request("http://localhost:3000/api/admin/developers", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("管理员开发者审核 - PUT", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // 默认设置 requireAdmin 通过
    mockRequireAdmin.mockResolvedValue({ error: false, user: { id: "admin-1" } });
  });

  it("审核通过成功（更新 status）", async () => {
    const mockDeveloper = {
      id: "dev-1",
      userId: "user-1",
      storeName: "测试店铺",
      status: "PENDING",
    };

    mockPrisma.developer.findUnique.mockResolvedValue(mockDeveloper);
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const mockTx = {
        developer: {
          update: vi.fn().mockResolvedValue({
            ...mockDeveloper,
            status: "APPROVED",
          }),
        },
        user: {
          update: vi.fn().mockResolvedValue({ id: "user-1", isDeveloper: true }),
        },
      };
      return callback(mockTx);
    });

    const request = createPutRequest({
      developerId: "dev-1",
      action: "approve",
    });
    const response = await PUT(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("APPROVED");
    expect(body.message).toBe("开发者已通过审核");
    expect(mockPrisma.$transaction).toHaveBeenCalled();
  });

  it("审核拒绝成功（更新 status + rejectReason）", async () => {
    const mockDeveloper = {
      id: "dev-2",
      userId: "user-2",
      storeName: "拒绝测试店铺",
      status: "PENDING",
    };

    mockPrisma.developer.findUnique.mockResolvedValue(mockDeveloper);
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const mockTx = {
        developer: {
          update: vi.fn().mockResolvedValue({
            ...mockDeveloper,
            status: "REJECTED",
          }),
        },
        user: {
          update: vi.fn(),
        },
      };
      return callback(mockTx);
    });

    const request = createPutRequest({
      developerId: "dev-2",
      action: "reject",
      rejectReason: "资质不符",
    });
    const response = await PUT(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("REJECTED");
    expect(body.message).toBe("开发者已被拒绝");
  });

  it("缺少 developerId 或 action 参数返回 400", async () => {
    // 缺少 action
    const requestNoAction = createPutRequest({
      developerId: "dev-1",
    });
    const responseNoAction = await PUT(requestNoAction);
    const bodyNoAction = await responseNoAction.json();

    expect(responseNoAction.status).toBe(400);
    expect(bodyNoAction.success).toBe(false);
    expect(bodyNoAction.error).toContain("缺少");

    // 缺少 developerId
    const requestNoId = createPutRequest({
      action: "approve",
    });
    const responseNoId = await PUT(requestNoId);
    const bodyNoId = await responseNoId.json();

    expect(responseNoId.status).toBe(400);
    expect(bodyNoId.success).toBe(false);
  });

  it("开发者不存在返回 404", async () => {
    mockPrisma.developer.findUnique.mockResolvedValue(null);

    const request = createPutRequest({
      developerId: "nonexistent-id",
      action: "approve",
    });
    const response = await PUT(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error).toBe("开发者不存在");
  });

  it("无效操作返回 400", async () => {
    const request = createPutRequest({
      developerId: "dev-1",
      action: "invalid_action",
    });
    const response = await PUT(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toContain("无效的操作");
  });
});

describe("管理员开发者审核 - GET", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // 默认设置 requireAdmin 通过
    mockRequireAdmin.mockResolvedValue({ error: false, user: { id: "admin-1" } });
  });

  it("获取开发者列表成功（含分页和状态筛选）", async () => {
    const mockDevelopers = [
      {
        id: "dev-1",
        userId: "user-1",
        storeName: "店铺A",
        status: "APPROVED",
        user: { id: "user-1", email: "a@test.com", nickname: "开发者A" },
        _count: { products: 3 },
      },
      {
        id: "dev-2",
        userId: "user-2",
        storeName: "店铺B",
        status: "PENDING",
        user: { id: "user-2", email: "b@test.com", nickname: "开发者B" },
        _count: { products: 1 },
      },
    ];

    mockPrisma.developer.findMany.mockResolvedValue(mockDevelopers);
    mockPrisma.developer.count.mockResolvedValue(2);

    const request = createGetRequest({
      status: "PENDING",
      page: "1",
      pageSize: "10",
    });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.developers).toHaveLength(2);
    expect(body.data.total).toBe(2);
    expect(body.data.page).toBe(1);
    expect(body.data.pageSize).toBe(10);

    // 验证查询参数传递正确
    expect(mockPrisma.developer.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: "PENDING" },
        skip: 0,
        take: 10,
      })
    );
  });

  it("未登录或非管理员请求返回错误", async () => {
    mockRequireAdmin.mockResolvedValue({
      error: true,
      response: new Response(
        JSON.stringify({ success: false, error: "请先登录" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      ),
    });

    const request = createGetRequest();
    const response = await GET(request);

    expect(response.status).toBe(401);
  });
});
