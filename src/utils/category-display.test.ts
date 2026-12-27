import { describe, expect, it } from "vitest";
import { categoryTypeLabel, unitForCategoryType } from "./category-display";

describe("category-display", () => {
  it("categoryTypeLabel trims whitespace", () => {
    expect(categoryTypeLabel("  Áo  ")).toBe("Áo");
    expect(categoryTypeLabel(null)).toBe("");
  });

  it("unitForCategoryType uses đôi for footwear categories", () => {
    expect(unitForCategoryType("Giày")).toBe("đôi");
    expect(unitForCategoryType("giay")).toBe("đôi");
    expect(unitForCategoryType("Áo")).toBe("cái");
  });
});