import type { VerificationRecord } from "@/services/mediator";

export interface MediatorMetrics {
  totalReviewed: number;
  approvedCount: number;
  rejectedCount: number;
  approvalRatePercent: number;
}

export function computeMediatorMetrics(
  records: Pick<VerificationRecord, "decision">[]
): MediatorMetrics {
  const totalReviewed = records.length;
  const approvedCount = records.filter((r) => r.decision === "approved").length;
  const rejectedCount = records.filter((r) => r.decision === "rejected").length;
  const approvalRatePercent =
    totalReviewed === 0 ? 0 : Math.round((approvedCount / totalReviewed) * 100);

  return {
    totalReviewed,
    approvedCount,
    rejectedCount,
    approvalRatePercent,
  };
}
