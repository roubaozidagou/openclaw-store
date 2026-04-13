"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    nickname: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("两次密码输入不一致");
      return;
    }

    if (formData.password.length < 6) {
      setError("密码长度不能少于6位");
      return;
    }

    // 密码强度校验：必须同时包含字母和数字
    const hasLetter = /[a-zA-Z]/.test(formData.password);
    const hasDigit = /\d/.test(formData.password);
    if (!hasLetter || !hasDigit) {
      setError("密码必须同时包含字母和数字");
      return;
    }

    setLoading(true);

    try {
      // 调用注册 API 创建用户
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          nickname: formData.nickname || undefined,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || "注册失败");
        return;
      }

      // 注册成功后自动登录
      await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        redirect: false,
      });
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "注册失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 pt-14 py-12">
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
            <CardTitle className="text-2xl">注册</CardTitle>
            <p className="text-gray-500 text-sm mt-2">创建你的账户</p>
          </CardHeader>
          <CardContent className="p-8">
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">邮箱 *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 h-12 rounded-xl"
                  maxLength={255}
                  required
                />
              </div>

              <div>
                <Label htmlFor="nickname">昵称</Label>
                <Input
                  id="nickname"
                  type="text"
                  placeholder="你的昵称（可选）"
                  value={formData.nickname}
                  onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                  className="mt-1 h-12 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="password">密码 *</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="至少 6 位，需包含字母和数字"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="mt-1 h-12 rounded-xl"
                  minLength={6}
                  required
                />
              </div>

              <div>
                <Label htmlFor="confirmPassword">确认密码 *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="再次输入密码"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="mt-1 h-12 rounded-xl"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90"
                disabled={loading}
              >
                {loading ? "注册中..." : "创建账户"}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-500">
              已有账户？{" "}
              <Link href="/login" className="text-orange-500 hover:underline font-medium">
                立即登录
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-400 mt-6">
          注册即表示同意我们的{" "}
          <Link href="/terms" className="underline">服务条款</Link>
          {" "}和{" "}
          <Link href="/privacy" className="underline">隐私政策</Link>
        </p>
      </div>
    </div>
  );
}
