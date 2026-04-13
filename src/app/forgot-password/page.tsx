"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "提交失败，请重试");
      } else {
        setSubmitted(true);
      }
    } catch (err) {
      setError("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 pt-14">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">OC</span>
            </div>
            <span className="font-semibold text-xl text-gray-900">OpenClaw Store</span>
          </Link>
        </div>

        <Card className="border-0 shadow-lg rounded-3xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl">忘记密码</CardTitle>
            <p className="text-gray-500 text-sm mt-2">输入注册邮箱，我们将协助您重置密码</p>
          </CardHeader>
          <CardContent className="p-8">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div>
                  <Label htmlFor="email">注册邮箱</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 h-12 rounded-xl"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl"
                  disabled={loading}
                >
                  {loading ? "提交中..." : "提交"}
                </Button>
              </form>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">重置链接已发送</h3>
                <p className="text-sm text-gray-500">
                  我们已向 {email} 发送了密码重置链接，链接将在 1 小时后失效。
                </p>
                <div className="bg-gray-50 rounded-xl p-4 mt-4">
                  <p className="text-sm text-gray-600">没有收到邮件？</p>
                  <p className="text-xs text-gray-400 mt-1">请检查垃圾箱，或稍后重试</p>
                </div>
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setError("");
                  }}
                  className="w-full h-12 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl"
                >
                  重新发送
                </Button>
              </div>
            )}

            <div className="mt-6 text-center text-sm text-gray-500">
              <Link href="/login" className="text-orange-500 hover:underline font-medium">
                返回登录
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-400 mt-6">
          <Link href="/" className="underline">返回首页</Link>
        </p>
      </div>
    </div>
  );
}
