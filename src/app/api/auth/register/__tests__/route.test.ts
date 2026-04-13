import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock prisma - use vi.hoisted to avoid hoisting issues
const { mockPrisma } = vi.hoisted(() => {
  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };
  return { mockPrisma };
});

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

// Mock rate-limit
vi.mock("@/lib/rate-limit", () => ({
  rateLimitByIp: vi.fn().mockResolvedValue(false),
  getClientIp: vi.fn().mockReturnValue("127.0.0.1"),
}));

// Mock bcryptjs
vi.mock("bcryptjs", () => ({
  default: {
    genSalt: vi.fn().mockResolvedValue("mock-salt"),
    hash: vi.fn().mockResolvedValue("mock-hash-$2a$10$abcdef"),
  },
}));

import { POST } from "../route";

function createRequest(body: Record<string, unknown>) {
  return new Request("http://localhost:3000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("成功注册", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      nickname: "测试用户",
    });

    const req = createRequest({
      email: "test@example.com",
      password: "password123",
      nickname: "测试用户",
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.email).toBe("test@example.com");
    expect(data.data.nickname).toBe("测试用户");
    expect(data.message).toBe("注册成功");

    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: "test@example.com" },
    });
    expect(mockPrisma.user.create).toHaveBeenCalled();
  });

  it("重复邮箱注册返回 409", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
    });

    const req = createRequest({
      email: "test@example.com",
      password: "password123",
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(409);
    expect(data.success).toBe(false);
    expect(data.error).toBe("该邮箱已被注册");
  });

  it("缺少必填字段（无邮箱）返回 400", async () => {
    const req = createRequest({
      password: "password123",
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("请提供邮箱和密码");
  });

  it("缺少必填字段（无密码）返回 400", async () => {
    const req = createRequest({
      email: "test@example.com",
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("请提供邮箱和密码");
  });

  it("密码太短（少于6位）返回 400", async () => {
    const req = createRequest({
      email: "test@example.com",
      password: "12345",
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("密码长度不能少于6位");
  });

  it("邮箱格式不合法返回 400", async () => {
    const req = createRequest({
      email: "invalid-email",
      password: "password123",
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("邮箱格式不正确");
  });

  it("昵称过长（超过50字符）返回 400", async () => {
    const longNickname = "a".repeat(51);

    const req = createRequest({
      email: "test@example.com",
      password: "password123",
      nickname: longNickname,
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBe("昵称过长，最多50个字符");
  });

  it("没有昵称时也能成功注册", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      nickname: null,
    });

    const req = createRequest({
      email: "test@example.com",
      password: "password123",
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.nickname).toBeNull();
  });
});
