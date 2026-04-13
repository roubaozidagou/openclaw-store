// 模拟产品数据（数据库未准备好时使用）
export const mockProducts = [
  {
    id: "prod_001",
    name: "短视频制作全家桶",
    slug: "video-team-bundle",
    tagline: "一站式短视频 AI 团队",
    category: "video",
    description: `这是一套完整的短视频制作 AI 团队系统，包含4个精心配置的 Agent，覆盖从脚本策划到运营推广的全流程。

**为什么选择全家桶？**
- 4个 Agent 协同工作，覆盖短视频制作全流程
- 配套 SKILL 合集，开箱即用
- 专属规则引擎，输出更符合你的风格
- 持续更新，不断优化能力`,
    price: 29900, // 分
    originalPrice: 49900,
    coverImage: null,
    features: [
      { icon: "📝", title: "脚本策划 Agent", desc: "热点分析 + 选题 + 脚本撰写" },
      { icon: "🎬", title: "拍摄指导 Agent", desc: "分镜设计 + 拍摄建议" },
      { icon: "✂️", title: "剪辑思路 Agent", desc: "剪辑节奏 + 转场建议" },
      { icon: "📊", title: "运营助手 Agent", desc: "标题 + 标签 + 封面建议" },
      { icon: "🛠️", title: "配套 SKILL 合集", desc: "开箱即用的技能包" },
      { icon: "⚙️", title: "专属规则引擎", desc: "符合你风格的输出" },
    ],
    version: "1.0.0",
    status: "PUBLISHED",
  },
  {
    id: "prod_002",
    name: "脚本策划 Agent",
    slug: "script-writer-agent",
    tagline: "热点分析 + 选题 + 脚本撰写",
    category: "video",
    description: `专注于短视频脚本创作的专业 Agent。

**核心能力：**
- 实时热点分析，捕捉最新流量密码
- 智能选题推荐，找到最适合你的方向
- 专业脚本撰写，结构清晰、节奏感强
- 多平台适配，抖音/快手/视频号全覆盖`,
    price: 9900,
    originalPrice: 14900,
    coverImage: null,
    features: [
      { icon: "🔥", title: "实时热点分析", desc: "捕捉最新热点" },
      { icon: "💡", title: "智能选题推荐", desc: "找到最适合你的方向" },
      { icon: "✍️", title: "专业脚本撰写", desc: "结构清晰、节奏感强" },
      { icon: "📱", title: "多平台适配", desc: "抖音/快手/视频号" },
    ],
    version: "1.0.0",
    status: "PUBLISHED",
  },
  {
    id: "prod_003",
    name: "运营助手 Agent",
    slug: "operation-assistant-agent",
    tagline: "标题 + 标签 + 封面建议",
    category: "operation",
    description: `专注于短视频运营推广的 Agent。

**核心能力：**
- 爆款标题生成，点击率提升秘籍
- 标签优化建议，获取更多推荐流量
- 封面设计指导，提高完播率
- 数据统计分析，洞察内容趋势`,
    price: 9900,
    originalPrice: 14900,
    coverImage: null,
    features: [
      { icon: "📌", title: "爆款标题生成", desc: "点击率提升秘籍" },
      { icon: "🏷️", title: "标签优化建议", desc: "获取更多推荐流量" },
      { icon: "🖼️", title: "封面设计指导", desc: "提高完播率" },
      { icon: "📈", title: "数据统计分析", desc: "洞察内容趋势" },
    ],
    version: "1.0.0",
    status: "PUBLISHED",
  },
];

// 从 mockProducts 中提取所有唯一分类
export const productCategories = Array.from(
  new Set(mockProducts.map((p) => p.category).filter(Boolean))
);

// 分类中文标签映射
export const categoryLabels: Record<string, string> = {
  video: "短视频",
  code: "代码开发",
  operation: "运营推广",
  design: "设计创意",
  business: "商业办公",
};

// 格式化价格（分 → 元）
export function formatPrice(price: number): string {
  return `¥${(price / 100).toFixed(2).replace(/\.00$/, "")}`;
}
