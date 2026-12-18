export type CleanupTaskStatus = "assigned" | "accepted" | "in_progress" | "completed" | "missed";

export interface CleanupTaskRecord {
  id: string;
  report_id: string;
  worker_id: string;
  assigned_by: string;
  priority: string;
  status: CleanupTaskStatus;
  before_photo_url: string | null;
  after_photo_url: string | null;
  notes: string | null;
  assigned_at: string;
  completed_at: string | null;
}

export const WORKER_TASK_STATUS_LABELS: Record<CleanupTaskStatus, string> = {
  assigned: "Assigned",
  accepted: "Accepted",
  in_progress: "In Progress",
  completed: "Completed",
  missed: "Missed",
};
