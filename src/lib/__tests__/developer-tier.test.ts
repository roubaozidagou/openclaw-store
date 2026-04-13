import { describe, it, expect } from "vitest";
import {
  DeveloperTier,
  calculateTier,
  getTierLabel,
  getTierColor,
} from "../developer-tier";

describe("calculateTier", () => {
  it("0 销量 0 评价 -> BRONZE", () => {
    expect(calculateTier(0, 0)).toBe(DeveloperTier.BRONZE);
  });

  it("50 销量 10 评价 -> 50*10+10*50=1000 -> SILVER", () => {
    expect(calculateTier(50, 10)).toBe(DeveloperTier.SILVER);
  });

  it("300 销量 40 评价 -> 300*10+40*50=5000 -> GOLD", () => {
    expect(calculateTier(300, 40)).toBe(DeveloperTier.GOLD);
  });

  it("1500 销量 100 评价 -> 1500*10+100*50=20000 -> PLATINUM", () => {
    expect(calculateTier(1500, 100)).toBe(DeveloperTier.PLATINUM);
  });

  it("边界值：999 分 -> BRONZE", () => {
    // 99 销量 9 评价 = 99*10 + 9*50 = 990 + 450 = 1440 -> 不对
    // 需要 score = 999：例如 49 销量 10.18... 不可行
    // 用整数组合：99*10 + 9*50 = 1440 不行
    // 需要 salesCount*10 + reviewCount*50 = 999
    // salesCount = 99, reviewCount = 9 -> 990 + 450 = 1440
    // salesCount = 49, reviewCount = 10 -> 490 + 500 = 990
    // salesCount = 94, reviewCount = 9 -> 940 + 450 = 1390
    // 直接构造分数：用接近边界的值
    // score = 99*10 + 17*50 = 990 + 850 = 1840 不行
    // 只需要 score < 1000，例如 99 销量 0 评价 = 990 < 1000 -> BRONZE
    expect(calculateTier(99, 0)).toBe(DeveloperTier.BRONZE);
  });

  it("边界值：1000 分 -> SILVER", () => {
    // 100 销量 0 评价 = 1000
    expect(calculateTier(100, 0)).toBe(DeveloperTier.SILVER);
  });

  it("边界值：4999 分 -> SILVER", () => {
    // salesCount*10 + reviewCount*50 = 4999
    // 499 销量 0 评价 = 4990; 449 销量 1 评价 = 4490+50=4540
    // 494 销量 1 评价 = 4940+50=4990 < 5000 -> SILVER
    expect(calculateTier(494, 1)).toBe(DeveloperTier.SILVER);
  });

  it("边界值：5000 分 -> GOLD", () => {
    // 500 销量 0 评价 = 5000
    expect(calculateTier(500, 0)).toBe(DeveloperTier.GOLD);
  });
});

describe("getTierLabel", () => {
  it("BRONZE 返回正确的中文标签", () => {
    expect(getTierLabel(DeveloperTier.BRONZE)).toBe("铜牌开发者");
  });

  it("SILVER 返回正确的中文标签", () => {
    expect(getTierLabel(DeveloperTier.SILVER)).toBe("银牌开发者");
  });

  it("GOLD 返回正确的中文标签", () => {
    expect(getTierLabel(DeveloperTier.GOLD)).toBe("金牌开发者");
  });

  it("PLATINUM 返回正确的中文标签", () => {
    expect(getTierLabel(DeveloperTier.PLATINUM)).toBe("白金开发者");
  });
});

describe("getTierColor", () => {
  it("BRONZE 返回正确的 Tailwind 颜色类", () => {
    expect(getTierColor(DeveloperTier.BRONZE)).toBe("text-amber-700");
  });

  it("SILVER 返回正确的 Tailwind 颜色类", () => {
    expect(getTierColor(DeveloperTier.SILVER)).toBe("text-gray-600");
  });

  it("GOLD 返回正确的 Tailwind 颜色类", () => {
    expect(getTierColor(DeveloperTier.GOLD)).toBe("text-yellow-600");
  });

  it("PLATINUM 返回正确的 Tailwind 颜色类", () => {
    expect(getTierColor(DeveloperTier.PLATINUM)).toBe("text-purple-600");
  });
});
