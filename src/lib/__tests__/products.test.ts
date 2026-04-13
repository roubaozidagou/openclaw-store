import { describe, it, expect } from "vitest";
import { formatPrice, mockProducts, productCategories, categoryLabels } from "../products";

describe("formatPrice", () => {
  it("整数金额（整元）不显示 .00", () => {
    expect(formatPrice(10000)).toBe("¥100");
    expect(formatPrice(9900)).toBe("¥99");
  });

  it("非整数金额正确显示两位小数", () => {
    expect(formatPrice(9950)).toBe("¥99.50");
    expect(formatPrice(9999)).toBe("¥99.99");
  });

  it("零元显示正确", () => {
    expect(formatPrice(0)).toBe("¥0");
  });

  it("单分价格显示正确", () => {
    expect(formatPrice(1)).toBe("¥0.01");
  });

  it("大金额显示正确", () => {
    expect(formatPrice(999999)).toBe("¥9999.99");
  });

  it("返回字符串类型", () => {
    const result = formatPrice(100);
    expect(typeof result).toBe("string");
  });
});

describe("mockProducts 数据完整性", () => {
  it("至少有 1 个产品", () => {
    expect(mockProducts.length).toBeGreaterThanOrEqual(1);
  });

  it("每个产品都有必需的字段", () => {
    for (const product of mockProducts) {
      expect(product.id).toBeDefined();
      expect(product.name).toBeDefined();
      expect(product.slug).toBeDefined();
      expect(product.price).toBeDefined();
      expect(product.description).toBeDefined();
      expect(product.status).toBeDefined();
      expect(typeof product.price).toBe("number");
      expect(product.price).toBeGreaterThan(0);
    }
  });

  it("每个产品的 id 格式以 prod_ 开头", () => {
    for (const product of mockProducts) {
      expect(product.id).toMatch(/^prod_\d+$/);
    }
  });

  it("每个产品的 status 为 PUBLISHED", () => {
    for (const product of mockProducts) {
      expect(product.status).toBe("PUBLISHED");
    }
  });

  it("每个产品都有 features 数组", () => {
    for (const product of mockProducts) {
      expect(Array.isArray(product.features)).toBe(true);
      expect(product.features.length).toBeGreaterThan(0);
    }
  });

  it("originalPrice 大于 price（有折扣）", () => {
    for (const product of mockProducts) {
      if (product.originalPrice) {
        expect(product.originalPrice).toBeGreaterThan(product.price);
      }
    }
  });

  it("productCategories 包含所有产品的分类", () => {
    for (const product of mockProducts) {
      if (product.category) {
        expect(productCategories).toContain(product.category);
      }
    }
  });

  it("categoryLabels 包含 video 和 operation", () => {
    expect(categoryLabels.video).toBe("短视频");
    expect(categoryLabels.operation).toBe("运营推广");
  });
});
