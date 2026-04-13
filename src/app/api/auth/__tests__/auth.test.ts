import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock prisma - use vi.hoisted to avoid hoisting issues
const { mockPrisma } = vi.hoisted(() => {
  const mockPrisma = {
    user: {
      findUnique: vi.fn(),
    },
  };
  return { mockPrisma };
});

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

// Mock bcryptjs
vi.mock("bcryptjs", () => ({
  default: {
    compare: vi.fn(),
    genSalt: vi.fn(),
    hash: vi.fn(),
  },
}));

import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";

// NextAuth v4 的 CredentialsProvider 将 authorize 存储在 options 中
function getAuthorizeFn() {
  const provider = authOptions.providers[0] as any;
  return provider.options?.authorize ?? provider.authorize;
}

describe("NextAuth authorize 函数", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("正确邮箱密码登录成功", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      passwordHash: "hashed-password",
      nickname: "测试用户",
      role: "USER",
    });

    vi.mocked(bcrypt.compare).mockResolvedValue(true as unknown as never);

    const credentials = {
      email: "test@example.com",
      password: "password123",
    };

    const authorizeFn = getAuthorizeFn();
    const result = await authorizeFn(credentials);

    expect(result).not.toBeNull();
    expect(result.id).toBe("user-1");
    expect(result.email).toBe("test@example.com");
    expect(result.name).toBe("测试用户");
    expect(result.role).toBe("USER");

    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: "test@example.com" },
    });
    expect(bcrypt.compare).toHaveBeenCalledWith("password123", "hashed-password");
  });

  it("错误密码返回统一错误信息", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: "user-1",
      email: "test@example.com",
      passwordHash: "hashed-password",
      nickname: "测试用户",
      role: "USER",
    });

    vi.mocked(bcrypt.compare).mockResolvedValue(false as unknown as never);

    const credentials = {
      email: "test@example.com",
      password: "wrongpassword",
    };

    const authorizeFn = getAuthorizeFn();
    await expect(authorizeFn(credentials)).rejects.toThrow("邮箱或密码不正确");
  });

  it("不存在的用户返回统一错误信息", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    const credentials = {
      email: "notexist@example.com",
      password: "password123",
    };

    const authorizeFn = getAuthorizeFn();
    await expect(authorizeFn(credentials)).rejects.toThrow("邮箱或密码不正确");
  });

  it("未提供邮箱或密码时返回错误", async () => {
    const credentials = {
      email: "",
      password: "",
    };

    const authorizeFn = getAuthorizeFn();
    await expect(authorizeFn(credentials)).rejects.toThrow("请输入邮箱和密码");
  });

  it("未提供 credentials 对象时返回错误", async () => {
    const authorizeFn = getAuthorizeFn();
    await expect(authorizeFn(null)).rejects.toThrow("请输入邮箱和密码");
  });
});
