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
