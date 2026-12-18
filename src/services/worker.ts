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

export async function updateTaskStatus(
  taskId: string,
  status: CleanupTaskStatus,
  notes?: string
): Promise<CleanupTaskRecord> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      update: (values: Record<string, unknown>) => {
        eq: (col: string, val: string) => {
          select: () => {
            single: () => Promise<{ data: CleanupTaskRecord | null; error: { message: string } | null }>;
          };
        };
      };
    };
  })
    .from("cleanup_tasks")
    .update({
      status,
      ...(notes !== undefined ? { notes } : {}),
      ...(status === "completed" ? { completed_at: new Date().toISOString() } : {}),
    })
    .eq("id", taskId)
    .select()
    .single();

  if (error || !data) {
    throw new AppError(error?.message ?? "Failed to update task status", "UNKNOWN_ERROR", undefined, error);
  }

  return data;
}

export function acceptTask(taskId: string): Promise<CleanupTaskRecord> {
  return updateTaskStatus(taskId, "accepted");
}

export function reportMissedTask(taskId: string, reason: string): Promise<CleanupTaskRecord> {
  return updateTaskStatus(taskId, "missed", reason);
}

export const WORKER_TASK_PROGRESS: Record<CleanupTaskStatus, number> = {
  assigned: 20,
  accepted: 45,
  in_progress: 75,
  completed: 100,
  missed: 100,
};

export function startTask(taskId: string): Promise<CleanupTaskRecord> {
  return updateTaskStatus(taskId, "in_progress");
}

export async function submitBeforePhoto(taskId: string, photoUrl: string): Promise<CleanupTaskRecord> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      update: (values: Record<string, unknown>) => {
        eq: (col: string, val: string) => {
          select: () => {
            single: () => Promise<{ data: CleanupTaskRecord | null; error: { message: string } | null }>;
          };
        };
      };
    };
  })
    .from("cleanup_tasks")
    .update({ before_photo_url: photoUrl })
    .eq("id", taskId)
    .select()
    .single();

  if (error || !data) {
    throw new AppError(error?.message ?? "Failed to save before-cleanup photo", "UNKNOWN_ERROR", undefined, error);
  }

  return data;
}

export async function submitAfterPhoto(taskId: string, photoUrl: string): Promise<CleanupTaskRecord> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      update: (values: Record<string, unknown>) => {
        eq: (col: string, val: string) => {
          select: () => {
            single: () => Promise<{ data: CleanupTaskRecord | null; error: { message: string } | null }>;
          };
        };
      };
    };
  })
    .from("cleanup_tasks")
    .update({ after_photo_url: photoUrl })
    .eq("id", taskId)
    .select()
    .single();

  if (error || !data) {
    throw new AppError(error?.message ?? "Failed to save after-cleanup photo", "UNKNOWN_ERROR", undefined, error);
  }

  return data;
}

export function canCompleteTask(task: Pick<CleanupTaskRecord, "before_photo_url" | "after_photo_url">): boolean {
  return Boolean(task.before_photo_url && task.after_photo_url);
}

export async function completeTask(
  task: Pick<CleanupTaskRecord, "id" | "before_photo_url" | "after_photo_url">,
  notes?: string
): Promise<CleanupTaskRecord> {
  if (!canCompleteTask(task)) {
    throw new AppError(
      "Both before-cleanup and after-cleanup photos are required to complete a task.",
      "VALIDATION_ERROR"
    );
  }
  return updateTaskStatus(task.id, "completed", notes);
}
