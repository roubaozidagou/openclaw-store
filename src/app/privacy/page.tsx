import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-14 md:pt-14">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">隐私政策</h1>
          <p className="text-gray-500 text-sm mt-2">最后更新：2026年4月10日</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8 space-y-8">
          <section className="text-gray-600 leading-relaxed text-sm sm:text-base">
            <p>
              OpenClaw Store（以下简称"我们"）深知个人信息对您的重要性，并将按照法律法规的规定，保护您的个人信息及隐私安全。我们制定本隐私政策以帮助您了解我们如何收集、使用、存储和保护您的个人信息。请您在使用我们的服务前，仔细阅读并充分理解本隐私政策。
            </p>
          </section>

          {/* 第一章：信息收集 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">一、信息收集</h2>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base mb-3">
              我们在您使用我们的服务时，会收集以下类型的信息：
            </p>
            <div className="space-y-3">
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">1.1 注册信息</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  当您注册账户时，我们会收集您的电子邮箱地址、昵称和加密后的密码。这些信息是创建账户所必需的。
                </p>
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">1.2 交易信息</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  当您购买系统包时，我们会收集订单信息（包括产品名称、购买时间、支付金额）、支付流水号以及下载记录。支付敏感信息（如银行卡号）由第三方支付平台直接处理，我们不存储此类信息。
                </p>
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">1.3 设备与日志信息</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  当您使用我们的服务时，我们可能自动收集您的设备信息（如操作系统版本、浏览器类型、屏幕分辨率）、日志信息（如访问时间、访问页面、IP 地址、来源页面）以及 Cookie 和类似技术收集的信息。
                </p>
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">1.4 开发者信息</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  如果您申请成为开发者，我们会额外收集您的店铺名称、店铺描述、头像以及银行账户信息（加密存储）。这些信息用于身份验证和收益结算。
                </p>
              </div>
            </div>
          </section>

          {/* 第二章：信息使用 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">二、信息使用</h2>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base mb-3">
              我们收集的信息将用于以下目的：
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-600 text-sm sm:text-base">
              <li>
                <strong>提供服务：</strong>处理您的注册请求、管理您的账户、处理购买和下载请求、提供客户支持。
              </li>
              <li>
                <strong>改进体验：</strong>分析用户行为以优化产品界面和功能、个性化推荐内容和产品、进行用户满意度调查。
              </li>
              <li>
                <strong>安全防护：</strong>验证用户身份、检测和防范欺诈行为、保护平台和用户安全、执行服务条款。
              </li>
              <li>
                <strong>通知沟通：</strong>发送订单确认和状态更新、发送安全通知、在您同意的情况下发送产品更新和营销信息。
              </li>
              <li>
                <strong>法律合规：</strong>遵守法律法规要求、响应司法机关和监管机构的要求。
              </li>
            </ul>
          </section>

          {/* 第三章：信息存储 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">三、信息存储</h2>
            <div className="space-y-3">
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">3.1 存储地点</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  您的个人信息存储在中华人民共和国境内的服务器上。我们不会将您的个人信息传输至境外，除非获得您的明确同意或法律法规另有规定。
                </p>
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">3.2 存储期限</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  我们仅在实现服务目的所必需的期限内保留您的个人信息。超出必要期限后，我们将删除或匿名化处理您的个人信息。法律法规另有要求的，按照法律规定的期限执行。
                </p>
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">3.3 加密存储</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  您的密码采用行业标准加密算法进行单向哈希存储，我们无法获取您的明文密码。敏感信息（如银行账户）采用加密方式存储，仅在有权限的系统和服务中解密使用。
                </p>
              </div>
            </div>
          </section>

          {/* 第四章：信息保护措施 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">四、信息保护措施</h2>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base mb-3">
              我们采取了多项安全措施来保护您的个人信息：
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-600 text-sm sm:text-base">
              <li>
                <strong>加密传输：</strong>我们的网站全站使用 HTTPS 加密协议（TLS 1.2/1.3），确保数据在传输过程中不被窃取或篡改。
              </li>
              <li>
                <strong>权限控制：</strong>我们实施严格的权限管理制度，只有经过授权的人员才能访问您的个人信息，且仅在履行职责所必需的范围内访问。
              </li>
              <li>
                <strong>安全审计：</strong>我们定期进行安全审计和漏洞扫描，及时修复已知安全问题。
              </li>
              <li>
                <strong>数据备份：</strong>我们建立了完善的数据备份和灾难恢复机制，防止数据丢失。
              </li>
              <li>
                <strong>应急响应：</strong>我们制定了个人信息安全事件应急预案，在发生或可能发生个人信息泄露时，我们将及时采取补救措施并通知您。
              </li>
            </ul>
          </section>

          {/* 第五章：Cookie 使用说明 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">五、Cookie 使用说明</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                我们使用 Cookie 和类似技术来提供、保护和改进我们的服务。Cookie 是存储在您设备上的小型文本文件，帮助我们识别您的设备并记住您的偏好。
              </p>
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">5.1 我们使用的 Cookie 类型</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600 text-sm sm:text-base">
                  <li>必要性 Cookie：用于维持您的登录状态和会话安全，关闭后无法正常使用服务。</li>
                  <li>功能性 Cookie：用于记住您的偏好设置（如语言、主题），提升使用体验。</li>
                  <li>分析性 Cookie：用于了解用户如何使用我们的服务，帮助我们持续改进。</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-gray-800 text-sm sm:text-base">5.2 Cookie 管理</h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  您可以通过浏览器设置管理或删除 Cookie。请注意，禁用 Cookie 可能导致部分功能无法正常使用。大多数浏览器默认接受 Cookie，您可以在浏览器设置中修改此选项。
                </p>
              </div>
            </div>
          </section>

          {/* 第六章：用户权利 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">六、用户权利</h2>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base mb-3">
              根据相关法律法规，您享有以下权利：
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-600 text-sm sm:text-base">
              <li>
                <strong>查询权：</strong>您有权查询您的个人信息，我们将在收到请求后十五个工作日内予以回复。
              </li>
              <li>
                <strong>更正权：</strong>如发现我们处理的您的个人信息有误，您有权请求更正。
              </li>
              <li>
                <strong>删除权：</strong>在以下情形中，您有权请求我们删除您的个人信息：处理目的已实现、不再必要或您撤回同意；我们不再符合保留条件；您认为处理行为违反法律法规。
              </li>
              <li>
                <strong>撤回同意权：</strong>对于基于您同意而进行的个人信息处理活动，您有权随时撤回同意。撤回同意不影响此前基于同意的处理活动的合法性。
              </li>
              <li>
                <strong>注销账户：</strong>您可以通过联系客服注销您的账户。账户注销后，我们将停止为您提供服务，并根据法律法规要求删除或匿名化处理您的个人信息。
              </li>
            </ul>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base mt-3">
              如需行使以上权利，请通过本政策底部的联系方式与我们取得联系。为保障账户安全，我们可能会要求您验证身份后再处理您的请求。
            </p>
          </section>

          {/* 第七章：未成年人保护 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">七、未成年人保护</h2>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
              我们高度重视对未成年人个人信息的保护。如果您是未满十八周岁的未成年人，请在监护人的陪同和指导下使用我们的服务，并在取得监护人对本隐私政策的同意后向我们提供个人信息。如果我们发现在未获得监护人同意的情况下收集了未成年人的个人信息，我们将尽快删除相关信息。监护人有权联系我们，查询、更正或删除未成年人的个人信息。
            </p>
          </section>

          {/* 第八章：隐私政策更新 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">八、隐私政策更新</h2>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
              我们可能会适时修订本隐私政策。当隐私政策发生变更时，我们会在本页面上更新"最后更新"日期，并通过网站公告、邮件通知或其他适当方式通知您。对于重大变更，我们会在变更生效前至少三十日通知您。如您在隐私政策变更后继续使用我们的服务，即视为您同意受修订后的隐私政策约束。如您不同意变更后的隐私政策，您有权停止使用我们的服务并注销您的账户。
            </p>
          </section>

          {/* 第九章：联系方式 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">九、联系方式</h2>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
              如您对本隐私政策有任何疑问、意见或建议，或需要行使您的用户权利，请通过以下方式与我们联系：
            </p>
            <ul className="list-none space-y-2 text-gray-600 text-sm sm:text-base mt-3">
              <li>电子邮箱：privacy@openclaw.store</li>
              <li>客服邮箱：support@openclaw.store</li>
            </ul>
            <p className="text-gray-600 leading-relaxed text-sm sm:text-base mt-3">
              一般情况下，我们将在十五个工作日内回复您的请求。
            </p>
          </section>
        </div>

        <div className="mt-8 text-center">
          <Link href="/">
            <span className="text-orange-500 hover:underline text-sm">&larr; 返回首页</span>
          </Link>
        </div>
      </div>

      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-sm text-gray-500">&copy; 2026 OpenClaw Store. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
