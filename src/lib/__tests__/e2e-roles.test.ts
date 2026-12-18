import { describe, expect, it } from "vitest";
import { getDefaultRouteForRole, isRoleAtLeast } from "../roles";
import { canCancelReport, canEditReport } from "../reportStatus";
import { computeMediatorMetrics } from "../mediatorAnalytics";
import { computeWorkerProductivity } from "../workerProductivity";
import { canSubmitMoreReports } from "../subscriptions";

describe("All four user roles E2E workflows", () => {
  it("supports Citizen portal rules", () => {
    expect(getDefaultRouteForRole("citizen")).toBe("/dashboard");
    expect(canEditReport("submitted")).toBe(true);
    expect(canCancelReport("under_review")).toBe(true);
    expect(canSubmitMoreReports("free", 5)).toBe(true);
  });

  it("supports Mediator console rules", () => {
    expect(getDefaultRouteForRole("mediator")).toBe("/mediator");
    expect(isRoleAtLeast("mediator", "worker")).toBe(true);
    expect(computeMediatorMetrics([{ decision: "approved" }]).approvalRatePercent).toBe(100);
  });

  it("supports Municipal Worker dashboard rules", () => {
    expect(getDefaultRouteForRole("worker")).toBe("/vmc-worker");
    expect(computeWorkerProductivity([{ status: "completed" }]).completionRatePercent).toBe(100);
  });

  it("supports Administrator control center rules", () => {
    expect(getDefaultRouteForRole("admin")).toBe("/admin");
    expect(isRoleAtLeast("admin", "mediator")).toBe(true);
  });
});
