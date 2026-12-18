import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";

export interface NotificationRecord {
  id: string;
  user_id: string;
  title: string;
  body: string;
  category: string;
  is_read: boolean;
  created_at: string;
}

export async function getMyNotifications(): Promise<NotificationRecord[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("Authentication required", "AUTH_ERROR", 401, userError);
  }

  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: string) => {
          order: (col: string, opts: { ascending: boolean }) => Promise<{
            data: NotificationRecord[] | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
  })
    .from("notifications")
    .select("*")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}

import type { ReportStatus } from "@/services/reports";

export function buildReportStatusNotification(reportTitle: string, status: ReportStatus): {
  title: string;
  body: string;
} {
  return {
    title: `Report "${reportTitle}" updated`,
    body: `Your waste report status is now: ${status.replace("_", " ")}.`,
  };
}

export function buildWorkerAssignmentNotification(taskId: string, priority: string): {
  title: string;
  body: string;
} {
  return {
    title: "New cleanup task assigned",
    body: `Task ${taskId.slice(0, 8)} has been assigned to you with ${priority} priority.`,
  };
}

export interface NotificationPreferences {
  inApp: boolean;
  email: boolean;
  reportUpdates: boolean;
  rewardAlerts: boolean;
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  inApp: true,
  email: true,
  reportUpdates: true,
  rewardAlerts: true,
};
