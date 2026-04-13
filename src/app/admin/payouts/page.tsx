"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/products";

interface Payout {
  id: string;
  amount: number;
  status: string;
  bankInfo: string | null;
  appliedAt: string;
  processedAt: string | null;
  developer?: { storeName: string };
}

export default function AdminPayoutsPage() {
  const [filter, setFilter] = useState<"all" | "PENDING" | "COMPLETED">("all");
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);

  // 从 API 获取数据
  useEffect(() => {
    async function fetchPayouts() {
      try {
        const res = await fetch("/api/admin/payouts");
        const json = await res.json();
        if (json.success) {
          setPayouts(json.data?.payouts ?? []);
        }
      } catch {
        // 获取失败时保持空列表
      } finally {
        setLoading(false);
      }
    }
    fetchPayouts();
  }, []);

  const filteredPayouts = filter === "all"
    ? payouts
    : filter === "PENDING"
      ? payouts.filter(p => p.status === "PENDING")
      : payouts.filter(p => p.status === "COMPLETED");

  const handleAction = async (payoutId: string, action: "approve" | "reject" | "complete") => {
    try {
      const res = await fetch("/api/admin/payouts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payoutId, action }),
      });
      const json = await res.json();
      if (json.success) {
        // 刷新列表
        const refreshRes = await fetch("/api/admin/payouts");
        const refreshJson = await refreshRes.json();
        if (refreshJson.success) {
          setPayouts(refreshJson.data?.payouts ?? []);
        }
      } else {
        alert(json.error || "操作失败");
      }
    } catch {
      alert("操作失败，请重试");
    }
  };

  const handleApprove = (id: string) => {
    handleAction(id, "approve");
  };

  const handleReject = (id: string) => {
    handleAction(id, "reject");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge className="bg-orange-100 text-orange-700 border-0">待处理</Badge>;
      case "APPROVED":
        return <Badge className="bg-blue-100 text-blue-700 border-0">已批准</Badge>;
      case "COMPLETED":
        return <Badge className="bg-green-100 text-green-700 border-0">已完成</Badge>;
      case "REJECTED":
        return <Badge className="bg-red-100 text-red-700 border-0">已拒绝</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const pendingTotal = payouts.filter(p => p.status === "PENDING").reduce((sum, p) => sum + p.amount, 0);
  const completedTotal = payouts.filter(p => p.status === "COMPLETED").reduce((sum, p) => sum + p.amount, 0);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">结算管理</h1>
          <p className="text-gray-500 mt-1 text-sm">处理开发者提现申请</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card className="border-0 shadow-sm rounded-2xl">
          <CardContent className="p-6">
            <p className="text-sm text-gray-500 mb-1">待处理总额</p>
            <p className="text-xl sm:text-2xl font-semibold text-orange-500">{formatPrice(pendingTotal)}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-2xl">
          <CardContent className="p-6">
            <p className="text-sm text-gray-500 mb-1">本月已结算</p>
            <p className="text-xl sm:text-2xl font-semibold text-green-500">{formatPrice(completedTotal)}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-2xl">
          <CardContent className="p-6">
            <p className="text-sm text-gray-500 mb-1">总提现笔数</p>
            <p className="text-xl sm:text-2xl font-semibold text-gray-900">{payouts.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-4 mb-6">
        {[
          { key: "all", label: "全部", count: payouts.length },
          { key: "PENDING", label: "待处理", count: payouts.filter(d => d.status === "PENDING").length },
          { key: "COMPLETED", label: "已完成", count: payouts.filter(d => d.status === "COMPLETED").length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === tab.key
                ? "bg-orange-500 text-white"
                : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Payouts List */}
      {loading ? (
        <Card className="border-0 shadow-sm rounded-2xl">
          <CardContent className="p-12 text-center text-gray-500">
            加载中...
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 shadow-sm rounded-2xl overflow-x-auto">
          <CardContent className="p-0 min-w-[700px]">
            <table className="w-full">
              <thead>
                <tr className="text-left text-sm text-gray-400 border-b">
                  <th className="p-6 font-medium">开发者</th>
                  <th className="p-6 font-medium">提现金额</th>
                  <th className="p-6 font-medium">收款账户</th>
                  <th className="p-6 font-medium">状态</th>
                  <th className="p-6 font-medium">申请时间</th>
                  <th className="p-6 font-medium">处理时间</th>
                  <th className="p-6 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayouts.map((payout) => (
                  <tr key={payout.id} className="border-b border-gray-50 last:border-0">
                    <td className="p-6">
                      <span className="font-medium text-gray-900">{payout.developer?.storeName || "未知开发者"}</span>
                    </td>
                    <td className="p-6 text-lg font-semibold text-gray-900">{formatPrice(payout.amount)}</td>
                    <td className="p-6 text-gray-500">{payout.bankInfo || "未设置"}</td>
                    <td className="p-6">{getStatusBadge(payout.status)}</td>
                    <td className="p-6 text-gray-400">{new Date(payout.appliedAt).toLocaleString("zh-CN")}</td>
                    <td className="p-6 text-gray-400">{payout.processedAt ? new Date(payout.processedAt).toLocaleString("zh-CN") : "-"}</td>
                    <td className="p-6">
                      {payout.status === "PENDING" && (
                        <div className="flex items-center gap-2">
                          <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => handleApprove(payout.id)}>
                            批准
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-500 border-red-200 hover:bg-red-50" onClick={() => handleReject(payout.id)}>
                            拒绝
                          </Button>
                        </div>
                      )}
                      {payout.status !== "PENDING" && (
                        <Button size="sm" variant="ghost" className="text-gray-400">
                          详情
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <div className="mt-6 bg-blue-50 rounded-2xl p-6">
        <h3 className="font-medium text-blue-900 mb-3">处理流程</h3>
        <ol className="text-sm text-blue-700 space-y-2 list-decimal list-inside">
          <li>管理员审核开发者提交的提现申请</li>
          <li>批准后，通过银行转账将款项打入开发者账户</li>
          <li>转账完成后，在系统中标记为"已完成"</li>
          <li>开发者将收到邮件通知</li>
        </ol>
      </div>
    </>
  );
}
