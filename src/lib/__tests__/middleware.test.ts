import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock prisma - use vi.hoisted to avoid hoisting issues
const { mockPrisma, mockGetToken } = vi.hoisted(() => {
  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
    },
  };
  const mockGetToken = vi.fn();
  return { mockPrisma, mockGetToken };
});

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("next-auth/jwt", () => ({
  getToken: (...args: any[]) => mockGetToken(...args),
}));

import { isAdmin, requireAuth, requireAdmin } from "../middleware";

function createMockRequest() {
  return new Request("http://localhost:3000/api/test");
}

describe("isAdmin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("管理员用户返回 true", async () => {
    mockGetToken.mockResolvedValue({ id: "admin-1", email: "admin@example.com" });
    mockPrisma.user.findUnique.mockResolvedValue({ role: "ADMIN" });

    const result = await isAdmin(createMockRequest());
    expect(result).toBe(true);
  });

  it("普通用户返回 false", async () => {
    mockGetToken.mockResolvedValue({ id: "user-1", email: "user@example.com" });
    mockPrisma.user.findUnique.mockResolvedValue({ role: "USER" });

    const result = await isAdmin(createMockRequest());
    expect(result).toBe(false);
  });

  it("未登录（无 token）返回 false", async () => {
    mockGetToken.mockResolvedValue(null);

    const result = await isAdmin(createMockRequest());
    expect(result).toBe(false);
  });

  it("token 中无 id 返回 false", async () => {
    mockGetToken.mockResolvedValue({ email: "user@example.com" });

    const result = await isAdmin(createMockRequest());
    expect(result).toBe(false);
  });

  it("用户不存在返回 false", async () => {
    mockGetToken.mockResolvedValue({ id: "deleted-user" });
    mockPrisma.user.findUnique.mockResolvedValue(null);

    const result = await isAdmin(createMockRequest());
    expect(result).toBe(false);
  });
});

describe("requireAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("已登录用户返回用户信息", async () => {
    mockGetToken.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      name: "测试用户",
    });

    const result = await requireAuth(createMockRequest());
    expect(result).not.toBeNull();
    expect(result!.id).toBe("user-1");
    expect(result!.email).toBe("test@example.com");
    expect(result!.name).toBe("测试用户");
  });

  it("未登录返回 null", async () => {
    mockGetToken.mockResolvedValue(null);

    const result = await requireAuth(createMockRequest());
    expect(result).toBeNull();
  });

  it("token 中无 id 返回 null", async () => {
    mockGetToken.mockResolvedValue({ email: "test@example.com" });

    const result = await requireAuth(createMockRequest());
    expect(result).toBeNull();
  });
});

describe("requireAdmin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("管理员用户返回用户信息", async () => {
    mockGetToken.mockResolvedValue({
      id: "admin-1",
      email: "admin@example.com",
      name: "管理员",
    });
    mockPrisma.user.findUnique.mockResolvedValue({ role: "ADMIN" });

    const result = await requireAdmin(createMockRequest());
    expect(result.error).toBe(false);
    expect(result.user).toBeDefined();
    expect(result.user!.id).toBe("admin-1");
  });

  it("未登录返回 401 错误", async () => {
    mockGetToken.mockResolvedValue(null);

    const result = await requireAdmin(createMockRequest());
    expect(result.error).toBe(true);
    // 检查 response 状态
    const response = result.response as Response;
    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body.error).toBe("请先登录");
  });

  it("非管理员返回 403 错误", async () => {
    mockGetToken.mockResolvedValue({
      id: "user-1",
      email: "user@example.com",
      name: "普通用户",
    });
    mockPrisma.user.findUnique.mockResolvedValue({ role: "USER" });

    const result = await requireAdmin(createMockRequest());
    expect(result.error).toBe(true);
    const response = result.response as Response;
    expect(response.status).toBe(403);
    const body = await response.json();
    expect(body.error).toBe("需要管理员权限");
  });
});
