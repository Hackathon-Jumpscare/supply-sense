import { useQuery } from "@tanstack/react-query";
import { fetchDashboard, fetchAlerts, fetchAlert } from "@/lib/api";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboard,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useAlerts() {
  return useQuery({
    queryKey: ["alerts"],
    queryFn: fetchAlerts,
    select: (data) => data.alerts,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAlert(alertId: string) {
  return useQuery({
    queryKey: ["alert", alertId],
    queryFn: () => fetchAlert(alertId),
    enabled: !!alertId,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
