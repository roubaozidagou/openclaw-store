import { vi } from "vitest";

// Mock environment variables
process.env.NEXTAUTH_SECRET = "test-secret-key-for-testing";
process.env.PAYJS_KEY = "test-payjs-key-1234567890abcdef";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
