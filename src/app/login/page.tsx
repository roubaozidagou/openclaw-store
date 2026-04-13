"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "登录失败");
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
            <CardTitle className="text-2xl">登录</CardTitle>
            <p className="text-gray-500 text-sm mt-2">欢迎回来</p>
          </CardHeader>
          <CardContent className="p-8">
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">邮箱</Label>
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
              <div>
                <Label htmlFor="password">密码</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 h-12 rounded-xl"
                  required
                />
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="rounded border-gray-300" />
                  <span className="text-gray-600">记住我</span>
                </label>
                <Link href="/forgot-password" className="text-orange-500 hover:underline">
                  忘记密码？
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full h-12 bg-black text-white hover:bg-gray-800 rounded-xl"
                disabled={loading}
              >
                {loading ? "登录中..." : "登录"}
              </Button>
            </form>

            {/* Demo Account - 仅当环境变量配置时显示 */}
            {process.env.NEXT_PUBLIC_DEMO_ACCOUNTS && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-2">演示账号：</p>
              <div className="text-xs text-gray-400 space-y-1">
                {process.env.NEXT_PUBLIC_DEMO_ACCOUNTS.split(";").map((account, index) => {
                  const [label, email, password] = account.split("|");
                  return (
                    <p key={index}>{label}: {email} / {password}</p>
                  );
                })}
              </div>
            </div>
            )}

            <div className="mt-6 text-center text-sm text-gray-500">
              还没有账户？{" "}
              <Link href="/register" className="text-orange-500 hover:underline font-medium">
                立即注册
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-400 mt-6">
          登录即表示同意我们的{" "}
          <Link href="/terms" className="underline">服务条款</Link>
          {" "}和{" "}
          <Link href="/privacy" className="underline">隐私政策</Link>
        </p>
      </div>
    </div>
  );
}
