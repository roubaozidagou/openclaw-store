"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/products";

interface OrderItem {
  id: string;
  orderNo: string;
  amount: number;
  platformFee: number;
  developerShare: number;
  status: string;
  createdAt: string;
  user?: {
    email: string;
    nickname?: string;
  };
  product: {
    name: string;
  };
  developer?: {
    storeName: string;
  };
}

export default function AdminOrdersPage() {
  const [filter, setFilter] = useState<"all" | "PAID" | "REFUNDED">("all");
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refunding, setRefunding] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter !== "all") params.set("status", filter);
      if (search) params.set("search", search);
      params.set("pageSize", "100");

      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setOrders(json.data.orders);
      }
    } catch {
      // 静默处理
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleRefund = async (orderId: string, orderNo: string) => {
    const confirmed = window.confirm(`确认要退款订单 ${orderNo} 吗？此操作不可撤销，将扣回开发者相关分成。`);
    if (!confirmed) return;

    setRefunding(orderId);
    try {
      const res = await fetch("/api/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const json = await res.json();
      if (json.success) {
        alert("退款成功");
        fetchOrders();
      } else {
        alert(json.error || "退款失败");
      }
    } catch {
      alert("退款请求失败，请稍后重试");
    } finally {
      setRefunding(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAID":
        return <Badge className="bg-green-100 text-green-700 border-0">已完成</Badge>;
      case "REFUNDED":
        return <Badge className="bg-red-100 text-red-700 border-0">已退款</Badge>;
      case "PENDING":
        return <Badge className="bg-orange-100 text-orange-700 border-0">待支付</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const paidOrders = orders.filter((o) => o.status === "PAID");
  const refundedOrders = orders.filter((o) => o.status === "REFUNDED");
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.amount, 0);
  const totalPlatformFee = paidOrders.reduce((sum, o) => sum + o.platformFee, 0);
  const totalRefunded = refundedOrders.reduce((sum, o) => sum + o.amount, 0);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">订单管理</h1>
          <p className="text-gray-500 mt-1 text-sm">查看和管理所有订单</p>
        </div>
        <div className="text-sm text-gray-400">
          共 {orders.length} 笔订单
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-4 mb-6">
        <Input
          placeholder="搜索订单号、用户、产品..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs rounded-xl"
        />
        <div className="flex gap-2">
          {[
            { key: "all", label: "全部" },
            { key: "PAID", label: "已完成" },
            { key: "REFUNDED", label: "已退款" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as typeof filter)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === tab.key
                  ? "bg-orange-500 text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <Card className="border-0 shadow-sm rounded-2xl overflow-x-auto">
        <CardContent className="p-0 min-w-[700px]">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin mx-auto mb-4" />
              加载中...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-gray-500">暂无订单数据</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b">
                  <th className="p-6 font-medium">订单号</th>
                  <th className="p-6 font-medium">产品</th>
                  <th className="p-6 font-medium">用户</th>
                  <th className="p-6 font-medium">订单金额</th>
                  <th className="p-6 font-medium">平台抽成</th>
                  <th className="p-6 font-medium">状态</th>
                  <th className="p-6 font-medium">时间</th>
                  <th className="p-6 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                    <td className="p-6 text-sm font-mono text-gray-900">{order.orderNo}</td>
                    <td className="p-6 text-sm text-gray-900">{order.product?.name || "未知"}</td>
                    <td className="p-6 text-sm text-gray-500">{order.user?.email || order.user?.nickname || "-"}</td>
                    <td className="p-6 text-sm font-medium text-gray-900">{formatPrice(order.amount)}</td>
                    <td className="p-6 text-sm text-red-500">{formatPrice(order.platformFee)}</td>
                    <td className="p-6">{getStatusBadge(order.status)}</td>
                    <td className="p-6 text-sm text-gray-400">
                      {new Date(order.createdAt).toLocaleString("zh-CN")}
                    </td>
                    <td className="p-6">
                      {order.status === "PAID" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600 text-xs"
                          disabled={refunding === order.id}
                          onClick={() => handleRefund(order.id, order.orderNo)}
                        >
                          {refunding === order.id ? "处理中..." : "退款"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xl sm:text-2xl font-semibold text-gray-900">{formatPrice(totalRevenue)}</p>
            <p className="text-sm text-gray-500">总收入</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xl sm:text-2xl font-semibold text-green-600">{formatPrice(totalPlatformFee)}</p>
            <p className="text-sm text-gray-500">平台抽成</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xl sm:text-2xl font-semibold text-red-500">{formatPrice(totalRefunded)}</p>
            <p className="text-sm text-gray-500">退款总额</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardContent className="p-4 text-center">
            <p className="text-xl sm:text-2xl font-semibold text-gray-900">{orders.length}</p>
            <p className="text-sm text-gray-500">总订单数</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
