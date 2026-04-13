import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a1a" },
  ],
};

export const metadata: Metadata = {
  title: "OpenClaw Store - 预配置 AI 团队系统包",
  description: "购买预配置的 OpenClaw agent 系统包，一键导入即可拥有完整的 AI 工作团队。包含脚本策划、拍摄指导、剪辑思路、运营助手等多种专业 Agent。",
  keywords: ["OpenClaw", "AI团队", "系统包", "短视频", "AI助手"],
  authors: [{ name: "OpenClaw Store" }],
  openGraph: {
    title: "OpenClaw Store - 预配置 AI 团队系统包",
    description: "购买预配置的 OpenClaw agent 系统包，一键导入即可拥有完整的 AI 工作团队",
    type: "website",
    locale: "zh_CN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-full flex flex-col antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
