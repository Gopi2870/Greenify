import type { CleanupTaskRecord } from "@/services/worker";

export interface WorkerProductivitySummary {
  totalAssigned: number;
  completedCount: number;
  missedCount: number;
  inProgressCount: number;
  completionRatePercent: number;
}

export function computeWorkerProductivity(
  tasks: Pick<CleanupTaskRecord, "status">[]
): WorkerProductivitySummary {
  const totalAssigned = tasks.length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const missedCount = tasks.filter((t) => t.status === "missed").length;
  const inProgressCount = tasks.filter(
    (t) => t.status === "accepted" || t.status === "in_progress"
  ).length;
  const completionRatePercent =
    totalAssigned === 0 ? 0 : Math.round((completedCount / totalAssigned) * 100);

  return {
    totalAssigned,
    completedCount,
    missedCount,
    inProgressCount,
    completionRatePercent,
  };
}
