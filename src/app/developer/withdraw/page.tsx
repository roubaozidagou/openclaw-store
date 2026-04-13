"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AuthGuard } from "@/components/AuthGuard";
import { formatPrice } from "@/lib/products";

export default function WithdrawPage() {
  return (
    <AuthGuard>
      <WithdrawContent />
    </AuthGuard>
  );
}

function WithdrawContent() {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<"form" | "success">("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [loadingBalance, setLoadingBalance] = useState(true);
  const [bankDisplay, setBankDisplay] = useState<string>("未绑定银行卡");

  // 从 API 获取真实余额和银行信息
  useEffect(() => {
    async function fetchData() {
      try {
        setLoadingBalance(true);
        const res = await fetch("/api/developer");
        const json = await res.json();
        if (json.success) {
          setAvailableBalance(Number(json.data.balance));
        }
      } catch (err) {
        // 静默失败，使用默认余额
      } finally {
        setLoadingBalance(false);
      }

      // 获取最近的提现记录来显示银行信息
      try {
        const payoutsRes = await fetch("/api/payouts?pageSize=1");
        const payoutsJson = await payoutsRes.json();
        if (payoutsJson.success && payoutsJson.data?.payouts?.length > 0) {
          setBankDisplay(payoutsJson.data.payouts[0].bankInfo || "未绑定银行卡");
        }
      } catch {}
    }
    fetchData();
  }, []);

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) < 1) {
      alert("请输入正确的提现金额");
      return;
    }

    const amountFen = Math.floor(parseFloat(amount) * 100);
    if (amountFen > availableBalance) {
      alert("提现金额不能超过可提现余额");
      return;
    }
    if (amountFen < 1000) {
      alert("最低提现金额为 ¥10");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountFen,
        }),
      });

      const json = await res.json();

      if (json.success) {
        setStep("success");
      } else {
        setError(json.error || "提现申请失败");
      }
    } catch (err) {
      setError("网络错误，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  const setQuickAmount = (percent: number) => {
    const value = Math.floor((availableBalance * percent) / 100 / 100) * 100;
    setAmount((value / 100).toFixed(0));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-black/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center justify-between h-14">
            <Link href="/developer" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">OC</span>
              </div>
              <span className="font-semibold text-lg tracking-tight">开发者中心</span>
            </Link>
            <Link href="/developer">
              <Button variant="ghost" size="sm">取消</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-12 px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-semibold text-gray-900 mb-3">
            申请提现
          </h1>
          <p className="text-lg text-gray-500">
            将你的收入转入银行账户
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="px-6 pb-24">
        <div className="max-w-2xl mx-auto">
          {step === "form" ? (
            <Card className="border-0 shadow-lg rounded-3xl overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-500" />
              <CardContent className="p-8">
                {/* Balance */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 mb-8">
                  <p className="text-sm text-gray-500 mb-1">可提现余额</p>
                  {loadingBalance ? (
                    <div className="w-32 h-10 bg-green-100 animate-pulse rounded" />
                  ) : (
                    <p className="text-4xl font-semibold text-green-600">{formatPrice(availableBalance)}</p>
                  )}
                </div>

                {/* Error */}
                {error && (
                  <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-6">
                    {error}
                  </div>
                )}

                {/* Amount Input */}
                <div className="mb-6">
                  <Label htmlFor="amount" className="text-base font-medium text-gray-700">
                    提现金额 (元) <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-2xl text-gray-400">¥</span>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="h-14 rounded-xl text-2xl font-semibold text-center"
                    />
                  </div>
                  <p className="text-sm text-gray-400 mt-2">最低提现金额：¥10</p>
                </div>

                {/* Quick Amount Buttons */}
                <div className="flex gap-2 mb-8">
                  {[25, 50, 75, 100].map((percent) => (
                    <button
                      key={percent}
                      onClick={() => setQuickAmount(percent)}
                      className="flex-1 py-2 px-4 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      {percent}%
                    </button>
                  ))}
                </div>

                {/* Fee Info */}
                <div className="bg-gray-50 rounded-2xl p-6 mb-8">
                  <h3 className="font-medium text-gray-900 mb-4">提现说明</h3>
                  <ul className="space-y-3 text-sm text-gray-600">
                    <li className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-green-600">1</span>
                      </span>
                      提现申请提交后，平台将在 1-3 个工作日内处理
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-green-600">2</span>
                      </span>
                      资金将转入你绑定的银行账户
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-green-600">3</span>
                      </span>
                      每笔提现将收取 ¥1 的手续费
                    </li>
                  </ul>
                </div>

                {/* Bank Info */}
                <div className="bg-gray-50 rounded-2xl p-6 mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-gray-900">收款账户</h3>
                    <button className="text-sm text-orange-500 hover:underline">更换</button>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center">
                      <span className="text-2xl">🏦</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{bankDisplay}</p>
                      <p className="text-sm text-gray-500">账户信息</p>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <Button
                  onClick={handleSubmit}
                  className="w-full h-14 bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:opacity-90 rounded-xl text-base font-medium"
                  disabled={loading || !amount || loadingBalance}
                >
                  {loading ? "提交中..." : `确认提现 ${amount ? formatPrice(parseFloat(amount) * 100) : "¥0"}`}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-0 shadow-lg rounded-3xl overflow-hidden">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-3">提现申请已提交！</h2>
                <p className="text-gray-500 mb-8">
                  我们将在 1-3 个工作日内处理你的提现申请
                </p>
                <div className="bg-gray-50 rounded-2xl p-6 mb-8 max-w-sm mx-auto">
                  <div className="flex justify-between mb-3">
                    <span className="text-gray-500">提现金额</span>
                    <span className="font-semibold text-green-600">{formatPrice(parseFloat(amount) * 100)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">预计到账</span>
                    <span className="font-semibold text-gray-900">{formatPrice(parseFloat(amount) * 100 - 100)}</span>
                  </div>
                </div>
                <Link href="/developer">
                  <Button className="bg-black text-white hover:bg-gray-800 rounded-full px-8">
                    返回开发者中心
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
