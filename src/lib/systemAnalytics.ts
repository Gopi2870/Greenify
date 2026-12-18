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

export interface DailyTrendPoint {
  date: string;
  count: number;
}

export function computeHotspotTrends(
  reports: Pick<WasteReportRecord, "created_at">[]
): DailyTrendPoint[] {
  const byDate = new Map<string, number>();
  for (const r of reports) {
    const day = r.created_at.slice(0, 10);
    byDate.set(day, (byDate.get(day) ?? 0) + 1);
  }
  return Array.from(byDate.entries())
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export interface OperationalSummary {
  totalReports: number;
  resolutionRatePercent: number;
  topCategory: string | null;
}

export function buildOperationalSummary(
  reports: Pick<WasteReportRecord, "category" | "status">[]
): OperationalSummary {
  const breakdown = computeCategoryBreakdown(reports);
  return {
    totalReports: reports.length,
    resolutionRatePercent: computeResolutionRate(reports),
    topCategory: breakdown[0]?.category ?? null,
  };
}
