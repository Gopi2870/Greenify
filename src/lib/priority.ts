import { WASTE_CATEGORY_META } from "@/lib/wasteCategories";
import type { WasteCategory } from "@/lib/validations";

export type ReportPriority = "low" | "medium" | "high" | "critical";

export const PRIORITY_SLA_HOURS: Record<ReportPriority, number> = {
  critical: 4,
  high: 12,
  medium: 24,
  low: 72,
};

export function classifyReportPriority(category: WasteCategory): ReportPriority {
  return WASTE_CATEGORY_META[category].defaultPriority;
}
