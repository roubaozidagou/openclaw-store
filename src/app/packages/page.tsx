"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/products";

// 分类中文标签映射
const categoryLabels: Record<string, string> = {
  video: "短视频",
  code: "代码开发",
  operation: "运营推广",
  design: "设计创意",
  business: "商业办公",
};

// 产品类型
interface Product {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description?: string;
  price: number;
  originalPrice?: number | null;
  coverImage?: string | null;
  features?: any;
  version?: string;
  status: string;
  salesCount?: number;
  category?: string;
}

const colorMap: Record<string, string> = {
  "from-orange-500 to-red-500": "from-orange-500 to-red-500",
};

function getProductColor(index: number): string {
  const colors = [
    "from-orange-500 to-red-500",
    "from-purple-500 to-pink-500",
    "from-blue-500 to-cyan-500",
    "from-green-500 to-emerald-500",
    "from-indigo-500 to-violet-500",
  ];
  return colors[index % colors.length];
}

export default function PackagesPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 从 API 获取产品数据
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const res = await fetch("/api/products");
        const json = await res.json();
        if (json.success) {
          setProducts(json.data.products || []);
        } else {
          setError(json.error || "获取产品列表失败");
        }
      } catch (err) {
        setError("网络错误，请稍后重试");
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  // 提取所有唯一分类
  const productCategories = Array.from(
    new Set(products.map((p) => (p as any).category).filter(Boolean))
  );

  const categories = [
    { id: "all", label: "全部" },
    ...productCategories.map((cat: string) => ({
      id: cat,
      label: categoryLabels[cat] || cat,
    })),
  ];

  const filteredProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "all" || (product as any).category === activeCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.tagline.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-14 md:pt-14">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">系统包商店</h1>
          <p className="text-gray-500 text-sm sm:text-base">浏览所有 AI 团队系统包，找到适合你的解决方案</p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 sm:mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <Input
              placeholder="搜索系统包..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 rounded-xl bg-white"
            />
          </div>

          {/* Filter Button - Mobile */}
          <Button variant="outline" className="sm:hidden h-12 rounded-xl border-gray-200">
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            筛选
          </Button>
        </div>

        {/* Categories */}
        {categories.length > 1 && (
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2 hide-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat.id
                    ? "bg-gray-900 text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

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

        {/* Results Count */}
        {!loading && !error && (
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              共 {filteredProducts.length} 个系统包
            </p>
          </div>
        )}

        {/* Products Grid */}
        {!loading && !error && filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredProducts.map((product, index) => {
              const color = getProductColor(index);
              const featuresList = Array.isArray(product.features) ? product.features : [];

              return (
                <Link key={product.id} href={`/packages/${product.slug}`}>
                  <Card className="border-0 shadow-sm hover:shadow-md transition-shadow rounded-2xl overflow-hidden h-full">
                    <div className={`h-1.5 bg-gradient-to-r ${color}`} />
                    <CardContent className="p-5 sm:p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 text-base sm:text-lg leading-tight">{product.name}</h3>
                        </div>
                      </div>

                      <p className="text-sm text-gray-500 mb-2">{product.tagline}</p>
                      <p className="text-xs text-gray-400 mb-4">
                        包含 {featuresList.length} 项功能{product.version ? ` · v${product.version}` : ""}
                      </p>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl sm:text-2xl font-semibold text-gray-900">{formatPrice(product.price)}</span>
                          {product.originalPrice && (
                            <span className="text-sm text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                          )}
                        </div>
                        <Button size="sm" variant="ghost" className="text-orange-500 hover:text-orange-600 h-8">
                          查看 →
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : !loading && !error && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">没有找到相关系统包</h3>
            <p className="text-gray-500 mb-6">试试其他关键词或分类</p>
            <Button variant="outline" onClick={() => { setSearchQuery(""); setActiveCategory("all"); }}>
              清除筛选
            </Button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm text-gray-500">
            登录或注册后可以购买系统包
          </p>
          <div className="flex items-center justify-center gap-4 mt-4">
            <Link href="/login">
              <Button variant="ghost" size="sm">登录</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-black text-white hover:bg-gray-800 rounded-full">立即注册</Button>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
