"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/products";

const mockProducts = [
  { id: "1", name: "短视频制作全家桶", developer: "AI内容工坊", price: 29900, status: "PUBLISHED", submittedAt: "2026-04-08" },
  { id: "2", name: "代码助手 Agent", developer: "极客工作室", price: 9900, status: "PUBLISHED", submittedAt: "2026-04-07" },
  { id: "3", name: "设计助手 Agent", developer: "创意工坊", price: 9900, status: "PENDING", submittedAt: "2026-04-09" },
  { id: "4", name: "运营助手 Agent", developer: "增长实验室", price: 9900, status: "PENDING", submittedAt: "2026-04-09" },
];

export default function AdminProductsPage() {
  const [filter, setFilter] = useState<"all" | "PENDING" | "PUBLISHED">("all");

  const filteredProducts = filter === "all"
    ? mockProducts
    : mockProducts.filter(p => p.status === filter);

  const handleApprove = (productId: string) => alert(`已批准产品 ${productId}`);
  const handleReject = (productId: string) => alert(`已拒绝产品 ${productId}`);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">产品审核</h1>
          <p className="text-gray-500 mt-1 text-sm">审核开发者提交的系统包</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { key: "all", label: "全部", count: mockProducts.length },
          { key: "PENDING", label: "待审核", count: mockProducts.filter(p => p.status === "PENDING").length },
          { key: "PUBLISHED", label: "已发布", count: mockProducts.filter(p => p.status === "PUBLISHED").length },
        ].map((tab) => (
          <button key={tab.key} onClick={() => setFilter(tab.key as any)}
            className={`px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors ${
              filter === tab.key ? "bg-orange-500 text-white" : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
            }`}>
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Products Table */}
      <Card className="border-0 shadow-sm rounded-xl overflow-x-auto">
        <CardContent className="p-0 min-w-[500px]">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs sm:text-sm text-gray-400 border-b">
                <th className="p-4 sm:p-6 font-medium">产品名称</th>
                <th className="p-4 sm:p-6 font-medium">开发者</th>
                <th className="p-4 sm:p-6 font-medium">价格</th>
                <th className="p-4 sm:p-6 font-medium">状态</th>
                <th className="p-4 sm:p-6 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                  <td className="p-4 sm:p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
                        <span className="text-xl">📦</span>
                      </div>
                      <span className="font-medium text-gray-900 text-sm sm:text-base">{product.name}</span>
                    </div>
                  </td>
                  <td className="p-4 sm:p-6 text-gray-600 text-sm">{product.developer}</td>
                  <td className="p-4 sm:p-6 font-medium text-gray-900 text-sm">{formatPrice(product.price)}</td>
                  <td className="p-4 sm:p-6">
                    <Badge className={product.status === "PUBLISHED" ? "bg-green-100 text-green-700 border-0 text-xs" : "bg-orange-100 text-orange-700 border-0 text-xs"}>
                      {product.status === "PUBLISHED" ? "已发布" : "待审核"}
                    </Badge>
                  </td>
                  <td className="p-4 sm:p-6">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <Button size="sm" variant="ghost" className="text-gray-400 text-xs sm:text-sm">查看</Button>
                      {product.status === "PENDING" && (
                        <>
                          <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white h-7 sm:h-8 text-xs" onClick={() => handleApprove(product.id)}>通过</Button>
                          <Button size="sm" variant="outline" className="text-red-500 border-red-200 hover:bg-red-50 h-7 sm:h-8 text-xs" onClick={() => handleReject(product.id)}>拒绝</Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </>
  );
}
