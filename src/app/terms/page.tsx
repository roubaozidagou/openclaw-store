import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-14 md:pt-14">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">服务条款</h1>
          <p className="text-gray-500 text-sm mt-2">最后更新：2026年4月10日</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8 space-y-8">
          <section className="text-gray-600 leading-relaxed text-sm sm:text-base">
            <p>
              欢迎使用 OpenClaw Store（以下简称"本平台"）。请您在使用本平台服务之前，仔细阅读并充分理解本服务条款（以下简称"本条款"）。您一旦使用本平台服务，即视为您已阅读并同意受本条款约束。如果您不同意本条款的任何内容，请立即停止使用本平台服务。
            </p>
          </section>

          {/* 第一章：服务说明 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">一、服务说明</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                1.1 OpenClaw Store 是一个面向 OpenClaw 生态的数字商品交易平台，为用户提供 AI 系统包（以下简称"系统包"或"产品"）的浏览、购买和下载服务，同时为开发者提供系统包上传、管理和销售服务。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                1.2 本平台上的系统包由第三方开发者提供，平台作为技术服务提供方，负责交易撮合、支付结算和技术支持。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                1.3 本平台保留在任何时候修改、暂停或终止部分或全部服务的权利，恕不另行通知。对于服务的修改、暂停或终止，本平台不对用户或第三方承担任何责任。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                1.4 本平台可能因设备、系统、网络等原因出现故障或不可用的情况，我们将尽合理努力及时修复，但不对由此造成的损失承担责任。
              </p>
            </div>
          </section>

          {/* 第二章：账户注册与管理 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">二、账户注册与管理</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                2.1 您在注册账户时应提供真实、准确、完整的个人信息，并在信息发生变更时及时更新。因提供虚假信息导致的一切后果由您自行承担。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                2.2 您应妥善保管账户信息和密码，因您的原因导致账户被盗用、密码泄露等安全问题，由您自行承担相应责任。如发现账户被盗用或存在安全风险，请立即通知我们。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                2.3 每位用户仅可注册一个账户，账户不得以任何方式转让、赠与、借用或出售给他人。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                2.4 如您违反本条款的规定，本平台有权冻结或注销您的账户，并保留追究法律责任的权利。
              </p>
            </div>
          </section>

          {/* 第三章：数字商品购买 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">三、数字商品购买</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                3.1 本平台上所有系统包均为数字商品，价格以人民币计价，以分为最小单位显示。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                3.2 您在购买系统包前，应仔细阅读产品介绍、功能说明和版本信息。购买成功后，系统包可在您已购列表中查看和下载。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                3.3 购买成功后，您获得的是该系统包在 OpenClaw 平台上的永久使用授权，而非系统包的知识产权。您不得对系统包进行反向工程、反编译、反汇编，也不得将系统包二次分发、转售或用于商业再授权。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                3.4 我们支持微信支付、支付宝等主流支付方式。支付由第三方支付平台处理，我们不存储您的支付敏感信息。
              </p>
            </div>
          </section>

          {/* 第四章：退款政策 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">四、退款政策</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                4.1 鉴于数字商品的特殊性质，系统包一经购买成功，除以下情形外概不退款：
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-600 text-sm sm:text-base ml-2">
                <li>商品存在严重质量问题，无法正常使用；</li>
                <li>商品描述与实际功能严重不符；</li>
                <li>因平台技术故障导致重复扣款。</li>
              </ul>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                4.2 如您认为购买的系统包存在上述问题，请在购买后七日内通过客服邮箱（support@openclaw.store）提交退款申请，并提供相关证据（如截图、错误日志等）。我们将在三个工作日内审核并处理您的申请。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                4.3 退款审核通过后，款项将原路退回至您的支付账户，退款到账时间取决于您的支付方式，一般为一至七个工作日。
              </p>
            </div>
          </section>

          {/* 第五章：开发者协议 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">五、开发者协议</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                5.1 用户可申请成为开发者，经平台审核通过后，可在平台上架和销售自行开发的系统包。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                5.2 开发者上传的系统包必须为原创或已获得合法授权，不得侵犯任何第三方的知识产权。因系统包侵权导致的法律纠纷，由开发者自行承担全部法律责任。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                5.3 平台有权对开发者上传的系统包进行审核，对包含违法违规、恶意代码、虚假宣传等内容的系统包，有权拒绝上架或做下架处理。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                5.4 收益分成：开发者获得系统包销售收入的 95%，平台收取 5% 的技术服务费。收益将在订单完成后计入开发者余额，开发者可申请提现至银行账户。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                5.5 开发者应保证系统包的功能完整性和安全性，及时修复已知问题并更新版本。因系统包质量问题导致的用户投诉和退款，由开发者承担相应责任。
              </p>
            </div>
          </section>

          {/* 第六章：知识产权 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">六、知识产权</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                6.1 本平台的所有内容，包括但不限于文字、图片、标识、界面设计、版面编排、软件代码等，均受中华人民共和国知识产权法律法规保护，归本平台或相关权利人所有。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                6.2 系统包的知识产权归开发者所有。用户购买系统包后，获得的是在 OpenClaw 平台上的使用许可，而非系统包本身的知识产权。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                6.3 未经权利人书面同意，任何人不得以任何方式复制、传播、转载、改编本平台的内容或系统包，亦不得将其用于任何商业目的。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                6.4 如您认为本平台上的内容侵犯了您的知识产权，请通过 support@openclaw.store 联系我们，我们将依法及时处理。
              </p>
            </div>
          </section>

          {/* 第七章：免责声明 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">七、免责声明</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                7.1 本平台作为技术服务提供方，不对开发者提供的系统包的功能、安全性、适用性做任何明示或暗示的保证。用户应自行评估并承担使用系统包的风险。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                7.2 因不可抗力（包括但不限于自然灾害、政府行为、网络攻击、电信故障等）导致服务中断或数据丢失，本平台不承担赔偿责任。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                7.3 本平台不对第三方网站或服务的内容、隐私政策或行为承担任何责任。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                7.4 在法律允许的最大范围内，本平台对您因使用本服务而遭受的任何间接、附带、特殊、惩罚性或后果性损害不承担责任。
              </p>
            </div>
          </section>

          {/* 第八章：服务变更与终止 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">八、服务变更与终止</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                8.1 本平台有权根据业务发展需要，随时修改服务内容、功能或界面，恕不另行通知。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                8.2 本平台有权在以下情形下终止向您提供服务：您严重违反本条款的规定；您的账户存在安全风险；根据法律法规、监管要求或政府部门的指令。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                8.3 服务终止后，本平台有权删除您的账户信息和相关数据，但法律法规另有要求的除外。
              </p>
            </div>
          </section>

          {/* 第九章：争议解决 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">九、争议解决</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                9.1 本条款的订立、执行、解释及争议解决均适用中华人民共和国法律。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                9.2 如您与本平台之间因本条款或本平台服务发生争议，双方应首先通过友好协商解决。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                9.3 协商不成的，任何一方均有权向本平台所在地有管辖权的人民法院提起诉讼。
              </p>
            </div>
          </section>

          {/* 第十章：其他条款 */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">十、其他条款</h2>
            <div className="space-y-3">
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                10.1 本条款构成您与本平台之间关于使用本平台服务的完整协议，取代此前的任何口头或书面沟通。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                10.2 本条款中任何条款被认定为无效或不可执行的，不影响其他条款的效力。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                10.3 本平台未行使或延迟行使本条款项下的任何权利，不构成对该权利的放弃。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                10.4 本平台有权不时修订本条款。修订后的条款将在本页面公布，修订后的条款自公布之日起生效。如您在条款修订后继续使用本平台服务，即视为您接受修订后的条款。
              </p>
              <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                10.5 如您对本条款有任何疑问，请通过以下方式联系我们：support@openclaw.store
              </p>
            </div>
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
