import { describe, expect, it } from "vitest";
import { computeWorkerProductivity } from "../workerProductivity";

describe("computeWorkerProductivity", () => {
  it("computes completion rate and counts", () => {
    const summary = computeWorkerProductivity([
      { status: "completed" },
      { status: "completed" },
      { status: "in_progress" },
      { status: "missed" },
    ]);
    expect(summary).toEqual({
      totalAssigned: 4,
      completedCount: 2,
      missedCount: 1,
      inProgressCount: 1,
      completionRatePercent: 50,
    });
  });
});
