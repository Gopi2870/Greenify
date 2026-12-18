import { describe, expect, it } from "vitest";
import { buildRewardIdempotencyKey, computeRewardPointsForCategory, isEligibleForReward } from "../rewardRules";

describe("rewardRules", () => {
  it("checks reward eligibility", () => {
    expect(isEligibleForReward("verified")).toBe(true);
    expect(isEligibleForReward("submitted")).toBe(false);
  });

  it("computes deterministic idempotency key and category points", () => {
    expect(buildRewardIdempotencyKey("rep-123")).toBe("report_verified_rep-123");
    expect(computeRewardPointsForCategory("hazardous")).toBe(50);
  });
});
