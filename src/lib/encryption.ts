import crypto from "crypto";
import { logger } from "@/lib/logger";

// AES-256-GCM 密钥长度：32 字节
const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16; // 初始化向量长度
const AUTH_TAG_LENGTH = 16; // 认证标签长度

// 从环境变量获取加密密钥，未设置时使用开发环境默认密钥
const ENCRYPTION_KEY =
  process.env.BANK_ENCRYPTION_KEY ||
  "dev-only-key-32bytes-long-change!"; // 32 字节开发环境密钥

/**
 * 获取 32 字节的密钥 Buffer
 */
function getKey(): Buffer {
  const key = ENCRYPTION_KEY;
  if (key.length >= 32) {
    return Buffer.from(key.substring(0, 32), "utf8");
  }
  // 不足 32 字节时用 0 填充
  return Buffer.concat([
    Buffer.from(key, "utf8"),
    Buffer.alloc(32 - key.length),
  ]);
}

/**
 * 加密文本
 * @param plaintext 明文字符串
 * @returns 加密后的字符串（格式：iv:authTag:ciphertext，均为 hex 编码）
 */
export function encrypt(plaintext: string): string {
  if (!plaintext) return "";

  const key = getKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });

  let encrypted = cipher.update(plaintext, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");

  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

/**
 * 解密文本
 * @param encryptedText 加密字符串（格式：iv:authTag:ciphertext）
 * @returns 解密后的明文字符串
 */
export function decrypt(encryptedText: string): string {
  if (!encryptedText) return "";

  const key = getKey();
  const parts = encryptedText.split(":");

  if (parts.length !== 3) {
    // 如果格式不匹配（可能是未加密的旧数据），直接返回原文
    logger.warn("解密格式不匹配，返回原始文本");
    return encryptedText;
  }

  const [ivHex, authTagHex, encrypted] = parts;
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

/**
 * 检查字符串是否为加密格式（iv:authTag:ciphertext）
 */
export function isEncrypted(text: string): boolean {
  if (!text) return false;
  const parts = text.split(":");
  if (parts.length !== 3) return false;
  // 检查各部分是否为有效的 hex 字符串
  return /^[0-9a-f]+$/.test(parts[0]) && /^[0-9a-f]+$/.test(parts[1]) && /^[0-9a-f]+$/.test(parts[2]);
}
