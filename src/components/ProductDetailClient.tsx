"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DeveloperTierBadge } from "@/components/DeveloperTierBadge";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/products";
import { Reviews } from "@/components/Reviews";

interface Feature {
  icon: string;
  title: string;
  desc: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice: number | null;
  coverImage: string | null;
  features: Feature[] | null;
  version: string;
  status: string;
  salesCount: number;
  developer?: {
    id: string;
    storeName: string;
    avatar: string | null;
    tier?: string;
    totalSales?: number;
    avgRating?: number;
    ratingCount?: number;
  };
}

export default function ProductDetailClient() {
  const params = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const slug = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 从 API 获取产品数据
  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        const res = await fetch(`/api/products?slug=${encodeURIComponent(slug)}`);
        const json = await res.json();
        if (json.success) {
          setProduct(json.data);
        } else {
          setError(json.error || "产品不存在");
        }
      } catch (err) {
        setError("网络错误，请稍后重试");
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [slug]);

  // Loading 状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-14 md:pt-14">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  // 产品不存在
  if (!product || error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-14 md:pt-14">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">产品未找到</h2>
          <p className="text-gray-500 mb-6">{error || "该产品可能已下架或不存在"}</p>
          <Link href="/packages">
            <Button className="bg-black text-white hover:bg-gray-800 rounded-full px-8">
              返回商店
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  const featuresList = Array.isArray(product.features) ? product.features : [];

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      quantity: 1,
    });
    router.push("/cart");
  };

  const handleBuyNow = () => {
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      quantity: 1,
    });
    router.push("/checkout");
  };

  // JSON-LD 结构化数据
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.tagline,
    image: product.coverImage || undefined,
    offers: {
      "@type": "Offer",
      price: (product.price / 100).toFixed(2),
      priceCurrency: "CNY",
      availability: product.status === "PUBLISHED"
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: product.developer?.storeName || "OpenClaw Store",
      },
    },
  };

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "OpenClaw Store",
    url: "https://openclaw.store",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />

      <div className="min-h-screen bg-gray-50 pt-14 md:pt-14">
        {/* Breadcrumb */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-gray-900">首页</Link>
            <span>/</span>
            <Link href="/packages" className="hover:text-gray-900">系统包商店</Link>
            <span>/</span>
            <span className="text-gray-900">{product.name}</span>
          </nav>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Product Header Card */}
              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-orange-500 to-red-500" />
                <CardContent className="p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row gap-6">
                    {/* Product Icon */}
                    <div className="w-full sm:w-32 h-32 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <span className="text-5xl">📦</span>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0">
                          {product.status === "PUBLISHED" ? "在售" : "下架"}
                        </Badge>
                        {discount > 0 && (
                          <Badge variant="outline" className="text-orange-600 border-orange-200">
                            省 {discount}%
                          </Badge>
                        )}
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">
                        {product.name}
                      </h1>
                      <p className="text-base sm:text-lg text-gray-500 mb-4">{product.tagline}</p>

                      {/* Developer Info */}
                      {product.developer && (
                        <div className="flex items-center gap-2 mb-2">
                          <p className="text-sm text-gray-400">
                            开发者：{product.developer.storeName}
                          </p>
                          {product.developer.tier && (
                            <DeveloperTierBadge tier={product.developer.tier} />
                          )}
                          {product.developer.totalSales != null && (
                            <span className="text-xs text-gray-400">
                              {product.developer.totalSales} 销量
                            </span>
                          )}
                          {product.developer.avgRating != null && product.developer.avgRating > 0 && (
                            <span className="text-xs text-yellow-500 flex items-center gap-0.5">
                              {"\u2605"} {product.developer.avgRating.toFixed(1)}
                              {product.developer.ratingCount != null && (
                                <span className="text-gray-400">({product.developer.ratingCount})</span>
                              )}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Price */}
                      <div className="flex items-baseline gap-3">
                        <span className="text-3xl sm:text-4xl font-semibold text-orange-500">
                          {formatPrice(product.price)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-lg sm:text-xl text-gray-400 line-through">
                            {formatPrice(product.originalPrice)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-400 mt-1">永久授权 · 一次购买 · 终身使用</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Description Card */}
              {product.description && (
                <Card className="border-0 shadow-sm rounded-2xl">
                  <CardContent className="p-6 sm:p-8">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4">产品介绍</h2>
                    <div className="prose prose-gray max-w-none text-sm sm:text-base text-gray-600 leading-relaxed whitespace-pre-line">
                      {product.description}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Features Card */}
              {featuresList.length > 0 && (
                <Card className="border-0 shadow-sm rounded-2xl">
                  <CardContent className="p-6 sm:p-8">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6">功能列表</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {featuresList.map((feature) => (
                        <div key={feature.title} className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                          <span className="text-2xl flex-shrink-0">{feature.icon}</span>
                          <div>
                            <p className="font-medium text-gray-900">{feature.title}</p>
                            <p className="text-sm text-gray-500 mt-0.5">{feature.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar - Purchase Card */}
            <div className="lg:col-span-1">
              <Card className="border-0 shadow-lg rounded-2xl sticky top-20 overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-orange-500 to-red-500" />
                <CardContent className="p-6">
                  {/* Price Section */}
                  <div className="mb-6">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-3xl font-semibold text-gray-900">{formatPrice(product.price)}</span>
                      {product.originalPrice && (
                        <span className="text-lg text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                      )}
                    </div>
                    {discount > 0 && (
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className="bg-orange-100 text-orange-600 border-0 text-xs">
                          限时优惠 {discount}% OFF
                        </Badge>
                      </div>
                    )}
                  </div>

                  <Separator className="my-4" />

                  {/* Product Info */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">版本号</span>
                      <span className="text-gray-900 font-medium">v{product.version || "1.0"}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">授权方式</span>
                      <span className="text-gray-900 font-medium">永久授权</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">包含功能</span>
                      <span className="text-gray-900 font-medium">{featuresList.length} 项</span>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Button
                      onClick={handleBuyNow}
                      className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl text-base font-medium"
                    >
                      立即购买
                    </Button>
                    <Button
                      onClick={handleAddToCart}
                      variant="outline"
                      className="w-full h-12 rounded-xl text-base border-gray-200"
                    >
                      加入购物车
                    </Button>
                  </div>

                  <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      安全支付
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      即时交付
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 text-center mt-4">
                    点击购买即表示同意{" "}
                    <Link href="/terms" className="underline">服务条款</Link>
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <Reviews productId={product.id} />
          </div>

          {/* Back Link */}
          <div className="mt-8">
            <Link href="/packages" className="inline-flex items-center gap-2 text-gray-500 hover:text-orange-500 text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              返回系统包商店
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
