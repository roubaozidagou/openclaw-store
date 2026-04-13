import { PrismaClient, UserRole, DeveloperStatus, ProductStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { hashSync } from "bcryptjs";
import "dotenv/config";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("开始 seed 数据...");

  // ==========================================
  // 1. 创建管理员用户（幂等：已存在则跳过）
  // ==========================================
  const adminEmail = "admin@openclaw.store";
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log(`管理员用户已存在: ${adminEmail}，跳过创建`);
  } else {
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: hashSync("admin123", 10),
        nickname: "系统管理员",
        role: UserRole.ADMIN,
        isDeveloper: false,
      },
    });
    console.log(`管理员用户已创建: ${admin.email}`);
  }

  // ==========================================
  // 2. 创建开发者用户 + 开发者记录（幂等）
  // ==========================================
  const developers = [
    {
      email: "dev_video@openclaw.store",
      nickname: "视频团队",
      storeName: "AI 短视频工坊",
      description: "专注短视频 AI 解决方案",
    },
    {
      email: "dev_script@openclaw.store",
      nickname: "脚本大师",
      storeName: "脚本创作工作室",
      description: "专业短视频脚本创作服务",
    },
    {
      email: "dev_ops@openclaw.store",
      nickname: "运营达人",
      storeName: "运营增长实验室",
      description: "短视频运营推广专家",
    },
  ];

  const developerRecords = [];

  for (const dev of developers) {
    const existingUser = await prisma.user.findUnique({
      where: { email: dev.email },
    });

    if (existingUser) {
      const existingDeveloper = await prisma.developer.findUnique({
        where: { userId: existingUser.id },
      });
      if (existingDeveloper) {
        developerRecords.push(existingDeveloper);
        console.log(`开发者已存在: ${dev.email}，跳过创建`);
        continue;
      }
    }

    const user = existingUser ?? await prisma.user.create({
      data: {
        email: dev.email,
        passwordHash: hashSync("developer123", 10),
        nickname: dev.nickname,
        role: UserRole.USER,
        isDeveloper: true,
      },
    });

    const developer = await prisma.developer.create({
      data: {
        userId: user.id,
        storeName: dev.storeName,
        description: dev.description,
        status: DeveloperStatus.APPROVED,
      },
    });

    developerRecords.push(developer);
    console.log(`开发者已创建: ${user.email} -> ${dev.storeName}`);
  }

  // ==========================================
  // 3. 创建示例产品（幂等：按 slug 检查）
  // ==========================================
  const products = [
    {
      name: "短视频制作全家桶",
      slug: "video-team-bundle",
      tagline: "一站式短视频 AI 团队",
      description: `这是一套完整的短视频制作 AI 团队系统，包含4个精心配置的 Agent，覆盖从脚本策划到运营推广的全流程。

**为什么选择全家桶？**
- 4个 Agent 协同工作，覆盖短视频制作全流程
- 配套 SKILL 合集，开箱即用
- 专属规则引擎，输出更符合你的风格
- 持续更新，不断优化能力`,
      price: 29900,
      originalPrice: 49900,
      version: "1.0.0",
      developerIndex: 0,
      features: [
        { icon: "memo", title: "脚本策划 Agent", desc: "热点分析 + 选题 + 脚本撰写" },
        { icon: "clapperboard", title: "拍摄指导 Agent", desc: "分镜设计 + 拍摄建议" },
        { icon: "scissors", title: "剪辑思路 Agent", desc: "剪辑节奏 + 转场建议" },
        { icon: "chart", title: "运营助手 Agent", desc: "标题 + 标签 + 封面建议" },
        { icon: "wrench", title: "配套 SKILL 合集", desc: "开箱即用的技能包" },
        { icon: "settings", title: "专属规则引擎", desc: "符合你风格的输出" },
      ],
    },
    {
      name: "脚本策划 Agent",
      slug: "script-writer-agent",
      tagline: "热点分析 + 选题 + 脚本撰写",
      description: `专注于短视频脚本创作的专业 Agent。

**核心能力：**
- 实时热点分析，捕捉最新流量密码
- 智能选题推荐，找到最适合你的方向
- 专业脚本撰写，结构清晰、节奏感强
- 多平台适配，抖音/快手/视频号全覆盖`,
      price: 9900,
      originalPrice: 14900,
      version: "1.0.0",
      developerIndex: 1,
      features: [
        { icon: "fire", title: "实时热点分析", desc: "捕捉最新热点" },
        { icon: "bulb", title: "智能选题推荐", desc: "找到最适合你的方向" },
        { icon: "pen", title: "专业脚本撰写", desc: "结构清晰、节奏感强" },
        { icon: "phone", title: "多平台适配", desc: "抖音/快手/视频号" },
      ],
    },
    {
      name: "运营助手 Agent",
      slug: "operation-assistant-agent",
      tagline: "标题 + 标签 + 封面建议",
      description: `专注于短视频运营推广的 Agent。

**核心能力：**
- 爆款标题生成，点击率提升秘籍
- 标签优化建议，获取更多推荐流量
- 封面设计指导，提高完播率
- 数据统计分析，洞察内容趋势`,
      price: 9900,
      originalPrice: 14900,
      version: "1.0.0",
      developerIndex: 2,
      features: [
        { icon: "pin", title: "爆款标题生成", desc: "点击率提升秘籍" },
        { icon: "tag", title: "标签优化建议", desc: "获取更多推荐流量" },
        { icon: "image", title: "封面设计指导", desc: "提高完播率" },
        { icon: "trending-up", title: "数据统计分析", desc: "洞察内容趋势" },
      ],
    },
  ];

  for (const product of products) {
    const existing = await prisma.product.findUnique({
      where: { slug: product.slug },
    });

    if (existing) {
      console.log(`产品已存在: ${product.slug}，跳过创建`);
      continue;
    }

    const developer = developerRecords[product.developerIndex];
    if (!developer) {
      console.warn(`开发者记录不存在 (index: ${product.developerIndex})，跳过产品: ${product.slug}`);
      continue;
    }

    await prisma.product.create({
      data: {
        developerId: developer.id,
        name: product.name,
        slug: product.slug,
        tagline: product.tagline,
        description: product.description,
        price: product.price,
        originalPrice: product.originalPrice,
        features: product.features,
        version: product.version,
        status: ProductStatus.PUBLISHED,
      },
    });

    console.log(`产品已创建: ${product.slug}`);
  }

  console.log("Seed 数据完成！");
}

main()
  .catch((e) => {
    console.error("Seed 失败:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
