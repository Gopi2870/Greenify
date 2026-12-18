import type { ReportStatus } from "@/services/reports";
import type { WasteCategory } from "@/lib/validations";

const CATEGORY_POINTS: Record<WasteCategory, number> = {
  plastic: 25,
  organic: 20,
  electronic: 40,
  hazardous: 50,
  construction: 30,
  mixed: 15,
};

export function isEligibleForReward(status: ReportStatus): boolean {
  return status === "verified";
}

export function computeRewardPointsForCategory(category: WasteCategory): number {
  return CATEGORY_POINTS[category] ?? 15;
}

export function buildRewardIdempotencyKey(reportId: string): string {
  return `report_verified_${reportId}`;
}

export interface RewardCatalogItem {
  id: string;
  name: string;
  pointsCost: number;
}

export function canRedeemPoints(balance: number, cost: number): boolean {
  return balance >= cost && cost > 0;
}
