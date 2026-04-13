import { prisma } from "./prisma";
import { getToken } from "next-auth/jwt";

// 验证用户是否为管理员
export async function isAdmin(request: Request): Promise<boolean> {
  const token = await getToken({
    req: request as any,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token?.id) {
    return false;
  }

  const user = await prisma.user.findUnique({
    where: { id: token.id as string },
    select: { role: true },
  });

  return user?.role === "ADMIN";
}

// 验证用户是否已登录，返回用户信息或 null
export async function requireAuth(request: Request) {
  const token = await getToken({
    req: request as any,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token?.id) {
    return null;
  }

  return {
    id: token.id as string,
    email: token.email as string,
    name: token.name as string | null,
  };
}

// 管理员权限验证的快捷方法
export async function requireAdmin(request: Request) {
  const auth = await requireAuth(request);
  if (!auth) {
    return { error: true, response: Response.json({ success: false, error: "请先登录" }, { status: 401 }) };
  }

  const admin = await isAdmin(request);
  if (!admin) {
    return { error: true, response: Response.json({ success: false, error: "需要管理员权限" }, { status: 403 }) };
  }

  return { error: false, user: auth };
}
