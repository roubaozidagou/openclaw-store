"use client";

import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function AuthStatus() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
        <div className="w-16 h-4 bg-gray-200 rounded animate-pulse" />
      </div>
    );
  }

  if (session) {
    const displayName = session.user?.name || session.user?.email || "用户";
    const initial = displayName[0].toUpperCase();

    return (
      <div className="flex items-center gap-2 sm:gap-3">
        {/* 用户信息 */}
        <Link href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center flex-shrink-0">
            {session.user?.image ? (
              <img
                src={session.user.image}
                alt={displayName}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-white font-semibold text-xs sm:text-sm">{initial}</span>
            )}
          </div>
          <span className="text-sm text-gray-700 max-w-[80px] sm:max-w-[120px] truncate hidden sm:inline">
            {displayName}
          </span>
        </Link>

        {/* 我的订单 */}
        <Link href="/dashboard" className="hidden sm:inline-flex">
          <Button variant="ghost" size="sm" className="text-sm text-gray-600">
            我的订单
          </Button>
        </Link>

        {/* 退出按钮 */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="text-sm h-8 sm:h-9 text-gray-500 hover:text-red-500 hover:border-red-200"
        >
          退出
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login">
        <Button variant="ghost" size="sm" className="text-sm">
          登录
        </Button>
      </Link>
      <Link href="/register">
        <Button size="sm" className="bg-black text-white hover:bg-gray-800 rounded-full text-sm h-9">
          注册
        </Button>
      </Link>
    </div>
  );
}
