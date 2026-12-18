import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";
import type { WasteReportRecord } from "@/services/reports";

export async function getIncomingReportQueue(): Promise<WasteReportRecord[]> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        in: (col: string, vals: string[]) => {
          order: (col: string, opts: { ascending: boolean }) => Promise<{
            data: WasteReportRecord[] | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
  })
    .from("waste_reports")
    .select("*")
    .in("status", ["submitted", "under_review"])
    .order("created_at", { ascending: true });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}

export async function getReportById(reportId: string): Promise<WasteReportRecord> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: string) => {
          single: () => Promise<{ data: WasteReportRecord | null; error: { message: string } | null }>;
        };
      };
    };
  })
    .from("waste_reports")
    .select("*")
    .eq("id", reportId)
    .single();

  if (error || !data) {
    throw new AppError(error?.message ?? "Report not found", "NOT_FOUND", 404, error);
  }

  return data;
}

export async function updateReportStatus(
  reportId: string,
  nextStatus: "approved" | "rejected"
): Promise<WasteReportRecord> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      update: (values: Record<string, unknown>) => {
        eq: (col: string, val: string) => {
          select: () => {
            single: () => Promise<{ data: WasteReportRecord | null; error: { message: string } | null }>;
          };
        };
      };
    };
  })
    .from("waste_reports")
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq("id", reportId)
    .select()
    .single();

  if (error || !data) {
    throw new AppError(error?.message ?? `Failed to mark report as ${nextStatus}`, "UNKNOWN_ERROR", undefined, error);
  }

  return data;
}

export function approveReport(reportId: string): Promise<WasteReportRecord> {
  return updateReportStatus(reportId, "approved");
}

export function rejectReport(reportId: string): Promise<WasteReportRecord> {
  return updateReportStatus(reportId, "rejected");
}

export async function assignWorkerToReport(
  reportId: string,
  workerId: string,
  priority = "medium"
): Promise<{ id: string }> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("Authentication required", "AUTH_ERROR", 401, userError);
  }

  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      insert: (values: Record<string, unknown>) => {
        select: (cols: string) => { single: () => Promise<{ data: { id: string } | null; error: { message: string } | null }> };
      };
    };
  })
    .from("cleanup_tasks")
    .insert({
      report_id: reportId,
      worker_id: workerId,
      assigned_by: userData.user.id,
      priority,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new AppError(error?.message ?? "Failed to assign worker", "UNKNOWN_ERROR", undefined, error);
  }

  return data;
}

export interface VerificationRecord {
  id: string;
  report_id: string;
  mediator_id: string;
  decision: "approved" | "rejected";
  rejection_reason: string | null;
  notes: string | null;
  created_at: string;
}

export async function getVerificationHistory(): Promise<VerificationRecord[]> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        order: (col: string, opts: { ascending: boolean }) => Promise<{
          data: VerificationRecord[] | null;
          error: { message: string } | null;
        }>;
      };
    };
  })
    .from("report_verifications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}
