import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";
import type { RegionZone } from "@/lib/geo";

export interface RegionRecord extends RegionZone {
  code: string;
  is_active: boolean;
}

export async function getActiveRegions(): Promise<RegionRecord[]> {
  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: boolean) => Promise<{
          data: RegionRecord[] | null;
          error: { message: string } | null;
        }>;
      };
    };
  })
    .from("regions")
    .select("id, name, code, min_lat, max_lat, min_lon, max_lon, is_active")
    .eq("is_active", true);

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}
