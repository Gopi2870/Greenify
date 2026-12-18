import { describe, expect, it } from "vitest";
import { computeCategoryBreakdown, computeResolutionRate } from "../systemAnalytics";

describe("systemAnalytics", () => {
  it("computes category breakdown sorted by count", () => {
    const res = computeCategoryBreakdown([
      { category: "plastic" },
      { category: "organic" },
      { category: "plastic" },
    ]);
    expect(res).toEqual([
      { category: "plastic", count: 2 },
      { category: "organic", count: 1 },
    ]);
  });

  it("computes resolution rate", () => {
    expect(
      computeResolutionRate([
        { status: "verified" },
        { status: "cleaned" },
        { status: "submitted" },
        { status: "assigned" },
      ])
    ).toBe(50);
  });
});
