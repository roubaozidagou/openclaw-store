import { DeveloperTier } from "./developer-tier";

/**
 * 平台抽成费率（按开发者等级）
 * BRONZE:   30% 平台 / 70% 开发者
 * SILVER:   20% 平台 / 80% 开发者
 * GOLD:     10% 平台 / 90% 开发者
 * PLATINUM:  5% 平台 / 95% 开发者
 */
export const TIER_PLATFORM_FEE_RATES: Record<DeveloperTier, number> = {
  [DeveloperTier.BRONZE]: 0.30,
  [DeveloperTier.SILVER]: 0.20,
  [DeveloperTier.GOLD]: 0.10,
  [DeveloperTier.PLATINUM]: 0.05,
};

/**
 * 获取指定等级的平台抽成费率
 * 未知/null/undefined 默认为 BRONZE (30%)
 */
export function getPlatformFeeRate(
  tier: DeveloperTier | string | null | undefined
): number {
  if (!tier) return TIER_PLATFORM_FEE_RATES[DeveloperTier.BRONZE];
  return (
    TIER_PLATFORM_FEE_RATES[tier as DeveloperTier] ??
    TIER_PLATFORM_FEE_RATES[DeveloperTier.BRONZE]
  );
}

/**
 * 计算订单的平台抽成和开发者分成
 * 输入输出单位相同（分/cent）
 * 保证 platformFee + developerShare === amount
 */
export function calculateCommission(
  amount: number,
  tier: DeveloperTier | string | null | undefined
): { platformFee: number; developerShare: number } {
  const rate = getPlatformFeeRate(tier);
  const platformFee = Math.round(amount * rate);
  const developerShare = amount - platformFee;
  return { platformFee, developerShare };
}
