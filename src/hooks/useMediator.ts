import { useQuery } from "@tanstack/react-query";
import { getIncomingReportQueue } from "@/services/mediator";

export const MEDIATOR_QUERY_KEYS = {
  queue: ["mediator", "queue"] as const,
};

export function useIncomingReportQueue() {
  return useQuery({
    queryKey: MEDIATOR_QUERY_KEYS.queue,
    queryFn: getIncomingReportQueue,
  });
}
