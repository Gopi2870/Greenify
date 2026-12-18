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

import type { AccountStatus } from "@/lib/accountStatus";

export async function setAccountStatus(
  userId: string,
  status: AccountStatus,
  reason?: string
): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("Authentication required", "AUTH_ERROR", 401, userError);
  }

  const { error } = await (supabase as unknown as {
    from: (table: string) => {
      upsert: (values: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
    };
  })
    .from("account_status")
    .upsert({
      user_id: userId,
      status,
      reason: reason ?? null,
      updated_by: userData.user.id,
      updated_at: new Date().toISOString(),
    });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }
}

import type { UserRole } from "@/services/auth";

export async function assignUserRole(userId: string, role: UserRole): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("Authentication required", "AUTH_ERROR", 401, userError);
  }

  const { error } = await (supabase as unknown as {
    from: (table: string) => {
      upsert: (values: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
    };
  })
    .from("user_roles")
    .upsert({
      user_id: userId,
      role,
      assigned_by: userData.user.id,
    });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }
}

export interface UserRoleEntry {
  user_id: string;
  role: UserRole;
  created_at: string;
}

export async function getUsersByRole(role: UserRole): Promise<UserRoleEntry[]> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: string) => Promise<{
          data: UserRoleEntry[] | null;
          error: { message: string } | null;
        }>;
      };
    };
  })
    .from("user_roles")
    .select("user_id, role, created_at")
    .eq("role", role);

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}

import type { CleanupTaskRecord } from "@/services/worker";

export async function getAllCleanupTasks(): Promise<CleanupTaskRecord[]> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        order: (col: string, opts: { ascending: boolean }) => Promise<{
          data: CleanupTaskRecord[] | null;
          error: { message: string } | null;
        }>;
      };
    };
  })
    .from("cleanup_tasks")
    .select("*")
    .order("assigned_at", { ascending: false });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}

import type { ReportPriority } from "@/lib/priority";

export async function escalateReportPriority(
  reportId: string,
  priority: ReportPriority
): Promise<void> {
  const { error } = await (supabase as unknown as {
    from: (table: string) => {
      update: (values: Record<string, unknown>) => {
        eq: (col: string, val: string) => Promise<{ error: { message: string } | null }>;
      };
    };
  })
    .from("waste_reports")
    .update({ priority, updated_at: new Date().toISOString() })
    .eq("id", reportId);

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }
}

export async function recordAuditLog(
  action: string,
  entityType: string,
  entityId?: string,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("Authentication required", "AUTH_ERROR", 401, userError);
  }

  const { error } = await (supabase as unknown as {
    from: (table: string) => {
      insert: (values: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
    };
  })
    .from("audit_logs")
    .insert({
      actor_id: userData.user.id,
      action,
      entity_type: entityType,
      entity_id: entityId ?? null,
      metadata,
    });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }
}
