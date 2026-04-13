"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/products";

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();

  const total = subtotal;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 md:pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2">购物车是空的</h2>
          <p className="text-sm sm:text-base text-gray-500 mb-8">去看看有什么值得买的吧</p>
          <Link href="/packages">
            <Button className="bg-black text-white hover:bg-gray-800 rounded-full px-6 sm:px-8">
              逛逛商店
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-14 md:pt-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-6 sm:mb-8">购物车</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3 sm:space-y-4">
            {items.map((item) => (
              <Card key={item.id} className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex gap-3 sm:gap-4">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl sm:rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl sm:text-3xl">📦</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <Link href={`/packages/${item.slug}`} className="font-semibold text-gray-900 hover:text-orange-500 text-sm sm:text-base">
                        {item.name}
                      </Link>
                      <p className="text-xs sm:text-sm text-gray-500 mt-1">永久授权 · 终身使用</p>

                      <div className="flex items-center justify-between mt-3 sm:mt-4">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-8 h-8 p-0 rounded-lg"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="w-8 text-center text-sm sm:text-base font-medium">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-8 h-8 p-0 rounded-lg"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>

                        <div className="text-right">
                          <p className="font-semibold text-gray-900 text-sm sm:text-base">{formatPrice(item.price * item.quantity)}</p>
                          <button
                            className="text-xs sm:text-sm text-gray-400 hover:text-red-500 mt-1"
                            onClick={() => removeItem(item.id)}
                          >
                            删除
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Link href="/packages" className="inline-flex items-center gap-2 text-gray-500 hover:text-orange-500 mt-4 text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              继续购物
            </Link>
          </div>

          {/* Order Summary - sticky on desktop */}
          <div>
            <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl sticky top-20">
              <CardContent className="p-4 sm:p-6">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">订单摘要</h3>

                <div className="space-y-3 sm:space-y-4">
                  <div className="flex justify-between text-sm sm:text-base text-gray-600">
                    <span>商品小计</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="border-t pt-3 sm:pt-4 flex justify-between font-semibold text-base sm:text-lg">
                    <span>合计</span>
                    <span className="text-orange-500">{formatPrice(total)}</span>
                  </div>
                </div>

                <Link href="/checkout" className="block mt-4 sm:mt-6">
                  <Button className="w-full h-11 sm:h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl text-sm sm:text-base">
                    去结算
                  </Button>
                </Link>

                <p className="text-xs text-gray-400 text-center mt-4">
                  点击结算即表示同意{" "}
                  <Link href="/terms" className="underline">服务条款</Link>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
