"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/products";

interface RecentOrder {
  id: string;
  orderNo: string;
  amount: number;
  status: string;
  createdAt: string;
  product: { name: string };
  user: { email: string; nickname: string | null };
}

interface PendingProduct {
  id: string;
  name: string;
}

interface PendingDeveloper {
  id: string;
  storeName: string;
}

interface PendingPayout {
  id: string;
  amount: number;
  developer: { storeName: string };
}

interface AdminStats {
  todayRevenue: number;
  todayOrders: number;
  totalUsers: number;
  totalRevenue: number;
  pendingProducts: number;
  pendingDevelopers: number;
  pendingPayouts: number;
  recentOrders: RecentOrder[];
  pendingProductList: PendingProduct[];
  pendingDeveloperList: PendingDeveloper[];
  pendingPayoutList: PendingPayout[];
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/stats");
        const json = await res.json();
        if (json.success) {
          setStats(json.data);
        } else {
          setError(json.error || "获取统计数据失败");
        }
      } catch (err) {
        setError("网络错误，请稍后重试");
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">控制台</h1>
          <p className="text-gray-500 mt-1 text-sm">今日数据概览</p>
        </div>
        <div className="text-xs sm:text-sm text-gray-400">
          {new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" })}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin" />
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">加载失败</h3>
          <p className="text-gray-500 mb-6">{error}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            重新加载
          </Button>
        </div>
      )}

      {!loading && !error && stats && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4 mb-6">
            {[
              { label: "今日收入", value: formatPrice(stats.todayRevenue), color: "text-green-600" },
              { label: "今日订单", value: stats.todayOrders, color: "text-gray-900" },
              { label: "总用户", value: stats.totalUsers, color: "text-gray-900" },
              { label: "待审核产品", value: stats.pendingProducts, color: "text-orange-500" },
              { label: "待审核开发者", value: stats.pendingDevelopers, color: "text-orange-500" },
            ].map((stat, i) => (
              <Card key={i} className="border-0 shadow-sm rounded-xl">
                <CardContent className="p-3 sm:p-4 md:p-6">
                  <p className="text-xs sm:text-sm text-gray-500 mb-1">{stat.label}</p>
                  <p className={`text-lg sm:text-xl md:text-2xl font-semibold ${stat.color}`}>{stat.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Recent Orders */}
          <Card className="border-0 shadow-sm rounded-xl mb-6 overflow-x-auto">
            <CardContent className="p-4 sm:p-6 min-w-[600px]">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">最近订单</h2>
                <Link href="/admin/orders" className="text-sm text-orange-500 hover:underline">查看全部 →</Link>
              </div>
              {stats.recentOrders.length === 0 ? (
                <p className="text-gray-500 text-center py-8">暂无订单</p>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs sm:text-sm text-gray-400 border-b">
                      <th className="pb-3 font-medium">订单号</th>
                      <th className="pb-3 font-medium">产品</th>
                      <th className="pb-3 font-medium">金额</th>
                      <th className="pb-3 font-medium">状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-gray-50 last:border-0">
                        <td className="py-3 text-xs sm:text-sm font-mono text-gray-900">{order.orderNo}</td>
                        <td className="py-3 text-xs sm:text-sm text-gray-900">{order.product.name}</td>
                        <td className="py-3 text-xs sm:text-sm font-medium text-gray-900">{formatPrice(order.amount)}</td>
                        <td className="py-3">
                          <Badge className={`border-0 text-xs ${
                            order.status === "PAID"
                              ? "bg-green-50 text-green-600"
                              : order.status === "PENDING"
                              ? "bg-yellow-50 text-yellow-600"
                              : "bg-gray-50 text-gray-600"
                          }`}>
                            {order.status === "PAID" ? "已支付" : order.status === "PENDING" ? "待支付" : order.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          {/* Pending Tasks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                title: "待审核产品",
                count: stats.pendingProducts,
                items: stats.pendingProductList.map(p => p.name),
              },
              {
                title: "待审核开发者",
                count: stats.pendingDevelopers,
                items: stats.pendingDeveloperList.map(d => d.storeName),
              },
              {
                title: "待处理提现",
                count: stats.pendingPayouts,
                items: stats.pendingPayoutList.map(p => `${p.developer.storeName} ${formatPrice(p.amount)}`),
              },
            ].map((section, i) => (
              <Card key={i} className="border-0 shadow-sm rounded-xl">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{section.title}</h3>
                    <Badge className="bg-orange-100 text-orange-600 border-0 text-xs">{section.count}</Badge>
                  </div>
                  <div className="space-y-2">
                    {section.items.length > 0 ? (
                      section.items.map((item, j) => (
                        <div key={j} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                          <span className="text-xs sm:text-sm text-gray-700">{item}</span>
                          <Button size="sm" variant="ghost" className="text-orange-500 hover:text-orange-600 h-7 sm:h-8 text-xs">审核</Button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs sm:text-sm text-gray-400 py-2">暂无待处理项</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  );
}
