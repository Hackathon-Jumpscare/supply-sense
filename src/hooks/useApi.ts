import { useQuery, useQueryClient, QueryClient } from "@tanstack/react-query";
import { fetchDashboard, fetchAlerts, fetchAlert } from "@/lib/api";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboard,
    retry: 1,
  });
}

export function useAlerts() {
  return useQuery({
    queryKey: ["alerts"],
    queryFn: fetchAlerts,
    select: (data) => data.alerts,
  });
}

export function useAlert(alertId: string) {
  return useQuery({
    queryKey: ["alert", alertId],
    queryFn: () => fetchAlert(alertId),
    enabled: !!alertId,
  });
}

let _queryClient: QueryClient | null = null;

export function setQueryClient(client: QueryClient) {
  _queryClient = client;
}

export function invalidateDashboardQueries() {
  if (!_queryClient) return;
  _queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  _queryClient.invalidateQueries({ queryKey: ["alerts"] });
}
