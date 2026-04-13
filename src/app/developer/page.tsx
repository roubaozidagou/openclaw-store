"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AuthGuard } from "@/components/AuthGuard";
import { DeveloperTierBadge } from "@/components/DeveloperTierBadge";
import {
  calculateTier,
  getTierLabel,
  getTierProgress,
} from "@/lib/developer-tier";
import { formatPrice } from "@/lib/products";
import { getPlatformFeeRate } from "@/lib/commission";

interface DeveloperProduct {
  id: string;
  name: string;
  status: string;
  salesCount: number;
  price: number;
}

interface DeveloperInfo {
  id: string;
  storeName: string;
  description: string | null;
  avatar: string | null;
  status: string;
  totalEarnings: number;
  balance: number;
  productCount: number;
  products: DeveloperProduct[];
  createdAt: string;
  avgRating?: number;
  ratingCount?: number;
  totalSales?: number;
  tier?: string;
}

interface DeveloperOrder {
  id: string;
  orderNo: string;
  amount: number;
  status: string;
  createdAt: string;
  developerShare: number;
  product: {
    name: string;
  };
}

const tabs = [
  { key: "overview", label: "概览", icon: "📊" },
  { key: "products", label: "系统包", icon: "📦" },
  { key: "orders", label: "订单", icon: "📝" },
];

export default function DeveloperDashboard() {
  return (
    <AuthGuard>
      <DeveloperContent />
    </AuthGuard>
  );
}

function DeveloperContent() {
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "orders">("overview");
  const [developer, setDeveloper] = useState<DeveloperInfo | null>(null);
  const [orders, setOrders] = useState<DeveloperOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 从 API 获取开发者信息和订单
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        // 获取开发者信息
        const devRes = await fetch("/api/developer");
        const devJson = await devRes.json();
        if (devJson.success) {
          setDeveloper(devJson.data);
        } else {
          setError(devJson.error || "获取开发者信息失败");
          setLoading(false);
          return;
        }

        // 获取开发者的真实订单数据
        try {
          const ordersRes = await fetch("/api/orders?developer=true&pageSize=50");
          const ordersJson = await ordersRes.json();
          if (ordersJson.success && ordersJson.data?.orders) {
            setOrders(ordersJson.data.orders);
          }
        } catch {
          // 订单获取失败不影响整体页面
        }

        setLoading(false);
      } catch (err) {
        setError("网络错误，请稍后重试");
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Loading 状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">加载开发者数据...</p>
        </div>
      </div>
    );
  }

  // 错误或不是开发者
  if (error || !developer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            {error === "您还不是开发者" ? "成为开发者" : "加载失败"}
          </h2>
          <p className="text-gray-500 mb-6">
            {error === "您还不是开发者"
              ? "申请成为开发者后即可管理你的系统包"
              : error || "请稍后重试"}
          </p>
          {error === "您还不是开发者" ? (
            <Link href="/developer/apply">
              <Button className="bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-full px-8">
                申请成为开发者
              </Button>
            </Link>
          ) : (
            <Button variant="outline" onClick={() => window.location.reload()}>
              重新加载
            </Button>
          )}
        </div>
      </div>
    );
  }

  // 审核中的开发者
  if (developer.status === "PENDING") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md text-center">
          <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">审核中</h2>
          <p className="text-gray-500 mb-6">
            你的开发者申请正在审核中，请耐心等待 1-3 个工作日
          </p>
          <Link href="/">
            <Button className="bg-black text-white hover:bg-gray-800 rounded-full px-8">
              返回首页
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalSales = developer.products.reduce((sum, p) => sum + (p.salesCount || 0), 0);
  const publishedCount = developer.products.filter(p => p.status === "PUBLISHED").length;

  // 计算当前等级的抽成比例
  const devPlatformRate = getPlatformFeeRate(developer.tier);
  const devSharePercent = Math.round((1 - devPlatformRate) * 100);
  const devPlatformPercent = Math.round(devPlatformRate * 100);

  // 计算等级
  const currentTier = developer.tier || calculateTier(totalSales, developer.ratingCount || 0);
  const tierProgress = getTierProgress(totalSales, developer.ratingCount || 0);

  // 使用真实订单数据，概览页只显示最近3条
  const recentOrders = orders.slice(0, 3);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PAID": return "已完成";
      case "PENDING": return "待支付";
      case "CANCELLED": return "已取消";
      case "REFUNDED": return "已退款";
      default: return status;
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "PAID": return "bg-green-50 text-green-600";
      case "PENDING": return "bg-orange-50 text-orange-600";
      case "CANCELLED": return "bg-gray-100 text-gray-600";
      case "REFUNDED": return "bg-red-50 text-red-600";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      {/* Header - desktop only */}
      <header className="hidden md:block bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">OC</span>
              </div>
              <span className="font-semibold text-lg tracking-tight">开发者中心</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/"><Button variant="ghost" size="sm">返回首页</Button></Link>
              <Link href="/developer/upload">
                <Button size="sm" className="bg-black text-white hover:bg-gray-800 rounded-full">上传系统包</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero - desktop only */}
      <section className="hidden md:block pt-20 pb-12 px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 text-orange-600 text-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            开发者面板
          </div>
          <div className="flex items-center gap-3 mb-4">
            <h1 className="text-4xl lg:text-5xl font-semibold text-gray-900">{developer.storeName}</h1>
            <DeveloperTierBadge tier={currentTier} />
          </div>
          {developer.description && (
            <p className="text-lg text-gray-500 max-w-2xl">{developer.description}</p>
          )}
        </div>
      </section>

      {/* Stats - responsive */}
      <section className="px-4 sm:px-6 py-6 md:pt-6 md:pb-8">
        <div className="max-w-6xl mx-auto">
          {/* 等级进度条 */}
          {tierProgress.nextTier && (
            <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl mb-4">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <DeveloperTierBadge tier={currentTier} />
                    <span className="text-sm text-gray-500">
                      距离 <strong className="text-gray-700">{getTierLabel(tierProgress.nextTier)}</strong> 还需 {tierProgress.remaining} 积分
                    </span>
                  </div>
                  <span className="text-sm text-gray-400">{tierProgress.progress}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full transition-all duration-500"
                    style={{ width: `${tierProgress.progress}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
            <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
              <CardContent className="p-4 sm:p-6">
                <p className="text-xs sm:text-sm text-gray-500 mb-1">累计收入</p>
                <p className="text-xl sm:text-2xl lg:text-4xl font-semibold text-gray-900">{formatPrice(developer.totalEarnings)}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
              <CardContent className="p-4 sm:p-6">
                <p className="text-xs sm:text-sm text-gray-500 mb-1">可提现</p>
                <p className="text-xl sm:text-2xl lg:text-4xl font-semibold text-green-600">{formatPrice(developer.balance)}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
              <CardContent className="p-4 sm:p-6">
                <p className="text-xs sm:text-sm text-gray-500 mb-1">总销量</p>
                <p className="text-xl sm:text-2xl lg:text-4xl font-semibold text-gray-900">{totalSales}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
              <CardContent className="p-4 sm:p-6">
                <p className="text-xs sm:text-sm text-gray-500 mb-1">在售</p>
                <p className="text-xl sm:text-2xl lg:text-4xl font-semibold text-gray-900">{publishedCount}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
              <CardContent className="p-4 sm:p-6">
                <p className="text-xs sm:text-sm text-gray-500 mb-1">平均评分</p>
                <p className="text-xl sm:text-2xl lg:text-4xl font-semibold text-gray-900">
                  {developer.avgRating != null && developer.avgRating > 0
                    ? `${developer.avgRating.toFixed(1)}`
                    : "--"}
                </p>
                {developer.ratingCount != null && (
                  <p className="text-xs text-gray-400 mt-1">{developer.ratingCount} 条评价</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Mobile Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 flex flex-col items-center py-3 text-xs transition-colors ${
                activeTab === tab.key ? "text-orange-500" : "text-gray-400"
              }`}
            >
              <span className="text-xl mb-1">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <section className="px-4 sm:px-6 pb-8">
        <div className="max-w-6xl mx-auto">
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">最近订单</h2>
                <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
                  <CardContent className="p-0">
                    {recentOrders.length === 0 ? (
                      <div className="p-6 text-center text-gray-500">
                        暂无订单
                      </div>
                    ) : (
                      recentOrders.map((order, i) => (
                        <div key={order.id} className={`flex items-center justify-between p-4 sm:p-6 ${i !== recentOrders.length - 1 ? 'border-b border-gray-100' : ''}`}>
                          <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gray-100 flex items-center justify-center">
                              <span className="text-lg sm:text-xl">📦</span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-sm sm:text-base">{order.product?.name || "未知产品"}</p>
                              <p className="text-xs sm:text-sm text-gray-400">{new Date(order.createdAt).toLocaleDateString("zh-CN")}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900 text-sm sm:text-base">{formatPrice(order.amount)}</p>
                            <Badge variant="secondary" className={`mt-1 ${getStatusStyle(order.status)} border-0 text-xs`}>{getStatusLabel(order.status)}</Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>

              <div>
                <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">快捷操作</h2>
                <div className="space-y-3">
                  <Link href="/developer/upload">
                    <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4 sm:p-6 flex items-center gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                          <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 text-sm sm:text-base">上传新系统包</p>
                          <p className="text-xs sm:text-sm text-gray-500">创建并发布新的 AI 团队系统包</p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                  <Link href="/developer/withdraw">
                    <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4 sm:p-6 flex items-center gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                          <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 text-sm sm:text-base">申请提现</p>
                          <p className="text-xs sm:text-sm text-gray-500">当前可提现 {formatPrice(developer.balance)}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">我的系统包</h2>
                <Link href="/developer/upload">
                  <Button size="sm" className="bg-orange-500 hover:bg-orange-600 rounded-lg text-xs sm:text-sm">上传</Button>
                </Link>
              </div>
              {developer.products.length === 0 ? (
                <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
                  <CardContent className="p-8 text-center">
                    <p className="text-gray-500 mb-4">还没有系统包</p>
                    <Link href="/developer/upload">
                      <Button className="bg-orange-500 hover:bg-orange-600 rounded-full">
                        上传第一个系统包
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {developer.products.map((product) => (
                    <Card key={product.id} className="border-0 shadow-sm rounded-xl sm:rounded-2xl overflow-hidden">
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{product.name}</h3>
                            <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
                          </div>
                          <Badge
                            variant="secondary"
                            className={`text-xs border-0 ${
                              product.status === "PUBLISHED"
                                ? "bg-green-50 text-green-600"
                                : product.status === "DRAFT"
                                ? "bg-gray-100 text-gray-600"
                                : "bg-orange-50 text-orange-600"
                            }`}
                          >
                            {product.status === "PUBLISHED" ? "已发布" : product.status === "DRAFT" ? "草稿" : product.status}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <p className="text-xs sm:text-sm text-gray-500">{product.salesCount || 0} 销量</p>
                          <Button variant="ghost" size="sm" className="text-gray-400 hover:text-gray-600 text-xs sm:text-sm">编辑 →</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "orders" && (
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">订单记录</h2>
              {orders.length === 0 ? (
                <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
                  <CardContent className="p-8 text-center">
                    <p className="text-gray-500">暂无订单记录</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl overflow-x-auto">
                  <CardContent className="p-0 min-w-[500px]">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-xs sm:text-sm text-gray-400 border-b">
                          <th className="p-3 sm:p-4 sm:p-6 font-medium">订单号</th>
                          <th className="p-3 sm:p-4 sm:p-6 font-medium">产品</th>
                          <th className="p-3 sm:p-4 sm:p-6 font-medium">金额</th>
                          <th className="p-3 sm:p-4 sm:p-6 font-medium">分成</th>
                          <th className="p-3 sm:p-4 sm:p-6 font-medium">状态</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order, i) => (
                          <tr key={order.id} className={`text-xs sm:text-sm ${i !== orders.length - 1 ? 'border-b border-gray-50' : ''}`}>
                            <td className="p-3 sm:p-4 sm:p-6 font-mono text-gray-900">{order.orderNo}</td>
                            <td className="p-3 sm:p-4 sm:p-6 text-gray-900">{order.product?.name || "未知产品"}</td>
                            <td className="p-3 sm:p-4 sm:p-6 text-gray-900">{formatPrice(order.amount)}</td>
                            <td className="p-3 sm:p-4 sm:p-6 text-green-600">{formatPrice(order.developerShare)}</td>
                            <td className="p-3 sm:p-4 sm:p-6"><Badge variant="secondary" className={`${getStatusStyle(order.status)} border-0 text-xs`}>{getStatusLabel(order.status)}</Badge></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Commission Banner - desktop only */}
      <section className="hidden md:block px-6 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gradient-to-r from-orange-50 via-red-50 to-orange-50 rounded-3xl p-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">分成说明</h3>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: "💰", title: `${devSharePercent}% 归开发者`, desc: "每笔订单的绝大部分收入归你所有" },
                { icon: "⚡", title: "实时到账", desc: "订单完成后收入立即进入可提现余额" },
                { icon: "📅", title: "每月结算", desc: "每月 1 日可申请提现上月收入，满 ¥100 起提" },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center flex-shrink-0">
                    <span className="text-xl">{item.icon}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{item.title}</p>
                    <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
