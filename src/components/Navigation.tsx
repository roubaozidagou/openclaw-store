"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { MobileNav } from "./MobileNav";
import { useCart } from "@/lib/cart-context";

const navItems = [
  { label: "产品", href: "#products" },
  { label: "开发者中心", href: "/developer" },
  { label: "功能", href: "#features" },
  { label: "关于", href: "#about" },
];

export function Navigation() {
  const { data: session, status } = useSession();
  const { itemCount } = useCart();

  return (
    <>
      {/* Mobile Navigation */}
      <MobileNav />

      {/* Desktop Navigation */}
      <nav className="hidden md:block fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">OC</span>
              </div>
              <span className="font-semibold text-lg tracking-tight">OpenClaw Store</span>
            </Link>

            {/* Desktop Nav */}
            <div className="flex items-center gap-8">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* CTA - 根据登录状态显示 */}
            <div className="flex items-center gap-3">
              {status === "loading" ? (
                <div className="w-20 h-8 bg-gray-100 rounded-full animate-pulse" />
              ) : session ? (
                <>
                  {/* 购物车 */}
                  <Link href="/cart" className="relative">
                    <Button variant="ghost" size="sm" className="relative">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      {itemCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white text-[10px] rounded-full flex items-center justify-center">
                          {itemCount > 9 ? "9+" : itemCount}
                        </span>
                      )}
                    </Button>
                  </Link>

                  {/* 我的订单 */}
                  <Link href="/dashboard">
                    <Button variant="ghost" size="sm" className="text-sm">
                      我的订单
                    </Button>
                  </Link>

                  {/* 用户头像/昵称 */}
                  <Link href="/dashboard" className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                      <span className="text-white font-semibold text-xs">
                        {(session.user?.name || session.user?.email || "U")[0].toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm text-gray-700 max-w-[80px] truncate">
                      {session.user?.name || "用户"}
                    </span>
                  </Link>

                  {/* 退出 */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="text-sm text-gray-500 hover:text-red-500"
                  >
                    退出
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost" size="sm">登录</Button>
                  </Link>
                  <Link href="/register">
                    <Button size="sm" className="bg-black text-white hover:bg-gray-800 rounded-full px-5">
                      开始使用
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
