import { useEffect, useState } from "react";
import { API_BASE } from "../api";
import type { Phase, SensorData, SensorResponse } from "../types";

const API_URL = `${API_BASE}/sensors`;
const REFRESH_MS = 5000;

export function useSensors() {
  const [data, setData] = useState<SensorData | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    const ctrl = new AbortController();

    const load = async () => {
      try {
        const res = await fetch(API_URL, { signal: ctrl.signal });
        // Backend lama: 404 = belum ada data, bukan error fatal.
        if (res.status === 404) {
          setData(null);
          setPhase("empty");
          return;
        }
        if (!res.ok) throw new Error(`Server error (status ${res.status})`);
        const json = (await res.json()) as SensorResponse;
        setData(json.data);
        setPhase("ok");
      } catch (err) {
        if (ctrl.signal.aborted) return;
        console.error("Gagal terhubung ke server:", err);
        setPhase("server_error"); // data terakhir dipertahankan, tapi tidak lagi dianggap live
      }
    };

    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      ctrl.abort();
      clearInterval(id);
    };
  }, []);

  return { data, phase };
}
