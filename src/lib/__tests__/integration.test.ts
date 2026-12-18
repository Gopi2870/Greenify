import { describe, expect, it } from "vitest";
import { canTransitionReportStatus } from "../reportStatus";
import { classifyReportPriority } from "../priority";
import { computeRewardPointsForCategory, isEligibleForReward } from "../rewardRules";
import { buildOperationalSummary } from "../systemAnalytics";

describe("Greenify end-to-end domain integration", () => {
  it("flows from report submission through verification and reward eligibility", () => {
    expect(classifyReportPriority("hazardous")).toBe("critical");
    expect(canTransitionReportStatus("submitted", "under_review")).toBe(true);
    expect(canTransitionReportStatus("under_review", "approved")).toBe(true);
    expect(canTransitionReportStatus("approved", "assigned")).toBe(true);
    expect(canTransitionReportStatus("assigned", "in_progress")).toBe(true);
    expect(canTransitionReportStatus("in_progress", "cleaned")).toBe(true);
    expect(canTransitionReportStatus("cleaned", "verified")).toBe(true);
    expect(isEligibleForReward("verified")).toBe(true);
    expect(computeRewardPointsForCategory("hazardous")).toBe(50);
  });

  it("summarizes operational metrics across mixed report statuses", () => {
    const summary = buildOperationalSummary([
      { category: "plastic", status: "verified" },
      { category: "plastic", status: "submitted" },
      { category: "organic", status: "cleaned" },
    ]);
    expect(summary).toEqual({
      totalReports: 3,
      resolutionRatePercent: 67,
      topCategory: "plastic",
    });
  });
});
