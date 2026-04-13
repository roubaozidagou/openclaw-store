import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* 404 数字 */}
        <div className="mb-8">
          <span className="text-8xl sm:text-9xl font-black bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
            404
          </span>
        </div>

        {/* 图标 */}
        <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-3">
          页面未找到
        </h1>
        <p className="text-gray-500 mb-8">
          你访问的页面不存在或已被移除，请检查链接是否正确
        </p>

        {/* 操作按钮 */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <button className="w-full sm:w-auto h-12 px-8 bg-black text-white hover:bg-gray-800 rounded-full text-base font-medium transition-colors">
              返回首页
            </button>
          </Link>
          <Link href="/packages">
            <button className="w-full sm:w-auto h-12 px-8 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 rounded-full text-base font-medium transition-opacity">
              浏览系统包
            </button>
          </Link>
        </div>

        {/* 装饰元素 */}
        <div className="mt-12 flex items-center justify-center gap-2 text-sm text-gray-400">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
            <span className="text-white font-bold text-xs">OC</span>
          </div>
          <span>OpenClaw Store</span>
        </div>
      </div>
    </div>
  );
}
