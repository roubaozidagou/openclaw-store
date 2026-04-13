import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white pt-14 md:pt-14">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-white" />

      {/* Animated decorative orbs */}
      <div
        className="absolute w-72 h-72 md:w-[32rem] md:h-[32rem] bg-orange-500/20 rounded-full blur-3xl"
        style={{
          animation: "orbFloat1 20s ease-in-out infinite",
        }}
      />
      <div
        className="absolute w-64 h-64 md:w-96 md:h-96 bg-red-500/15 rounded-full blur-3xl"
        style={{
          animation: "orbFloat2 25s ease-in-out infinite",
        }}
      />
      <div
        className="absolute w-48 h-48 md:w-80 md:h-80 bg-amber-400/10 rounded-full blur-3xl"
        style={{
          animation: "orbFloat3 18s ease-in-out infinite",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 md:px-6 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gray-100 text-xs sm:text-sm text-gray-600 mb-6 md:mb-8">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          专为 OpenClaw 用户打造
        </div>

        {/* Main headline */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-semibold tracking-tight text-gray-900 mb-4 md:mb-6 leading-[1.1] px-2">
          你的 AI 团队
          <br className="hidden sm:block" />
          <span className="bg-gradient-to-r from-orange-500 via-red-500 to-purple-500 bg-clip-text text-transparent">
            一键拥有
          </span>
        </h1>

        {/* Subheadline */}
        <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-500 max-w-2xl mx-auto mb-8 md:mb-10 px-4 leading-relaxed">
          预配置的 agent 系统包，购买后直接导入 OpenClaw
          <br className="hidden md:block" />
          立即拥有一个完整的 AI 工作团队
        </p>

        {/* CTA buttons - stacked on mobile */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4">
          <Link href="#products" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto bg-black text-white hover:bg-gray-800 rounded-xl sm:rounded-full px-6 sm:px-8 h-12 text-base">
              浏览系统包
            </Button>
          </Link>
          <Link href="/developer" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-xl sm:rounded-full px-6 sm:px-8 h-12 text-base border-gray-300">
              开发者中心
            </Button>
          </Link>
        </div>

        {/* Stats - 3 columns on mobile, compact */}
        <div className="mt-12 md:mt-20 grid grid-cols-3 gap-4 sm:gap-8 max-w-xs sm:max-w-xl mx-auto px-4">
          {[
            { value: "4+", label: "专业 Agent" },
            { value: "99¥", label: "起售价格" },
            { value: "1键", label: "导入使用" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-semibold text-gray-900">{stat.value}</div>
              <div className="text-xs sm:text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator - hide on mobile */}
      <div className="hidden md:flex absolute bottom-10 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-gray-400">
        <span className="text-xs">向下滚动</span>
        <div className="w-5 h-8 rounded-full border-2 border-gray-300 flex items-start justify-center p-1">
          <div className="w-1 h-2 bg-gray-400 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
}
