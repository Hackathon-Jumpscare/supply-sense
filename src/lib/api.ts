import type { DashboardResponse, StatusResponse, Alert } from "@/types/api";
import {
  dashboardTitle,
  dashboardSubtitle,
  metricsData,
  quarterlyChartData,
  disruptionQuarter,
  timelineEvents,
  overallRiskScore,
  overallRiskLabel,
  riskBars,
  actionItems,
  alerts as mockAlerts,
} from "@/data/mockData";

function getFallbackDashboardData(): DashboardResponse {
  return {
    title: dashboardTitle,
    subtitle: dashboardSubtitle,
    metrics: metricsData,
    quarterlyChart: {
      data: quarterlyChartData,
      disruptionQuarter,
    },
    timeline: timelineEvents,
    risk: {
      overallScore: overallRiskScore,
      overallLabel: overallRiskLabel,
      bars: riskBars,
    },
    actions: actionItems,
    alerts: mockAlerts,
  };
}

function logFallback(endpoint: string, error: unknown): void {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(
    `[api] Failed to load AI analysed JSON from ${endpoint}: ${reason}. Falling back to src/data/mockData.ts`,
  );
}

export async function uploadCsv(file: File): Promise<{ status: string; hash: string; message: string }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Upload failed (${res.status})`);
  }
  return res.json();
}

export async function fetchStatus(): Promise<StatusResponse> {
  const res = await fetch("/api/status");
  if (!res.ok) throw new Error("Failed to fetch status");
  return res.json();
}

export async function fetchDashboard(): Promise<DashboardResponse & { _usingFallback?: boolean }> {
  try {
    const res = await fetch("/api/dashboard");
    if (!res.ok) {
      throw new Error(`Failed to fetch dashboard data (${res.status})`);
    }

    try {
      return await res.json();
    } catch (jsonError) {
      logFallback("/api/dashboard", jsonError);
      return { ...getFallbackDashboardData(), _usingFallback: true };
    }
  } catch (fetchError) {
    logFallback("/api/dashboard", fetchError);
    return { ...getFallbackDashboardData(), _usingFallback: true };
  }
}

export async function fetchAlerts(): Promise<{ alerts: Alert[] }> {
  try {
    const res = await fetch("/api/alerts");
    if (!res.ok) {
      throw new Error(`Failed to fetch alerts (${res.status})`);
    }

    try {
      return await res.json();
    } catch (jsonError) {
      logFallback("/api/alerts", jsonError);
      return { alerts: mockAlerts };
    }
  } catch (fetchError) {
    logFallback("/api/alerts", fetchError);
    return { alerts: mockAlerts };
  }
}

export async function fetchAlert(id: string): Promise<Alert> {
  try {
    const res = await fetch(`/api/alerts/${encodeURIComponent(id)}`);
    if (!res.ok) {
      throw new Error(`Alert '${id}' not found (${res.status})`);
    }

    try {
      return await res.json();
    } catch (jsonError) {
      logFallback(`/api/alerts/${id}`, jsonError);
    }
  } catch (fetchError) {
    logFallback(`/api/alerts/${id}`, fetchError);
  }

  const fallbackAlert = mockAlerts.find((alert) => alert.id === id);
  if (fallbackAlert) return fallbackAlert;

  throw new Error(`Alert '${id}' not found in fallback mockData`);
}
