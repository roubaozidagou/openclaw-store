"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const faqs = [
  {
    category: "购买相关",
    items: [
      {
        q: "如何购买系统包？",
        a: "浏览我们的商店，选择你想要购买的系统包，点击立即购买按钮，按照提示完成支付即可。支付成功后，你可以立即下载系统包文件。",
      },
      {
        q: "支持哪些支付方式？",
        a: "我们支持微信支付和支付宝。未来将陆续支持更多支付方式。",
      },
      {
        q: "购买后可以退款吗？",
        a: "由于系统包属于数字商品，在下载前可以申请退款。已下载或使用过的系统包不支持退款。如有问题，请联系客服。",
      },
      {
        q: "一个账户可以购买多次吗？",
        a: "可以。每个系统包购买后绑定你的账户，你可以在多个设备上使用同一个账户登录 OpenClaw 导入系统包。",
      },
    ],
  },
  {
    category: "使用相关",
    items: [
      {
        q: "系统包如何使用？",
        a: "购买后下载 .openclawsync 文件，在 OpenClaw 中导入该文件即可。系统包包含完整的 Agent 配置、Skill 和规则，无需手动配置。",
      },
      {
        q: "需要什么版本的 OpenClaw？",
        a: "请确保你的 OpenClaw 版本在 1.0.0 或更高版本。旧版本可能不支持系统包导入功能。",
      },
      {
        q: "系统包会更新吗？",
        a: "是的，所有系统包都会持续更新。你可以在用户中心查看最新版本，并免费下载更新。",
      },
      {
        q: "可以在多个 OpenClaw 实例中使用吗？",
        a: "每个购买许可限一个 OpenClaw 实例使用。如需在多个实例中使用，请购买多个许可或联系团购。",
      },
    ],
  },
  {
    category: "开发者相关",
    items: [
      {
        q: "如何成为开发者？",
        a: "注册账户后，点击导航栏的开发者中心，申请成为开发者。申请通过后，你就可以上传和销售自己的系统包。",
      },
      {
        q: "平台收取多少费用？",
        a: "平台收取每笔订单销售额的 5% 作为服务费，用于支付通道费、服务器维护等。剩余 95% 归开发者所有。",
      },
      {
        q: "如何提现收入？",
        a: "在开发者中心的提现申请页面，申请将余额提现到你的银行账户。每月 1 日处理提现申请，提现金额最低 100 元。",
      },
      {
        q: "系统包需要审核吗？",
        a: "是的，所有新上传的系统包都需要经过平台审核，确保内容质量和合规性。审核通常在 1-3 个工作日内完成。",
      },
    ],
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-gray-50 pt-14 md:pt-14">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 text-center">
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">帮助中心</h1>
          <p className="text-gray-500 text-sm sm:text-base">常见问题解答</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {faqs.map((category, categoryIndex) => (
          <div key={categoryIndex} className="mb-10">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">{category.category}</h2>
            <div className="space-y-3">
              {category.items.map((item, itemIndex) => {
                const globalIndex = categoryIndex * 10 + itemIndex;
                return (
                  <Card key={itemIndex} className="border-0 shadow-sm rounded-xl overflow-hidden">
                    <button
                      className="w-full text-left"
                      onClick={() => setOpenIndex(openIndex === globalIndex ? null : globalIndex)}
                    >
                      <div className="flex items-center justify-between p-4 sm:p-5">
                        <span className="font-medium text-gray-900 text-sm sm:text-base pr-4">{item.q}</span>
                        <svg
                          className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform ${
                            openIndex === globalIndex ? "rotate-180" : ""
                          }`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>
                    {openIndex === globalIndex && (
                      <div className="px-4 sm:px-5 pb-4 sm:pb-5">
                        <p className="text-gray-600 text-sm sm:text-base leading-relaxed">{item.a}</p>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mt-12 p-6 sm:p-8 bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">还有其他问题？</h3>
          <p className="text-gray-600 mb-4 text-sm sm:text-base">我们的客服团队随时为你提供帮助</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button className="bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-full">
              联系客服
            </Button>
            <Link href="/">
              <Button variant="outline" className="rounded-full">
                返回首页
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm text-gray-500">
            &copy; 2026 OpenClaw Store. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
