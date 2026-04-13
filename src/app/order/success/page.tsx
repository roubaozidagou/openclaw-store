"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/products";

interface OrderInfo {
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

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">加载中...</p>
        </div>
      </div>
    }>
      <OrderSuccessContent />
    </Suspense>
  );
}

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderNo = searchParams.get("orderNo") || "";
  const [countdown, setCountdown] = useState(5);
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  // 从 API 获取订单数据
  useEffect(() => {
    async function fetchOrder() {
      if (!orderNo) {
        setError("缺少订单号");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const res = await fetch(`/api/orders?orderNo=${encodeURIComponent(orderNo)}`);
        const json = await res.json();
        if (json.success) {
          setOrder(json.data);
        } else {
          setError(json.error || "获取订单信息失败");
        }
      } catch (err) {
        setError("网络错误，请稍后重试");
      } finally {
        setLoading(false);
      }
    }
    fetchOrder();
  }, [orderNo]);

  // 倒计时
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 下载功能
  const handleDownload = async () => {
    if (!order) return;
    try {
      setDownloading(true);
      const res = await fetch(`/api/download?orderId=${encodeURIComponent(order.id)}`);
      if (!res.ok) {
        const json = await res.json();
        alert(json.error || "下载失败");
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${order.product.name || order.orderNo}.openclawsync`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("下载失败，请稍后重试");
    } finally {
      setDownloading(false);
    }
  };

  // Loading 状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">加载订单信息...</p>
        </div>
      </div>
    );
  }

  // 错误状态
  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-lg w-full text-center">
          <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">获取订单信息失败</h2>
          <p className="text-gray-500 mb-6">{error || "订单不存在"}</p>
          <Link href="/dashboard">
            <Button className="bg-black text-white hover:bg-gray-800 rounded-full px-8">
              查看我的订单
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center">
        {/* Success Icon */}
        <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-8 animate-bounce">
          <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-3xl font-semibold text-gray-900 mb-3">支付成功！</h1>
        <p className="text-gray-500 mb-8">感谢您的购买，您的系统包已准备就绪</p>

        {/* Order Info */}
        <Card className="border-0 shadow-lg rounded-3xl mb-8 overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-500" />
          <CardContent className="p-8">
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-500">订单号</span>
                <span className="font-mono font-medium text-gray-900">{order.orderNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">购买商品</span>
                <span className="font-medium text-gray-900">{order.product.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">支付金额</span>
                <span className="font-medium text-gray-900">{formatPrice(order.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">支付时间</span>
                <span className="font-medium text-gray-900">
                  {order.paidAt
                    ? new Date(order.paidAt).toLocaleString("zh-CN")
                    : new Date(order.createdAt).toLocaleString("zh-CN")}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Download Section */}
        {order.status === "PAID" && (
          <Card className="border-0 shadow-lg rounded-3xl mb-8 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
            <CardContent className="p-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📦</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">立即下载您的系统包</h3>
              <p className="text-sm text-gray-500 mb-6">
                点击下方按钮下载 .openclawsync 文件，然后导入到您的 OpenClaw
              </p>
              <Button
                className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl text-base font-medium"
                onClick={handleDownload}
                disabled={downloading}
              >
                {downloading ? "下载中..." : "下载 .openclawsync"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex gap-4">
          <Link href="/dashboard" className="flex-1">
            <Button variant="outline" className="w-full h-12 rounded-xl">
              查看订单
            </Button>
          </Link>
          <Link href="/" className="flex-1">
            <Button className="w-full h-12 bg-black text-white hover:bg-gray-800 rounded-xl">
              返回首页 {countdown > 0 && `(${countdown}s)`}
            </Button>
          </Link>
        </div>

        {/* Help */}
        <p className="text-sm text-gray-400 mt-8">
          支付凭证已发送至您的邮箱，如有问题请联系{" "}
          <a href="mailto:support@openclaw.store" className="text-orange-500 hover:underline">
            support@openclaw.store
          </a>
        </p>
      </div>
    </div>
  );
}
