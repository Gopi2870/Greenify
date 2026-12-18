import { describe, expect, it } from "vitest";
import { computeMediatorMetrics } from "../mediatorAnalytics";

describe("computeMediatorMetrics", () => {
  it("handles empty verification list", () => {
    expect(computeMediatorMetrics([])).toEqual({
      totalReviewed: 0,
      approvedCount: 0,
      rejectedCount: 0,
      approvalRatePercent: 0,
    });
  });

  it("computes approval rate accurately", () => {
    const metrics = computeMediatorMetrics([
      { decision: "approved" },
      { decision: "approved" },
      { decision: "rejected" },
      { decision: "approved" },
    ]);
    expect(metrics).toEqual({
      totalReviewed: 4,
      approvedCount: 3,
      rejectedCount: 1,
      approvalRatePercent: 75,
    });
  });
});
