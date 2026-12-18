import { AppError } from "@/lib/errors";

export type AccountStatus = "active" | "suspended";

export function assertAccountActive(status: AccountStatus, reason?: string | null): void {
  if (status === "suspended") {
    throw new AppError(
      reason ? `Account suspended: ${reason}` : "Your account has been suspended. Contact support.",
      "PERMISSION_DENIED",
      403
    );
  }
}
