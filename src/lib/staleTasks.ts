import type { CleanupTaskRecord } from "@/services/worker";

export function findStaleTasks(
  tasks: Pick<CleanupTaskRecord, "id" | "status" | "assigned_at">[],
  staleHours = 24,
  nowMs = Date.now()
): Pick<CleanupTaskRecord, "id" | "status" | "assigned_at">[] {
  const cutoffMs = nowMs - staleHours * 60 * 60 * 1000;
  return tasks.filter(
    (t) =>
      (t.status === "assigned" || t.status === "accepted") &&
      new Date(t.assigned_at).getTime() < cutoffMs
  );
}
