export type SubscriptionTier = "free" | "green_plus" | "eco_pro";

export interface SubscriptionBenefits {
  monthlyReportLimit: number;
  prioritySupport: boolean;
  rewardMultiplier: number;
}

export const SUBSCRIPTION_BENEFITS: Record<SubscriptionTier, SubscriptionBenefits> = {
  free: {
    monthlyReportLimit: 20,
    prioritySupport: false,
    rewardMultiplier: 1,
  },
  green_plus: {
    monthlyReportLimit: 100,
    prioritySupport: true,
    rewardMultiplier: 1.25,
  },
  eco_pro: {
    monthlyReportLimit: Number.POSITIVE_INFINITY,
    prioritySupport: true,
    rewardMultiplier: 1.5,
  },
};

export function canSubmitMoreReports(tier: SubscriptionTier, currentMonthCount: number): boolean {
  return currentMonthCount < SUBSCRIPTION_BENEFITS[tier].monthlyReportLimit;
}
