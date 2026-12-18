import { useQuery } from "@tanstack/react-query";
import { getAssignedTasks } from "@/services/worker";

export const WORKER_QUERY_KEYS = {
  tasks: ["worker", "tasks"] as const,
};

export function useAssignedTasks() {
  return useQuery({
    queryKey: WORKER_QUERY_KEYS.tasks,
    queryFn: getAssignedTasks,
  });
}
