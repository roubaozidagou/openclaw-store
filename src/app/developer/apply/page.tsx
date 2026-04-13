"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { AuthGuard } from "@/components/AuthGuard";

type DeveloperStatus = "NONE" | "PENDING" | "APPROVED" | "REJECTED";

export default function DeveloperApplyPage() {
  return (
    <AuthGuard>
      <DeveloperApplyContent />
    </AuthGuard>
  );
}

function DeveloperApplyContent() {
  const router = useRouter();
  const [step, setStep] = useState(0); // 0=loading, 1=form, 2=confirm, 3=success, 4=pending, 5=approved
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingStatus, setExistingStatus] = useState<DeveloperStatus>("NONE");
  const [rejectReason, setRejectReason] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    storeName: "",
    storeDescription: "",
    contactEmail: "",
    agreeTerms: false,
  });

  // 检查当前开发者状态
  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch("/api/developer");
        const json = await res.json();

        if (json.success && json.data) {
          const { status } = json.data;
          setExistingStatus(status);

          if (status === "APPROVED") {
            // 已批准，重定向到开发者中心
            router.replace("/developer");
            return;
          }

          if (status === "PENDING") {
            // 审核中
            setStep(4);
            return;
          }

          if (status === "REJECTED") {
            // 已拒绝，显示拒绝原因并允许重新申请
            setRejectReason(json.data.rejectReason || "未提供具体原因");
            // 填充之前的信息
            setFormData((prev) => ({
              ...prev,
              storeName: json.data.storeName || "",
              storeDescription: json.data.description || "",
            }));
            setStep(1);
            return;
          }
        }

        // 不是开发者（NONE 状态），显示申请表单
        setStep(1);
      } catch {
        // 网络错误也允许申请
        setStep(1);
      }
    }
    checkStatus();
  }, [router]);

  const handleSubmit = async () => {
    if (!formData.storeName || !formData.contactEmail || !formData.agreeTerms) {
      setError("请填写所有必填项");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/developer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: formData.storeName,
          description: formData.storeDescription,
          contactEmail: formData.contactEmail,
        }),
      });

      const json = await res.json();

      if (json.success) {
        setStep(3);
      } else {
        setError(json.error || "申请失败");
      }
    } catch {
      setError("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  // Loading 状态
  if (step === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">检查申请状态...</p>
        </div>
      </div>
    );
  }

  // 审核中状态
  if (step === 4) {
    return (
      <div className="min-h-screen bg-white">
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/5">
          <div className="max-w-4xl mx-auto px-6">
            <div className="flex items-center justify-between h-14">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">OC</span>
                </div>
                <span className="font-semibold text-lg tracking-tight">OpenClaw Store</span>
              </Link>
            </div>
          </div>
        </nav>
        <div className="min-h-screen flex items-center justify-center pt-14">
          <div className="max-w-md text-center px-6">
            <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">审核中</h2>
            <p className="text-gray-500 mb-8">
              你的开发者申请正在审核中，请耐心等待 1-3 个工作日。审核结果将通过邮件通知你。
            </p>
            <Link href="/">
              <Button className="bg-black text-white hover:bg-gray-800 rounded-full px-8">
                返回首页
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center justify-between h-14">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">OC</span>
              </div>
              <span className="font-semibold text-lg tracking-tight">OpenClaw Store</span>
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">登录</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-12 px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 text-orange-600 text-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            开发者招募
          </div>
          <h1 className="text-5xl font-semibold text-gray-900 mb-4">
            成为开发者
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto">
            立即加入，开始销售你的 AI 团队系统包，建立被动收入
          </p>
        </div>
      </section>

      {/* 被拒绝提示 */}
      {existingStatus === "REJECTED" && step === 1 && (
        <div className="max-w-2xl mx-auto px-6">
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-red-700 mb-1">上一次申请被拒绝</h3>
                <p className="text-sm text-red-600">
                  拒绝原因：{rejectReason}
                </p>
                <p className="text-sm text-red-500 mt-2">
                  你可以修改信息后重新提交申请。
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && step === 2 && (
        <div className="max-w-2xl mx-auto px-6">
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-6">
            {error}
          </div>
        </div>
      )}

      {/* Content */}
      <section className="px-6 pb-24">
        <div className="max-w-2xl mx-auto">
          {step === 1 && (
            <Card className="border-0 shadow-lg rounded-3xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold">1</span>
                  <h2 className="text-xl font-semibold text-gray-900">店铺信息</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="storeName" className="text-base font-medium text-gray-700">
                      店铺名称 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="storeName"
                      placeholder="例如：AI内容工坊"
                      value={formData.storeName}
                      onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                      className="mt-2 h-12 rounded-xl text-base"
                      maxLength={50}
                    />
                    <p className="text-xs text-gray-400 mt-1">{formData.storeName.length}/50 - 这将显示在你的系统包页面和店铺主页</p>
                  </div>

                  <div>
                    <Label htmlFor="storeDescription" className="text-base font-medium text-gray-700">
                      店铺描述
                    </Label>
                    <Textarea
                      id="storeDescription"
                      placeholder="介绍一下你的店铺和专长..."
                      rows={4}
                      value={formData.storeDescription}
                      onChange={(e) => setFormData({ ...formData, storeDescription: e.target.value })}
                      className="mt-2 rounded-xl text-base resize-none"
                      maxLength={500}
                    />
                    <p className="text-xs text-gray-400 mt-1">{formData.storeDescription.length}/500</p>
                  </div>

                  <Button
                    onClick={() => setStep(2)}
                    className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl"
                  >
                    下一步
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 2 && (
            <Card className="border-0 shadow-lg rounded-3xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-orange-500 to-red-500" />
              <CardContent className="p-8">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center font-semibold">2</span>
                  <h2 className="text-xl font-semibold text-gray-900">联系方式</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <Label htmlFor="contactEmail" className="text-base font-medium text-gray-700">
                      联系邮箱 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.contactEmail}
                      onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                      className="mt-2 h-12 rounded-xl text-base"
                    />
                    <p className="text-sm text-gray-400 mt-2">用于接收审核通知和收入通知</p>
                  </div>

                  <div className="bg-gray-50 rounded-2xl p-6">
                    <h3 className="font-semibold text-gray-900 mb-4">成为开发者意味着</h3>
                    <ul className="space-y-3 text-sm text-gray-600">
                      <li className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs">✓</span>
                        可以上传和销售 AI 系统包
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs">✓</span>
                        每笔订单获得 95% 的销售收入
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs">✓</span>
                        享受免费的系统包更新和维护
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs">!</span>
                        需要遵守平台的内容规范
                      </li>
                    </ul>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.agreeTerms}
                      onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                      className="w-5 h-5 rounded border-gray-300 text-orange-500 mt-0.5"
                    />
                    <span className="text-sm text-gray-600">
                      我已阅读并同意{" "}
                      <a href="/terms" className="text-orange-500 hover:underline">开发者协议</a>
                      {" "}和{" "}
                      <a href="/privacy" className="text-orange-500 hover:underline">平台规范</a>
                    </span>
                  </label>

                  <div className="flex gap-4">
                    <Button
                      variant="outline"
                      onClick={() => setStep(1)}
                      className="flex-1 h-12 rounded-xl"
                    >
                      上一步
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      className="flex-1 h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl"
                      disabled={loading}
                    >
                      {loading ? "提交中..." : "提交申请"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <Card className="border-0 shadow-lg rounded-3xl overflow-hidden">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-3">申请已提交！</h2>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                  我们将在 1-3 个工作日内审核你的申请。审核结果将通过邮件通知你。
                </p>
                <div className="bg-gray-50 rounded-2xl p-6 mb-8 max-w-sm mx-auto">
                  <p className="text-sm text-gray-500 mb-2">店铺名称</p>
                  <p className="font-semibold text-gray-900">{formData.storeName}</p>
                </div>
                <Link href="/">
                  <Button className="bg-black text-white hover:bg-gray-800 rounded-full px-8">
                    返回首页
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-6">
        <div className="max-w-4xl mx-auto text-center text-sm">
          <p>&copy; 2026 OpenClaw Store. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
