import type { ReportStatus } from "@/services/reports";

export interface ReportStatusMeta {
  label: string;
  progress: number;
  isTerminal: boolean;
}

export const REPORT_STATUS_META: Record<ReportStatus, ReportStatusMeta> = {
  submitted: { label: "Submitted", progress: 15, isTerminal: false },
  under_review: { label: "Under Review", progress: 30, isTerminal: false },
  approved: { label: "Approved", progress: 45, isTerminal: false },
  rejected: { label: "Rejected", progress: 100, isTerminal: true },
  assigned: { label: "Worker Assigned", progress: 60, isTerminal: false },
  in_progress: { label: "Cleanup In Progress", progress: 75, isTerminal: false },
  cleaned: { label: "Cleaned", progress: 90, isTerminal: false },
  verified: { label: "Verified", progress: 100, isTerminal: true },
  cancelled: { label: "Cancelled", progress: 100, isTerminal: true },
};

const ALLOWED_TRANSITIONS: Record<ReportStatus, ReportStatus[]> = {
  submitted: ["under_review", "cancelled"],
  under_review: ["approved", "rejected"],
  approved: ["assigned"],
  rejected: [],
  assigned: ["in_progress"],
  in_progress: ["cleaned"],
  cleaned: ["verified"],
  verified: [],
  cancelled: [],
};

export function canTransitionReportStatus(from: ReportStatus, to: ReportStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function canEditReport(status: ReportStatus): boolean {
  return status === "submitted";
}

export function canCancelReport(status: ReportStatus): boolean {
  return status === "submitted" || status === "under_review";
}
