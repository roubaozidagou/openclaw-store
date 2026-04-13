"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatPrice } from "@/lib/products";
import { AuthGuard } from "@/components/AuthGuard";

interface Order {
  id: string;
  orderNo: string;
  amount: number;
  status: string;
  paidAt: string | null;
  createdAt: string;
  product: {
    name: string;
    slug: string;
    coverImage: string | null;
  };
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}

function DashboardContent() {
  const { data: session } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"orders" | "downloads" | "settings">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 从 API 获取订单数据
  useEffect(() => {
    async function fetchOrders() {
      try {
        setLoading(true);
        const res = await fetch("/api/orders");
        const json = await res.json();
        if (json.success) {
          setOrders(json.data.orders || []);
        } else {
          setError(json.error || "获取订单失败");
        }
      } catch (err) {
        setError("网络错误，请稍后重试");
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const paidOrders = orders.filter(o => o.status === "PAID");
  const pendingOrders = orders.filter(o => o.status === "PENDING");

  const handleDownload = async (orderId: string) => {
    try {
      const res = await fetch(`/api/download?orderId=${encodeURIComponent(orderId)}`);
      if (!res.ok) {
        const json = await res.json();
        alert(json.error || "下载失败");
        return;
      }
      // 获取文件 blob 并触发下载
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `package-${orderId}.openclawsync`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("下载失败，请稍后重试");
    }
  };

  const handlePay = (orderId: string) => {
    // 跳转到支付页面
    router.push(`/checkout?orderId=${orderId}`);
  };

  const userName = session?.user?.name || "用户";
  const userEmail = session?.user?.email || "";
  const userInitial = userName[0].toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-semibold text-sm">{userInitial}</span>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">用户中心</h1>
                <p className="text-gray-500 text-sm">欢迎回来，{userName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link href="/">
                <Button variant="outline" size="sm" className="hidden sm:inline-flex">返回首页</Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-500 hover:text-red-600"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                退出登录
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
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

        {!loading && !error && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
              <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
                <CardContent className="p-4 sm:p-6 text-center">
                  <p className="text-2xl sm:text-3xl font-semibold text-gray-900">{paidOrders.length}</p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">已购买</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
                <CardContent className="p-4 sm:p-6 text-center">
                  <p className="text-2xl sm:text-3xl font-semibold text-green-600">
                    {formatPrice(paidOrders.reduce((sum, o) => sum + o.amount, 0))}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">累计消费</p>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm rounded-xl sm:rounded-2xl">
                <CardContent className="p-4 sm:p-6 text-center">
                  <p className="text-2xl sm:text-3xl font-semibold text-orange-500">{pendingOrders.length}</p>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">待支付</p>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b border-gray-200">
              {[
                { key: "orders", label: "我的订单", count: orders.length },
                { key: "downloads", label: "下载管理", count: paidOrders.length },
                { key: "settings", label: "账户设置", count: 0 },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`pb-3 px-1 text-sm font-medium transition-colors flex items-center gap-2 ${
                    activeTab === tab.key
                      ? "text-orange-500 border-b-2 border-orange-500"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab.label}
                  {tab.count > 0 && (
                    <Badge variant="secondary" className="text-xs">{tab.count}</Badge>
                  )}
                </button>
              ))}
            </div>

            {/* Orders Tab */}
            {activeTab === "orders" && (
              <Card className="border-0 shadow-sm rounded-2xl">
                <CardContent className="p-4 sm:p-6">
                  {orders.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500 mb-4">还没有订单</p>
                      <Link href="/packages">
                        <Button className="bg-black text-white hover:bg-gray-800 rounded-full">
                          去购物
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3 sm:space-y-4">
                      {orders.map((order) => (
                        <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 rounded-xl gap-3 sm:gap-0">
                          <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                              <span className="text-xl sm:text-2xl">📦</span>
                            </div>
                            <div>
                              <Link href={`/packages/${order.product.slug}`} className="font-medium text-gray-900 hover:text-orange-500 text-sm sm:text-base">
                                {order.product.name}
                              </Link>
                              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                订单号：{order.orderNo}
                                {order.paidAt ? ` · ${new Date(order.paidAt).toLocaleString("zh-CN")}` : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-6 pl-15 sm:pl-0">
                            <div className="text-left sm:text-right">
                              <p className="font-semibold text-gray-900 text-sm sm:text-base">{formatPrice(order.amount)}</p>
                              <Badge
                                variant={order.status === "PAID" ? "default" : "secondary"}
                                className={`mt-1 text-xs ${order.status === "PAID" ? "bg-green-100 text-green-700" : ""}`}
                              >
                                {order.status === "PAID" ? "已支付" : "待支付"}
                              </Badge>
                            </div>
                            {order.status === "PAID" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDownload(order.id)}
                              >
                                下载
                              </Button>
                            )}
                            {order.status === "PENDING" && (
                              <Button
                                size="sm"
                                className="bg-orange-500 hover:bg-orange-600"
                                onClick={() => handlePay(order.id)}
                              >
                                去支付
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Downloads Tab */}
            {activeTab === "downloads" && (
              <Card className="border-0 shadow-sm rounded-2xl">
                <CardContent className="p-4 sm:p-6">
                  {paidOrders.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500 mb-4">暂无可下载的产品</p>
                      <Link href="/packages">
                        <Button className="bg-black text-white hover:bg-gray-800 rounded-full">
                          去购物
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3 sm:space-y-4">
                      {paidOrders.map((order) => (
                        <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 rounded-xl gap-3 sm:gap-0">
                          <div>
                            <p className="font-medium text-gray-900 text-sm sm:text-base">{order.product.name}</p>
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                              更新于 {order.paidAt ? new Date(order.paidAt).toLocaleString("zh-CN") : new Date(order.createdAt).toLocaleString("zh-CN")}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="text-green-600 border-green-200 text-xs">
                              可下载
                            </Badge>
                            <Button
                              size="sm"
                              className="bg-gradient-to-r from-orange-500 to-red-500"
                              onClick={() => handleDownload(order.id)}
                            >
                              下载 .openclawsync
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <Card className="border-0 shadow-sm rounded-2xl">
                <CardHeader>
                  <CardTitle className="text-lg">账户设置</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <p className="text-sm text-gray-500">头像</p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                        <span className="text-white font-semibold text-lg">{userInitial}</span>
                      </div>
                      <Button variant="outline" size="sm">更换头像</Button>
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm text-gray-500">邮箱</p>
                    <p className="font-medium text-gray-900 mt-1">{userEmail || "未设置"}</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm text-gray-500">昵称</p>
                    <p className="font-medium text-gray-900 mt-1">{session?.user?.name || "未设置"}</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm text-gray-500">修改密码</p>
                    <Button variant="outline" size="sm" className="mt-2">
                      修改密码
                    </Button>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm text-gray-500">成为开发者</p>
                    <p className="text-sm text-gray-500 mt-1 mb-2">上传你的系统包，在平台销售赚取收入</p>
                    <Link href="/developer/apply">
                      <Button size="sm" className="bg-gradient-to-r from-orange-500 to-red-500">
                        申请成为开发者
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
