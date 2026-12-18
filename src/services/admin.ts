import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";

export interface AdminOverviewStats {
  totalReports: number;
  pendingReports: number;
  completedTasks: number;
}

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const client = supabase as unknown as {
    from: (table: string) => {
      select: (cols: string, opts: { count: "exact"; head: boolean }) => Promise<{
        count: number | null;
        error: { message: string } | null;
      }>;
    };
  };

  const [reportsRes, tasksRes] = await Promise.all([
    client.from("waste_reports").select("id", { count: "exact", head: true }),
    client.from("cleanup_tasks").select("id", { count: "exact", head: true }),
  ]);

  if (reportsRes.error) {
    throw new AppError(reportsRes.error.message, "UNKNOWN_ERROR", undefined, reportsRes.error);
  }
  if (tasksRes.error) {
    throw new AppError(tasksRes.error.message, "UNKNOWN_ERROR", undefined, tasksRes.error);
  }

  return {
    totalReports: reportsRes.count ?? 0,
    pendingReports: 0,
    completedTasks: tasksRes.count ?? 0,
  };
}
