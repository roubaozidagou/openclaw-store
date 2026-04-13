import { NextResponse } from "next/server";

// 请求记录结构
interface RateLimitRecord {
  count: number;
  resetTime: number; // 重置时间戳（毫秒）
}

// 内存存储
const ipStore = new Map<string, RateLimitRecord>();
const userStore = new Map<string, RateLimitRecord>();

// 定时清理过期记录（每5分钟执行一次，防止内存泄漏）
const CLEANUP_INTERVAL = 5 * 60 * 1000;

// 启动定时清理器
let cleanupTimer: ReturnType<typeof setInterval> | null = null;

function startCleanup() {
  if (cleanupTimer) return; // 避免重复启动
  cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of ipStore) {
      if (now >= record.resetTime) {
        ipStore.delete(key);
      }
    }
    for (const [key, record] of userStore) {
      if (now >= record.resetTime) {
        userStore.delete(key);
      }
    }
  }, CLEANUP_INTERVAL);

  // 允许在非生产环境下定时器不阻止进程退出
  if (cleanupTimer && typeof (cleanupTimer as any).unref === "function") {
    (cleanupTimer as any).unref();
  }
}

startCleanup();

/**
 * 通用限流检查函数
 * @param store 存储Map
 * @param key 限流键（IP地址或用户ID）
 * @param maxRequests 时间窗口内最大请求数
 * @param windowMs 时间窗口（毫秒）
 * @returns { limited: boolean, remaining: number, resetTime: number }
 */
function checkRateLimit(
  store: Map<string, RateLimitRecord>,
  key: string,
  maxRequests: number,
  windowMs: number
): { limited: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const record = store.get(key);

  // 没有记录或已过期，创建新记录
  if (!record || now >= record.resetTime) {
    store.set(key, {
      count: 1,
      resetTime: now + windowMs,
    });
    return {
      limited: false,
      remaining: maxRequests - 1,
      resetTime: now + windowMs,
    };
  }

  // 未过期，增加计数
  record.count += 1;

  if (record.count > maxRequests) {
    return {
      limited: true,
      remaining: 0,
      resetTime: record.resetTime,
    };
  }

  return {
    limited: false,
    remaining: maxRequests - record.count,
    resetTime: record.resetTime,
  };
}

/**
 * 按 IP 限流
 * @param key IP 地址或其他标识
 * @param maxRequests 时间窗口内最大请求数
 * @param windowMs 时间窗口（毫秒）
 * @returns 限流结果。如果被限流，可直接返回 { limited: true, response: NextResponse }
 */
export function rateLimitByIp(
  key: string,
  maxRequests: number,
  windowMs: number
): { limited: boolean; response?: NextResponse } {
  const result = checkRateLimit(ipStore, `ip:${key}`, maxRequests, windowMs);

  if (result.limited) {
    const retryAfterSeconds = Math.ceil(
      (result.resetTime - Date.now()) / 1000
    );
    return {
      limited: true,
      response: NextResponse.json(
        { success: false, error: `请求过于频繁，请${retryAfterSeconds}秒后再试` },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfterSeconds),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(Math.ceil(result.resetTime / 1000)),
          },
        }
      ),
    };
  }

  return { limited: false };
}

/**
 * 按用户ID限流
 * @param userId 用户ID
 * @param maxRequests 时间窗口内最大请求数
 * @param windowMs 时间窗口（毫秒）
 * @returns 限流结果。如果被限流，可直接返回 { limited: true, response: NextResponse }
 */
export function rateLimitByUser(
  userId: string,
  maxRequests: number,
  windowMs: number
): { limited: boolean; response?: NextResponse } {
  const result = checkRateLimit(
    userStore,
    `user:${userId}`,
    maxRequests,
    windowMs
  );

  if (result.limited) {
    const retryAfterSeconds = Math.ceil(
      (result.resetTime - Date.now()) / 1000
    );
    return {
      limited: true,
      response: NextResponse.json(
        { success: false, error: `请求过于频繁，请${retryAfterSeconds}秒后再试` },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfterSeconds),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(Math.ceil(result.resetTime / 1000)),
          },
        }
      ),
    };
  }

  return { limited: false };
}

/**
 * 从 Request 中提取客户端 IP
 */
export function getClientIp(request: Request): string {
  // 优先检查常见代理头
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }

  // 回退到 unknown
  return "unknown";
}
