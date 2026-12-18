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

import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";

export async function getAssignedTasks(): Promise<CleanupTaskRecord[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("Authentication required", "AUTH_ERROR", 401, userError);
  }

  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: string) => {
          order: (col: string, opts: { ascending: boolean }) => Promise<{
            data: CleanupTaskRecord[] | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
  })
    .from("cleanup_tasks")
    .select("*")
    .eq("worker_id", userData.user.id)
    .order("assigned_at", { ascending: false });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}
