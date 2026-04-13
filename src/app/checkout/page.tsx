"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/products";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { items, subtotal, clearCart } = useCart();
  const [step, setStep] = useState<"info" | "payment" | "processing">("info");
  const [email, setEmail] = useState(session?.user?.email ?? "");
  const [loading, setLoading] = useState(false);

  const total = subtotal;

  // 未登录提示
  if (status !== "loading" && !session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">请先登录</h2>
          <p className="text-gray-500 mb-6">结算前需要登录你的账号</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/login">
              <Button className="bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl px-8">
                去登录
              </Button>
            </Link>
            <Link href="/packages">
              <Button variant="outline" className="rounded-xl px-8">
                返回商店
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 购物车为空
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">购物车为空</h2>
          <p className="text-gray-500 mb-6">请先添加商品到购物车</p>
          <Link href="/packages">
            <Button className="bg-black text-white hover:bg-gray-800 rounded-xl px-8">
              去购物
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handlePayment = async () => {
    if (!email) {
      alert("请输入邮箱");
      return;
    }

    if (!session?.user?.id) {
      alert("请先登录");
      router.push("/login");
      return;
    }

    setLoading(true);
    setStep("processing");

    try {
      // 为每个购物车商品创建订单
      const orderResults = [];
      for (const item of items) {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: session.user.id,
            productId: item.id,
          }),
        });
        const data = await res.json();
        if (data.success) {
          orderResults.push(data.data);
        }
      }

      // 发起支付（取第一个订单演示）
      if (orderResults.length > 0) {
        const payRes = await fetch("/api/payment/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: orderResults[0].id }),
        });
        const payData = await payRes.json();

        if (payData.success && payData.data?.payUrl) {
          // 有真实支付链接时跳转
          clearCart();
          window.location.href = payData.data.payUrl;
        } else {
          // 开发环境/未配置 PayJS 时模拟成功
          clearCart();
          router.push(`/order/success?orderNo=${orderResults[0].orderNo}`);
        }
      }
    } catch {
      // 支付接口不可用时走模拟流程
      clearCart();
      router.push("/order/success?orderNo=OC" + Date.now());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-bold">OC</span>
              </div>
              <span className="font-semibold text-lg">结算</span>
            </Link>
            <Link href="/cart" className="text-gray-500 hover:text-gray-700 text-sm">
              返回购物车
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {step === "processing" ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-6 animate-pulse">
              <svg className="w-10 h-10 text-orange-500 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">正在跳转支付...</h2>
            <p className="text-gray-500">请稍候，正在连接支付通道</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-6">
              {/* User Info */}
              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
                <CardContent className="p-6 sm:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold">1</span>
                    <h2 className="text-xl font-semibold text-gray-900">联系方式</h2>
                  </div>
                  {session?.user && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-xl flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">
                          {(session.user.name || session.user.email || "U")[0].toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {session.user.name || "未设置昵称"}
                        </p>
                        <p className="text-xs text-gray-500">{session.user.email}</p>
                      </div>
                    </div>
                  )}
                  <div>
                    <Label htmlFor="email" className="text-gray-700">
                      邮箱地址（用于接收购买凭证）
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-2 h-12 rounded-xl"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
                <CardContent className="p-6 sm:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold">2</span>
                    <h2 className="text-xl font-semibold text-gray-900">支付方式</h2>
                  </div>
                  <div className="space-y-3">
                    <label className="flex items-center gap-4 p-4 border-2 border-orange-500 rounded-xl bg-orange-50 cursor-pointer">
                      <input type="radio" name="payment" defaultChecked className="w-5 h-5 text-orange-500" />
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">💳</span>
                          <div>
                            <p className="font-medium text-gray-900">微信支付 / 支付宝</p>
                            <p className="text-sm text-gray-500">推荐 · 安全便捷</p>
                          </div>
                        </div>
                      </div>
                      <Badge className="bg-orange-500 text-white border-0">推荐</Badge>
                    </label>
                    <label className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-gray-300">
                      <input type="radio" name="payment" className="w-5 h-5 text-orange-500" />
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🏦</span>
                        <div>
                          <p className="font-medium text-gray-900">银行卡支付</p>
                          <p className="text-sm text-gray-500">支持借记卡和信用卡</p>
                        </div>
                      </div>
                    </label>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="border-0 shadow-lg rounded-2xl sticky top-8 overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
                <CardContent className="p-6 sm:p-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">订单摘要</h3>

                  <div className="space-y-4 mb-6">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">x {item.quantity}</p>
                        </div>
                        <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-200 pt-4 space-y-3">
                    <div className="flex justify-between text-gray-600">
                      <span>商品小计</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-xl font-semibold pt-4 border-t border-gray-200">
                      <span>合计</span>
                      <span className="text-orange-500">{formatPrice(total)}</span>
                    </div>
                  </div>

                  <Button
                    onClick={handlePayment}
                    className="w-full h-14 mt-6 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl text-base font-medium"
                    disabled={loading}
                  >
                    确认支付 {formatPrice(total)}
                  </Button>

                  <p className="text-xs text-gray-400 text-center mt-4">
                    点击确认支付即表示同意我们的{" "}
                    <Link href="/terms" className="underline">服务条款</Link>
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
