"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AuthGuard } from "@/components/AuthGuard";
import { DeveloperTierBadge } from "@/components/DeveloperTierBadge";
import { calculateTier } from "@/lib/developer-tier";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/lib/products";

// --- 类型定义 ---
interface DeveloperItem {
  id: string;
  storeName: string;
  description: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectReason?: string | null;
  totalEarnings: number;
  balance: number;
  createdAt: string;
  user: {
    id: string;
    email: string;
    nickname: string | null;
  };
  _count: {
    products: number;
  };
}

interface ProductItem {
  id: string;
  name: string;
  price: number;
  salesCount: number;
  status: string;
}

interface DeveloperDetail {
  id: string;
  storeName: string;
  description: string | null;
  status: string;
  totalEarnings: number;
  balance: number;
  createdAt: string;
  user: {
    id: string;
    email: string;
    nickname: string | null;
  };
  products: ProductItem[];
  _count: {
    products: number;
  };
}

type FilterKey = "all" | "PENDING" | "APPROVED" | "REJECTED";

export default function AdminDevelopersPage() {
  return (
    <AuthGuard>
      <AdminDevelopersContent />
    </AuthGuard>
  );
}

function AdminDevelopersContent() {
  const [developers, setDevelopers] = useState<DeveloperItem[]>([]);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 20;

  // 拒绝对话框状态
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<DeveloperItem | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // 详情对话框状态
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<DeveloperDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // 获取开发者列表
  const fetchDevelopers = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });
      if (filter !== "all") {
        params.set("status", filter);
      }
      const res = await fetch(`/api/admin/developers?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setDevelopers(json.data.developers);
        setTotal(json.data.total);
      }
    } catch {
      // 网络错误静默处理
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    fetchDevelopers();
  }, [fetchDevelopers]);

  // 筛选后数量
  const countByStatus = (status: string) =>
    developers.filter((d) => d.status === status).length;

  const filteredDevelopers =
    filter === "all" ? developers : developers.filter((d) => d.status === filter);

  // 批准操作
  const handleApprove = async (id: string) => {
    try {
      setSubmitting(true);
      const res = await fetch("/api/admin/developers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ developerId: id, action: "approve" }),
      });
      const json = await res.json();
      if (json.success) {
        await fetchDevelopers();
      } else {
        alert(json.error || "操作失败");
      }
    } catch {
      alert("网络错误，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  // 拒绝操作 - 打开对话框
  const handleOpenReject = (developer: DeveloperItem) => {
    setRejectTarget(developer);
    setRejectReason("");
    setRejectDialogOpen(true);
  };

  // 拒绝操作 - 确认提交
  const handleConfirmReject = async () => {
    if (!rejectTarget || !rejectReason.trim()) return;
    try {
      setSubmitting(true);
      const res = await fetch("/api/admin/developers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          developerId: rejectTarget.id,
          action: "reject",
          rejectReason: rejectReason.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setRejectDialogOpen(false);
        setRejectTarget(null);
        setRejectReason("");
        await fetchDevelopers();
      } else {
        alert(json.error || "操作失败");
      }
    } catch {
      alert("网络错误，请稍后重试");
    } finally {
      setSubmitting(false);
    }
  };

  // 查看详情
  const handleViewDetail = async (developer: DeveloperItem) => {
    setDetailLoading(true);
    setDetailDialogOpen(true);
    try {
      const res = await fetch(
        `/api/admin/developers?pageSize=100`
      );
      const json = await res.json();
      if (json.success) {
        const found = json.data.developers.find(
          (d: DeveloperItem) => d.id === developer.id
        );
        setDetailTarget(found || null);
      }
    } catch {
      // 静默处理
    } finally {
      setDetailLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <Badge className="bg-green-100 text-green-700 border-0">已批准</Badge>;
      case "PENDING":
        return <Badge className="bg-orange-100 text-orange-700 border-0">待审核</Badge>;
      case "REJECTED":
        return <Badge className="bg-red-100 text-red-700 border-0">已拒绝</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">开发者审核</h1>
          <p className="text-gray-500 mt-1 text-sm">审批开发者入驻申请</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-4 mb-6">
        {([
          { key: "all" as FilterKey, label: "全部", count: total },
          { key: "PENDING" as FilterKey, label: "待审核", count: countByStatus("PENDING") },
          { key: "APPROVED" as FilterKey, label: "已批准", count: countByStatus("APPROVED") },
          { key: "REJECTED" as FilterKey, label: "已拒绝", count: countByStatus("REJECTED") },
        ]).map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setFilter(tab.key); setPage(1); }}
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

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin" />
        </div>
      )}

      {/* Empty */}
      {!loading && filteredDevelopers.length === 0 && (
        <Card className="border-0 shadow-sm rounded-2xl">
          <CardContent className="p-12 text-center text-gray-500">
            暂无开发者数据
          </CardContent>
        </Card>
      )}

      {/* Developers List */}
      {!loading && (
        <div className="space-y-4">
          {filteredDevelopers.map((developer) => (
            <Card key={developer.id} className="border-0 shadow-sm rounded-2xl">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                      <span className="text-2xl">🏪</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-gray-900">{developer.storeName}</h3>
                        {getStatusBadge(developer.status)}
                      </div>
                      <p className="text-sm text-gray-500 mb-1">
                        {developer.description || "暂无描述"}
                      </p>
                      <p className="text-sm text-gray-400 mb-3">
                        邮箱：{developer.user.email}
                      </p>
                      <div className="flex items-center gap-6 text-sm">
                        <span className="text-gray-400">
                          <strong className="text-gray-600">{developer._count.products}</strong> 个产品
                        </span>
                        <span className="text-gray-400">
                          累计收入 <strong className="text-green-600">{formatPrice(Number(developer.totalEarnings))}</strong>
                        </span>
                        <span className="text-gray-400">
                          申请时间 {new Date(developer.createdAt).toLocaleDateString("zh-CN")}
                        </span>
                      </div>
                      {/* 已拒绝状态显示拒绝原因 */}
                      {developer.status === "REJECTED" && developer.rejectReason && (
                        <div className="mt-3 p-3 bg-red-50 rounded-lg text-sm text-red-600">
                          拒绝原因：{developer.rejectReason}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {developer.status === "PENDING" && (
                      <>
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600 text-white"
                          disabled={submitting}
                          onClick={() => handleApprove(developer.id)}
                        >
                          批准
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-500 border-red-200 hover:bg-red-50"
                          disabled={submitting}
                          onClick={() => handleOpenReject(developer)}
                        >
                          拒绝
                        </Button>
                      </>
                    )}
                    {developer.status === "APPROVED" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-orange-500 hover:text-orange-600"
                        onClick={() => handleViewDetail(developer)}
                      >
                        查看详情 →
                      </Button>
                    )}
                    {developer.status === "REJECTED" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-gray-500 hover:text-gray-600"
                        onClick={() => handleViewDetail(developer)}
                      >
                        查看详情 →
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            上一页
          </Button>
          <span className="text-sm text-gray-500">
            第 {page} / {totalPages} 页
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            下一页
          </Button>
        </div>
      )}

      {/* 拒绝对话框 */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>拒绝开发者申请</DialogTitle>
            <DialogDescription>
              请填写拒绝原因，该原因将通知给开发者。
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <p className="text-sm text-gray-600 mb-2">
              开发者：<strong>{rejectTarget?.storeName}</strong>
            </p>
            <Textarea
              placeholder="请输入拒绝原因（必填）"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="rounded-xl resize-none"
              rows={4}
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              取消
            </DialogClose>
            <Button
              className="bg-red-500 hover:bg-red-600 text-white"
              disabled={!rejectReason.trim() || submitting}
              onClick={handleConfirmReject}
            >
              {submitting ? "提交中..." : "确认拒绝"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情对话框 */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>开发者详情</DialogTitle>
            <DialogDescription>
              查看开发者的详细信息和数据统计
            </DialogDescription>
          </DialogHeader>

          {detailLoading && (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin" />
            </div>
          )}

          {!detailLoading && detailTarget && (
            <div className="space-y-4 py-2">
              {/* 基本信息 */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                  <span className="text-2xl">🏪</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{detailTarget.storeName}</h3>
                    {getStatusBadge(detailTarget.status)}
                  </div>
                  <p className="text-sm text-gray-500">{detailTarget.user.email}</p>
                </div>
              </div>

              {detailTarget.description && (
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                  {detailTarget.description}
                </p>
              )}

              {/* 等级和统计 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">等级</p>
                  <DeveloperTierBadge
                    tier={calculateTier(
                      detailTarget.products.reduce((sum, p) => sum + (p.salesCount || 0), 0),
                      0
                    )}
                  />
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">总销量</p>
                  <p className="font-semibold text-gray-900">
                    {detailTarget.products.reduce((sum, p) => sum + (p.salesCount || 0), 0)}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-500 mb-1">累计收入</p>
                  <p className="font-semibold text-green-600">
                    {formatPrice(Number(detailTarget.totalEarnings))}
                  </p>
                </div>
              </div>

              {/* 产品列表 */}
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  产品列表 ({detailTarget.products.length})
                </h4>
                {detailTarget.products.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">暂无产品</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {detailTarget.products.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-400">
                            {product.salesCount || 0} 销量 · {formatPrice(product.price)}
                          </p>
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
                          {product.status === "PUBLISHED"
                            ? "已发布"
                            : product.status === "DRAFT"
                            ? "草稿"
                            : product.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 申请时间 */}
              <p className="text-xs text-gray-400 text-right">
                申请时间：{new Date(detailTarget.createdAt).toLocaleString("zh-CN")}
              </p>
            </div>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              关闭
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
