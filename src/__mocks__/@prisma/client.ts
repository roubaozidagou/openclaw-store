import { vi } from "vitest";

// 创建一个 mock PrismaClient
const mockPrismaClient = {
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    findMany: vi.fn(),
  },
  product: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    create: vi.fn(),
  },
  order: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    count: vi.fn(),
  },
  developer: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
    create: vi.fn(),
  },
  payout: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    count: vi.fn(),
  },
  commission: {
    create: vi.fn(),
    findMany: vi.fn(),
  },
  downloadRecord: {
    create: vi.fn(),
    findMany: vi.fn(),
  },
  $transaction: vi.fn((fn: any) => {
    if (typeof fn === "function") {
      return fn(mockPrismaClient);
    }
    return Promise.resolve([]);
  }),
};

export { mockPrismaClient as PrismaClient };
export default { PrismaClient: mockPrismaClient };
