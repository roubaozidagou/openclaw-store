"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setError("无效的重置链接");
    } else {
      setTokenValid(true);
    }
  }, [token]);

  const getPasswordStrength = (password: string): { score: number; text: string; color: string } => {
    if (!password) return { score: 0, text: "", color: "" };

    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    if (score <= 2) return { score, text: "弱", color: "text-red-500" };
    if (score <= 4) return { score, text: "中", color: "text-yellow-500" };
    return { score, text: "强", color: "text-green-500" };
  };

  const strength = getPasswordStrength(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!token) {
      setError("无效的重置链接");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("两次输入的密码不一致");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "重置失败，请重试");
      } else {
        setSuccess(true);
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
            <CardTitle className="text-2xl">重置密码</CardTitle>
            <p className="text-gray-500 text-sm mt-2">请设置您的新密码</p>
          </CardHeader>
          <CardContent className="p-8">
            {success ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">密码已重置</h3>
                <p className="text-sm text-gray-500">
                  您的密码已成功重置，现在可以使用新密码登录。
                </p>
                <Link href="/login">
                  <Button className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl">
                    前往登录
                  </Button>
                </Link>
              </div>
            ) : tokenValid === false ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900">重置链接无效</h3>
                <p className="text-sm text-gray-500">
                  该重置链接无效或已过期，请重新申请密码重置。
                </p>
                <Link href="/forgot-password">
                  <Button className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl">
                    重新申请
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div>
                  <Label htmlFor="newPassword">新密码</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="至少6位，包含字母和数字"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1 h-12 rounded-xl"
                    required
                  />
                  {newPassword && (
                    <div className="mt-2 flex items-center gap-2 text-sm">
                      <span className="text-gray-500">密码强度：</span>
                      <span className={strength.color + " font-medium"}>{strength.text}</span>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="confirmPassword">确认密码</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="再次输入新密码"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="mt-1 h-12 rounded-xl"
                    required
                  />
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="mt-1 text-xs text-red-500">两次输入的密码不一致</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-xl"
                  disabled={loading || !token || newPassword !== confirmPassword}
                >
                  {loading ? "重置中..." : "重置密码"}
                </Button>
              </form>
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

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <p className="text-gray-500">加载中...</p>
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
