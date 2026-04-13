# 代码审查报告

**项目**: OpenClaw Store
**审查日期**: 2026-04-09
**审查范围**: 全部源代码（前端 + 后端 API + 数据库 Schema）

---

## 严重问题（必须修复）

### S1. 支付回调无重放攻击防护
- **文件**: `src/app/api/webhooks/payjs/route.ts:92-96`
- **问题**: 支付回调仅检查 `order.status === "PAID"` 来避免重复处理，但未对回调请求本身做幂等性校验。攻击者可以截获合法回调并反复重放，虽然第94行的状态检查会在大多数情况下阻止重复执行，但在并发场景下两个请求可能同时通过该检查，导致余额被重复增加。
- **修复建议**:
  1. 对回调中的 `payjs_order_id` 做唯一约束，防止重复处理
  2. 在事务中使用数据库级别的乐观锁或悲观锁，例如先 `update order where status = 'PENDING'`，检查 affected rows 是否为1
  3. 可考虑对回调 IP 做白名单校验（PayJS 回调 IP 固定）

### S2. 支付回调未验证金额一致性
- **文件**: `src/app/api/webhooks/payjs/route.ts:67-69`
- **问题**: 回调中接收到 `total_fee` 参数但未与订单的实际金额 `order.amount` 进行比对。攻击者如果找到方式伪造回调（即使签名验证通过的场景，如 PayJS 侧漏洞），可以以低价购买高价商品。
- **修复建议**: 在第68行后添加金额校验：
  ```
  if (parseInt(total_fee) !== order.amount) {
    return error response;
  }
  ```

### S3. 管理后台页面无服务端权限校验
- **文件**: `src/app/admin/page.tsx`、`src/app/admin/products/page.tsx`、`src/app/admin/orders/page.tsx`、`src/app/admin/users/page.tsx`、`src/app/admin/developers/page.tsx`、`src/app/admin/payouts/page.tsx`
- **问题**: 所有管理后台页面都是纯客户端组件（`"use client"`），没有任何服务端权限验证。虽然 UI 上可能有引导，但任何用户只要直接访问 `/admin` 路径就能看到管理后台的完整界面和模拟数据。更重要的是，当这些页面接入真实 API 后，如果 API 端缺少管理员权限校验，将导致严重越权。
- **修复建议**:
  1. 添加 Next.js 中间件（`middleware.ts`）拦截 `/admin/*` 路由，在服务端验证 JWT 中的 role
  2. 或将管理页面改为服务端组件，在渲染前检查权限

### S4. 注册页面未调用注册 API
- **文件**: `src/app/register/page.tsx:39-47`
- **问题**: 注册页面的 `handleSubmit` 函数直接调用 `signIn("credentials", ...)` 而不是先调用 `/api/auth/register` 创建用户。这意味着新用户实际上无法注册，前端注册功能是断裂的。
- **修复建议**: 修改为先调用注册 API，成功后再自动登录：
  ```typescript
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, nickname }),
  });
  if (res.ok) {
    await signIn("credentials", { email, password, redirect: false });
    router.push("/");
  }
  ```

### S5. 登录页面硬编码演示账号
- **文件**: `src/app/login/page.tsx:114-121`
- **问题**: 页面中展示了演示账号的明文邮箱和密码（`demo@example.com / demo123`、`user@example.com / user123`）。如果这些是真实存在的账号，在生产环境中将构成严重安全风险。
- **修复建议**: 在生产构建中移除此演示区块，或使用环境变量控制是否显示。

### S6. 下载接口直接暴露文件 URL
- **文件**: `src/app/api/download/route.ts:87-94`
- **问题**: 下载 API 直接返回 `packageFileUrl` 给前端，前端可以通过此 URL 直接下载文件，但此 URL 可能是一个不受保护的 S3/OSS 链接。如果 URL 被泄露或分享，任何人都可以绕过权限下载文件。
- **修复建议**:
  1. 使用服务端代理下载（stream 文件内容），前端不直接获取文件 URL
  2. 或使用预签名 URL（Presigned URL）并设置短过期时间（如5分钟）

### S7. PayJS 密钥为空时的静默失败
- **文件**: `src/app/api/payment/create/route.ts:8`、`src/app/api/webhooks/payjs/route.ts:6`
- **问题**: `PAYJS_KEY` 和 `PAYJS_MCHID` 使用 `process.env.XXX || ""` 作为默认值。当环境变量未设置时，代码不会报错而是使用空字符串，导致签名验证必然失败但错误信息不明确，可能掩盖配置问题。
- **修复建议**: 在模块加载时或 API 入口处校验必要的环境变量，缺失时抛出明确错误或返回 500。

---

## 中等问题（建议修复）

### M1. Webhook 签名验证使用 `===` 而非时间安全比较
- **文件**: `src/app/api/webhooks/payjs/route.ts:28`
- **问题**: `calculatedSign === receivedSign` 使用的是普通字符串比较，存在时序攻击（timing attack）风险。虽然 MD5 签名本身安全性有限，但应该遵循最佳实践。
- **修复建议**: 使用 `crypto.timingSafeEqual()` 进行签名比较：
  ```typescript
  const a = Buffer.from(calculatedSign);
  const b = Buffer.from(receivedSign);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
  ```

### M2. 登录错误信息泄露用户存在性
- **文件**: `src/lib/auth.ts:24`
- **问题**: `authorize` 函数在用户不存在时返回 "用户不存在"，密码错误时返回 "密码错误"。这种不同的错误提示可以帮助攻击者枚举有效邮箱。
- **修复建议**: 统一返回模糊的错误信息，如 "邮箱或密码不正确"。

### M3. JWT secret 可能未设置
- **文件**: `src/lib/auth.ts:71`
- **问题**: `secret: process.env.NEXTAUTH_SECRET` 如果环境变量未设置，NextAuth v4 在开发模式下会自动生成一个，但在生产环境中会报错。建议添加显式校验。
- **修复建议**: 在 auth 配置前检查 `NEXTAUTH_SECRET` 是否存在，缺失时抛出明确错误。

### M4. 注册接口缺少密码强度校验
- **文件**: `src/app/api/auth/register/route.ts:29-34`
- **问题**: 仅验证密码长度 >= 6，未校验密码复杂度（大小写、数字、特殊字符）。
- **修复建议**: 增加密码强度规则，至少要求包含数字和字母。

### M5. 注册接口缺少输入长度限制
- **文件**: `src/app/api/auth/register/route.ts`
- **问题**: `email` 和 `nickname` 没有最大长度限制。超长字符串可能导致数据库写入问题或 DoS。
- **修复建议**: 添加 `email.length <= 255`、`nickname.length <= 50` 等限制。

### M6. 产品创建接口缺少字段长度限制
- **文件**: `src/app/api/products/route.ts:129-195`
- **问题**: `name`、`description`、`tagline` 等字段没有最大长度限制，`features` JSON 也没有大小限制。
- **修复建议**: 对各字段设置合理的最大长度限制。

### M7. 购物车 localStorage 无加密和校验
- **文件**: `src/lib/cart-context.tsx:117-138`
- **问题**: 购物车数据直接以明文 JSON 存储在 localStorage 中，没有完整性校验。用户可以手动修改 localStorage 来篡改购物车数据（如价格）。虽然服务端会验证价格，但前端显示可能被篡改。
- **修复建议**: 购物车仅存储产品 ID 和数量，价格从服务端获取。

### M8. 结算页面使用模拟支付
- **文件**: `src/app/checkout/page.tsx:77-94`
- **问题**: `handlePayment` 函数使用 `setTimeout` 模拟支付流程，硬编码了假订单号 `OC20260409001`，未调用任何实际支付 API。这不是可上线的代码。
- **修复建议**: 对接 `/api/payment/create` 接口，处理真实支付流程。

### M9. 提现金额校验不够严格
- **文件**: `src/app/api/payouts/route.ts:38-42`
- **问题**: 错误信息说 "必须为正整数"，但实际只校验了 `typeof amount === "number" && amount > 0`，没有校验是否为整数。浮点数可以通过此校验。
- **修复建议**: 添加 `!Number.isInteger(amount)` 校验，或使用 `amount !== Math.floor(amount)` 检查。

### M10. `getSessionUser` 未返回 role 信息
- **文件**: `src/lib/auth.ts:75-92`
- **问题**: `getSessionUser` 函数只返回 `id`、`email`、`name`，不返回 `role`。导致中间件 `isAdmin`（`src/lib/middleware.ts`）需要额外查询数据库才能验证管理员身份。在 JWT 中已经存储了 `role`，但 `getSessionUser` 没有提取它。
- **修复建议**: 在返回值中加入 `role` 字段，减少不必要的数据库查询。

### M11. 订单创建缺少数量上限检查
- **文件**: `src/app/api/orders/route.ts:33-34`
- **问题**: 请求体中只接收 `productId`，虽然实际业务是数字产品（一个订单一个产品），但如果业务扩展需要考虑批量下单时的数量校验。
- **修复建议**: 当前逻辑基本合理，但建议添加注释说明业务约束。

### M12. 开发者提现 `bankInfo` 未加密存储
- **文件**: `prisma/schema.prisma:151`、`src/app/api/payouts/route.ts:92`
- **问题**: Schema 注释标注 `bank_info` 为 "加密存储"，但实际代码中直接以明文存储 `bankInfo`，未做任何加密处理。银行卡信息属于敏感个人信息。
- **修复建议**: 使用 AES 等对称加密算法在存储前加密 `bankInfo`，读取时解密。

### M13. 前端产品详情页使用 mock 数据而非 API
- **文件**: `src/app/packages/[slug]/page.tsx:9,18`
- **问题**: 产品详情页直接从 `mockProducts` 查找产品，未调用 `/api/products` API。所有页面数据都是硬编码的假数据。
- **修复建议**: 改为从 API 获取产品数据，使用服务端组件 + `fetch` 或客户端 `useEffect` + API 调用。

---

## 轻微问题（可优化）

### L1. `request as any` 类型断言
- **文件**: `src/lib/auth.ts:79`、`src/lib/middleware.ts:7,27`
- **问题**: 多处使用 `request as any` 将 Next.js `Request` 传给 `getToken`，绕过了类型检查。
- **修复建议**: 创建一个类型安全的包装函数，或使用 `NextRequest` 类型。

### L2. `cartReducer` 默认分支缺少 exhaustive check
- **文件**: `src/lib/cart-context.tsx:93-95`
- **问题**: `default` 分支直接返回 `state`，TypeScript 不会在新增 Action 类型时报错。
- **修复建议**: 添加 exhaustive check：
  ```typescript
  default: {
    const _exhaustiveCheck: never = action;
    return state;
  }
  ```

### L3. `console.error` 在生产环境可能泄露敏感信息
- **文件**: 多个 API 路由文件
- **问题**: 所有 `catch` 块使用 `console.error(error)` 输出完整错误对象，在生产环境可能泄露数据库结构、堆栈信息等。
- **修复建议**: 生产环境使用结构化日志工具（如 winston、pino），控制输出级别。

### L4. 未使用 Next.js Image 组件优化图片
- **文件**: `src/app/packages/[slug]/page.tsx`、`src/app/page.tsx` 等
- **问题**: 当前产品图片使用 emoji 代替，但当接入真实图片时，应使用 `next/image` 组件进行自动优化（懒加载、格式转换、尺寸适配）。
- **修复建议**: 在后续接入真实图片时统一使用 `next/image`。

### L5. API 分页参数未做上限校验
- **文件**: `src/app/api/orders/route.ts:143`、`src/app/api/products/route.ts:14`、`src/app/api/payouts/route.ts:143`
- **问题**: `pageSize` 参数从查询字符串解析但未限制最大值。恶意用户可以传入极大的 `pageSize`（如 999999），导致数据库查询返回大量数据。
- **修复建议**: 添加 `pageSize = Math.min(pageSize, 100)` 限制。

### L6. `formatPrice` 函数多处重复定义
- **文件**: `src/app/cart/page.tsx:11`、`src/app/checkout/page.tsx:22`、`src/app/dashboard/page.tsx:58`、`src/app/developer/page.tsx:45`、`src/app/admin/page.tsx:33` 等
- **问题**: `formatPrice` 函数在多个页面中重复定义，与 `src/lib/products.ts:97-99` 中的版本逻辑还不一致（有的保留 `.00`，有的去掉）。
- **修复建议**: 统一使用 `src/lib/products.ts` 中导出的 `formatPrice` 函数。

### L7. 订单号生成存在极低概率冲突
- **文件**: `src/app/api/orders/route.ts:7-16`
- **问题**: 使用日期 + 6位随机数生成订单号。在高并发场景下，循环检查唯一性效率较低。
- **修复建议**: 考虑使用 UUID 或雪花算法，或在数据库层面使用唯一约束 + 重试。

### L8. AuthGuard 未传递目标路径
- **文件**: `src/components/AuthGuard.tsx:17`
- **问题**: 未登录用户被跳转到 `/login` 后，登录成功会跳转到首页而不是原来想访问的页面。
- **修复建议**: 跳转时携带目标路径：`router.replace("/login?callbackUrl=" + encodeURIComponent(window.location.pathname))`。

### L9. `next-auth` v4 使用已弃用 API
- **文件**: `src/lib/auth.ts`
- **问题**: 项目使用 `next-auth@4.24.13`（v4），当前 next-auth 已升级到 v5（Auth.js），v4 的 `NextAuthOptions` 等 API 在 v5 中已变更。
- **修复建议**: 规划升级到 Auth.js v5，或在项目文档中标注当前版本策略。

### L10. 缺少全局错误边界
- **文件**: `src/app/layout.tsx`
- **问题**: 没有定义 React Error Boundary。如果子组件抛出未捕获的异常，整个应用会白屏。
- **修复建议**: 添加 Next.js 的 `error.tsx` 全局错误页面。

### L11. 购物车 `addItem` 和 `removeItem` 未用 `useCallback` 包装
- **文件**: `src/lib/cart-context.tsx:147-161`
- **问题**: `addItem`、`removeItem`、`updateQuantity`、`clearCart` 在每次渲染时重新创建，可能导致消费这些函数的子组件不必要地重渲染。
- **修复建议**: 使用 `useCallback` 包装 dispatch 调用，或将它们用 `useMemo` 稳定化。

### L12. 登录页 "忘记密码" 链接指向不存在的页面
- **文件**: `src/app/login/page.tsx:100`
- **问题**: `Link href="/forgot-password"` 指向一个不存在的路由，点击后会导致 404。
- **修复建议**: 实现忘记密码页面，或暂时隐藏此链接。

---

## 亮点（做得好的地方）

### 1. 良好的项目结构
项目结构清晰，API 路由、组件、工具函数、类型定义各归其位，命名规范统一。

### 2. 完善的数据库设计
Prisma Schema 设计合理，包含了 User、Developer、Product、Order、Commission、Payout、DownloadRecord 等核心模型，枚举类型使用得当，字段映射（`@map`）规范，关系定义清晰。

### 3. API 统一的错误处理模式
所有 API 路由使用统一的 `{ success: boolean, error?: string, data?: any }` 响应格式，配合 try-catch 错误捕获，错误处理模式一致。

### 4. 认证基础架构扎实
NextAuth + JWT + bcryptjs 的组合是成熟方案，密码使用 salt rounds=10 的 bcrypt 加密，JWT 策略配置合理（7天过期），session callback 正确传递了 role 信息。

### 5. 注册接口输入验证较全面
`/api/auth/register` 做了邮箱格式验证、密码长度验证、邮箱唯一性检查，并使用 bcryptjs 正确加密密码。

### 6. 支付回调使用事务保证一致性
`/api/webhooks/payjs/route.ts` 中的支付回调处理使用 `prisma.$transaction` 确保订单状态更新、销量增加、分成记录创建、余额更新、下载记录生成这5个操作的原子性。

### 7. 提现功能设计合理
提现 API 使用事务扣减余额和创建记录，检查了余额充足性、待处理提现限制、最低提现金额，逻辑严谨。

### 8. 权限验证层次分明
下载 API 验证了登录 -> 订单归属 -> 支付状态 -> 文件存在性；产品更新验证了登录 -> 开发者身份 -> 产品归属。权限链路完整。

### 9. 购物车使用 useReducer 管理状态
购物车状态管理使用 `useReducer` + Context 模式，比 `useState` 更适合复杂状态逻辑，代码结构清晰。

### 10. 前端响应式设计完善
所有页面都考虑了移动端和桌面端的响应式布局，使用 `sm:`、`md:`、`lg:` 断点，有独立的 MobileNav 组件。

---

## 总结评分

| 维度 | 评分 | 说明 |
|------|------|------|
| **安全性** | 5/10 | 支付回调缺少金额校验和重放防护（S1、S2）是致命缺陷；管理后台无服务端鉴权（S3）；注册流程断裂（S4）；下载链接暴露（S6）。认证基础架构和密码加密做得好。 |
| **代码质量** | 6/10 | 代码结构清晰、风格统一、命名规范。但存在多处硬编码 mock 数据（M8、M13），前端与后端 API 尚未对接。Prisma Schema 设计合理，事务使用正确。 |
| **性能** | 7/10 | Prisma Client 单例模式正确；购物车状态管理合理；分页查询使用 `Promise.all` 并行。但缺少 API 缓存策略，`isAdmin` 每次查库（M10），分页参数无上限（L5）。 |
| **综合** | 6/10 | 项目处于功能开发早期阶段，架构设计合理但关键功能（支付、注册、管理后台）尚需加固。安全方面需优先处理 S1-S7 后才能上线。 |

---

## 优先修复建议（按紧急程度排序）

1. **[紧急]** 支付回调添加金额校验（S2）
2. **[紧急]** 支付回调添加幂等性保护（S1）
3. **[紧急]** 管理后台添加服务端权限校验（S3）
4. **[紧急]** 修复注册流程，对接注册 API（S4）
5. **[高]** 下载接口使用代理或预签名 URL（S6）
6. **[高]** 生产环境移除演示账号（S5）
7. **[高]** 校验关键环境变量（S7）
8. **[中]** 签名比较改用 `timingSafeEqual`（M1）
9. **[中]** 统一登录错误信息（M2）
10. **[中]** 接入真实 API 替换 mock 数据（M8、M13）
