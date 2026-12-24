import type { ApiResponse, LogsPage } from "./types";

export const API_BASE = "https://api-envimonitor.abiyyucakra.my.id";

export async function getLogs(params: Record<string, string | number>, signal?: AbortSignal): Promise<LogsPage> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const res = await fetch(`${API_BASE}/sensors/logs?${qs}`, { signal });
  if (!res.ok) throw new Error(`Server error (status ${res.status})`);
  return ((await res.json()) as ApiResponse<LogsPage>).data;
}
