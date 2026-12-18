import { useQuery } from "@tanstack/react-query";
import { getMyReports } from "@/services/reports";

export const REPORT_QUERY_KEYS = {
  myReports: ["reports", "mine"] as const,
};

export function useMyReports() {
  return useQuery({
    queryKey: REPORT_QUERY_KEYS.myReports,
    queryFn: getMyReports,
  });
}
