import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";
import { wasteReportSchema, type WasteReportInput } from "@/lib/validations";

export type ReportStatus =
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "assigned"
  | "in_progress"
  | "cleaned"
  | "verified"
  | "cancelled";

export interface WasteReportRecord {
  id: string;
  reporter_id: string;
  title: string;
  description: string;
  category: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  photo_urls: string[];
  status: ReportStatus;
  priority: string;
  created_at: string;
  updated_at: string;
}

export async function submitWasteReport(
  input: WasteReportInput,
  photoUrls: string[] = []
): Promise<WasteReportRecord> {
  const parsed = wasteReportSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError(parsed.error.issues[0]?.message ?? "Invalid report data", "VALIDATION_ERROR");
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("You must be signed in to submit a report", "AUTH_ERROR", 401, userError);
  }

  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      insert: (values: Record<string, unknown>) => {
        select: () => { single: () => Promise<{ data: WasteReportRecord | null; error: { message: string } | null }> };
      };
    };
  })
    .from("waste_reports")
    .insert({
      reporter_id: userData.user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      address: parsed.data.address,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
      photo_urls: photoUrls,
    })
    .select()
    .single();

  if (error || !data) {
    throw new AppError(error?.message ?? "Failed to submit waste report", "UNKNOWN_ERROR", undefined, error);
  }

  return data;
}

export async function getMyReports(): Promise<WasteReportRecord[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("You must be signed in to view your reports", "AUTH_ERROR", 401, userError);
  }

  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: string) => {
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
    .eq("reporter_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}
