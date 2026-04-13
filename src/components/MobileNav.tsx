"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "首页", href: "/" },
  { label: "产品", href: "/#products" },
  { label: "功能", href: "/#features" },
  { label: "开发者中心", href: "/developer" },
  { label: "登录", href: "/login" },
];

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-b border-black/5">
        <div className="flex items-center justify-between h-14 px-4">
          <Link href="/" className="flex items-center gap-2" onClick={() => setIsOpen(false)}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
              <span className="text-white font-bold text-xs">OC</span>
            </div>
            <span className="font-semibold text-base">OpenClaw Store</span>
          </Link>
          
          {/* Hamburger Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
            aria-label="菜单"
          >
            <div className="w-5 h-4 relative flex flex-col justify-between">
              <span className={`block w-full h-0.5 bg-gray-900 rounded-full transition-transform origin-center ${isOpen ? 'rotate-45 top-1/2' : 'top-0'}`} />
              <span className={`block w-full h-0.5 bg-gray-900 rounded-full transition-opacity ${isOpen ? 'opacity-0' : 'opacity-100'}`} />
              <span className={`block w-full h-0.5 bg-gray-900 rounded-full transition-transform origin-center ${isOpen ? '-rotate-45 top-1/2' : 'bottom-0'}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div className={`md:hidden fixed top-0 right-0 bottom-0 w-72 z-50 bg-white shadow-2xl transition-transform duration-300 ease-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full pt-14">
          {/* Logo */}
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-bold text-xs">OC</span>
              </div>
              <span className="font-semibold text-base">菜单</span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="flex-1 px-4 py-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="flex items-center h-12 px-4 rounded-xl text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                <span className="font-medium">{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="px-4 py-6 border-t border-gray-100">
            <Link href="/register" onClick={() => setIsOpen(false)}>
              <Button className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl">
                立即注册
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
