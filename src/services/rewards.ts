import { supabase } from "@/integrations/supabase/client";
import { AppError } from "@/lib/errors";

export interface RewardTransactionRecord {
  id: string;
  user_id: string;
  report_id: string | null;
  points: number;
  transaction_type: "earn" | "redeem" | "adjustment";
  idempotency_key: string | null;
  description: string;
  created_at: string;
}

export function computePointsBalance(transactions: Pick<RewardTransactionRecord, "points">[]): number {
  return transactions.reduce((sum, tx) => sum + tx.points, 0);
}

export async function getMyRewardTransactions(): Promise<RewardTransactionRecord[]> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    throw new AppError("Authentication required", "AUTH_ERROR", 401, userError);
  }

  const { data, error } = await (supabase as unknown as {
    from: (table: string) => {
      select: (cols: string) => {
        eq: (col: string, val: string) => {
          order: (col: string, opts: { ascending: boolean }) => Promise<{
            data: RewardTransactionRecord[] | null;
            error: { message: string } | null;
          }>;
        };
      };
    };
  })
    .from("reward_transactions")
    .select("*")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new AppError(error.message, "UNKNOWN_ERROR", undefined, error);
  }

  return data ?? [];
}
