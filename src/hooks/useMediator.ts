import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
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

export function useRealtimeReports() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel("waste-reports-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "waste_reports" },
        () => {
          void queryClient.invalidateQueries({ queryKey: MEDIATOR_QUERY_KEYS.queue });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
