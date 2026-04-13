// 开发者等级枚举
export enum DeveloperTier {
  BRONZE = "BRONZE",
  SILVER = "SILVER",
  GOLD = "GOLD",
  PLATINUM = "PLATINUM",
}

// 等级对应的中文标签
const tierLabels: Record<DeveloperTier, string> = {
  [DeveloperTier.BRONZE]: "铜牌开发者",
  [DeveloperTier.SILVER]: "银牌开发者",
  [DeveloperTier.GOLD]: "金牌开发者",
  [DeveloperTier.PLATINUM]: "白金开发者",
};

// 等级对应的 Tailwind 颜色类（文字）
const tierColors: Record<DeveloperTier, string> = {
  [DeveloperTier.BRONZE]: "text-amber-700",
  [DeveloperTier.SILVER]: "text-gray-600",
  [DeveloperTier.GOLD]: "text-yellow-600",
  [DeveloperTier.PLATINUM]: "text-purple-600",
};

// 等级对应的背景颜色
const tierBgColors: Record<DeveloperTier, string> = {
  [DeveloperTier.BRONZE]: "bg-amber-100",
  [DeveloperTier.SILVER]: "bg-gray-200",
  [DeveloperTier.GOLD]: "bg-yellow-100",
  [DeveloperTier.PLATINUM]: "bg-purple-100",
};

// 等级阈值（基于积分）
const TIER_THRESHOLDS = [
  { tier: DeveloperTier.PLATINUM, minScore: 20000 },
  { tier: DeveloperTier.GOLD, minScore: 5000 },
  { tier: DeveloperTier.SILVER, minScore: 1000 },
  { tier: DeveloperTier.BRONZE, minScore: 0 },
];

const TIER_ORDER = [
  DeveloperTier.BRONZE,
  DeveloperTier.SILVER,
  DeveloperTier.GOLD,
  DeveloperTier.PLATINUM,
];

/**
 * 计算开发者等级
 * 评分公式：salesCount * 10 + reviewCount * 50
 *
 * 等级划分：
 * - BRONZE:   0 - 999
 * - SILVER:   1000 - 4999
 * - GOLD:     5000 - 19999
 * - PLATINUM: 20000+
 */
export function calculateTier(
  salesCount: number,
  reviewCount: number
): DeveloperTier {
  const score = salesCount * 10 + reviewCount * 50;

  for (const { tier, minScore } of TIER_THRESHOLDS) {
    if (score >= minScore) {
      return tier;
    }
  }

  return DeveloperTier.BRONZE;
}

/**
 * 获取等级的中文标签
 */
export function getTierLabel(tier: DeveloperTier | string | null | undefined): string {
  if (!tier) return "铜牌开发者";
  return tierLabels[tier as DeveloperTier] ?? "铜牌开发者";
}

/**
 * 获取等级对应的 Tailwind 颜色类（文字）
 */
export function getTierColor(tier: DeveloperTier | string | null | undefined): string {
  if (!tier) return tierColors[DeveloperTier.BRONZE];
  return tierColors[tier as DeveloperTier] ?? tierColors[DeveloperTier.BRONZE];
}

/**
 * 获取等级对应的背景颜色 class
 */
export function getTierBgColor(tier: DeveloperTier | string | null | undefined): string {
  if (!tier) return tierBgColors[DeveloperTier.BRONZE];
  return tierBgColors[tier as DeveloperTier] ?? tierBgColors[DeveloperTier.BRONZE];
}

/**
 * 获取到下一等级的进度信息
 */
export function getTierProgress(
  salesCount: number,
  reviewCount: number
): {
  currentTier: DeveloperTier;
  nextTier: DeveloperTier | null;
  currentMin: number;
  nextMin: number;
  progress: number;
  remaining: number;
} {
  const score = salesCount * 10 + reviewCount * 50;
  const currentTier = calculateTier(salesCount, reviewCount);
  const currentIndex = TIER_ORDER.indexOf(currentTier);
  const nextTier =
    currentIndex < TIER_ORDER.length - 1 ? TIER_ORDER[currentIndex + 1] : null;

  // 找到当前等级阈值
  const currentThreshold = TIER_THRESHOLDS.find((t) => t.tier === currentTier);
  const currentMin = currentThreshold?.minScore ?? 0;

  if (!nextTier) {
    return {
      currentTier,
      nextTier: null,
      currentMin,
      nextMin: currentMin,
      progress: 100,
      remaining: 0,
    };
  }

  const nextThreshold = TIER_THRESHOLDS.find((t) => t.tier === nextTier);
  const nextMin = nextThreshold?.minScore ?? 0;
  const range = nextMin - currentMin;
  const progress = Math.min(100, Math.round(((score - currentMin) / range) * 100));
  const remaining = Math.max(0, nextMin - score);

  return {
    currentTier,
    nextTier,
    currentMin,
    nextMin,
    progress,
    remaining,
  };
}
