import Link from "next/link";

export function Footer() {
  return (
    <footer id="about" className="bg-gray-900 text-gray-400 py-12 md:py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-8 md:mb-12">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <span className="text-white font-bold">OC</span>
              </div>
              <span className="font-semibold text-lg text-white">OpenClaw Store</span>
            </div>
            <p className="text-gray-500 max-w-sm leading-relaxed text-sm sm:text-base">
              专注于 OpenClaw 系统包开发与销售，为用户提供优质的 AI agent 解决方案。
            </p>
          </div>

          {/* 产品 */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm sm:text-base">产品</h4>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <Link href="/packages" className="hover:text-white transition-colors text-sm sm:text-base">
                  系统包商店
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-white transition-colors text-sm sm:text-base">
                  功能介绍
                </Link>
              </li>
              <li>
                <Link href="/#products" className="hover:text-white transition-colors text-sm sm:text-base">
                  定价方案
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors text-sm sm:text-base">
                  常见问题
                </Link>
              </li>
            </ul>
          </div>

          {/* 支持 */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm sm:text-base">支持</h4>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <Link href="/developer" className="hover:text-white transition-colors text-sm sm:text-base">
                  开发者中心
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors text-sm sm:text-base">
                  用户协议
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors text-sm sm:text-base">
                  隐私政策
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors text-sm sm:text-base">
                  帮助中心
                </Link>
              </li>
            </ul>
          </div>

          {/* 联系方式 */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm sm:text-base">联系我们</h4>
            <ul className="space-y-2 sm:space-y-3">
              <li className="flex items-center gap-2 text-sm sm:text-base">
                <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                support@openclaw.com
              </li>
              <li className="flex items-center gap-2 text-sm sm:text-base">
                <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                中国 · 深圳
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 md:pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center md:items-start gap-1">
            <p className="text-xs sm:text-sm text-gray-500">
              &copy; 2026 OpenClaw Store. All rights reserved.
            </p>
            <a
              href="https://beian.miit.gov.cn"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
            >
              ICP备案号：京ICP备XXXXXXXX号
            </a>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="#" className="hover:text-white transition-colors text-sm flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348z" />
              </svg>
              微信
            </Link>
            <Link href="mailto:support@openclaw.com" className="hover:text-white transition-colors text-sm flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              邮箱
            </Link>
            <Link href="#" className="hover:text-white transition-colors text-sm flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
