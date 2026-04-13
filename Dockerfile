# ============================
# 阶段1：安装依赖 + 构建
# ============================
FROM node:20-alpine AS builder

WORKDIR /app

# 安装 OpenSSL（Prisma 需要）
RUN apk add --no-cache openssl

# 先复制依赖相关文件，利用 Docker 缓存
COPY package.json package-lock.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

# 安装全部依赖（包括 devDependencies，构建需要）
RUN npm ci

# 复制源代码
COPY . .

# 生成 Prisma Client
RUN npx prisma generate

# 构建 Next.js
RUN npm run build

# ============================
# 阶段2：精简运行镜像
# ============================
FROM node:20-alpine AS runner

WORKDIR /app

# 安装 OpenSSL（Prisma 运行时需要）
RUN apk add --no-cache openssl

# 设置生产环境
ENV NODE_ENV=production

# 创建非 root 用户
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# 复制构建产物
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# 复制 Prisma 相关文件（运行时需要）
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./

# 设置文件所有权
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
