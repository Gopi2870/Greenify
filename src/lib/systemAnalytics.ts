import type { WasteReportRecord } from "@/services/reports";

export interface CategoryBreakdownItem {
  category: string;
  count: number;
}

export function computeCategoryBreakdown(
  reports: Pick<WasteReportRecord, "category">[]
): CategoryBreakdownItem[] {
  const counts = new Map<string, number>();
  for (const r of reports) {
    counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}

export function computeResolutionRate(
  reports: Pick<WasteReportRecord, "status">[]
): number {
  if (reports.length === 0) return 0;
  const resolved = reports.filter(
    (r) => r.status === "cleaned" || r.status === "verified"
  ).length;
  return Math.round((resolved / reports.length) * 100);
}
