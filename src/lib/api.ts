import type { DashboardResponse, StatusResponse, Alert } from "@/types/api";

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

export async function fetchDashboard(): Promise<DashboardResponse> {
  const res = await fetch("/api/dashboard");
  if (!res.ok) throw new Error("Failed to fetch dashboard data");
  return res.json();
}

export async function fetchAlerts(): Promise<{ alerts: Alert[] }> {
  const res = await fetch("/api/alerts");
  if (!res.ok) throw new Error("Failed to fetch alerts");
  return res.json();
}

export async function fetchAlert(id: string): Promise<Alert> {
  const res = await fetch(`/api/alerts/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error(`Alert '${id}' not found`);
  return res.json();
}
