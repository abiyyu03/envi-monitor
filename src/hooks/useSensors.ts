import { useEffect, useState } from "react";
import type { SensorData, SensorResponse } from "../types";

const API_URL = "https://api-envimonitor.abiyyucakra.my.id/sensors";
const REFRESH_MS = 5000;

export function useSensors() {
  const [data, setData] = useState<SensorData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();

    const load = async () => {
      try {
        const res = await fetch(API_URL, { signal: ctrl.signal });
        if (!res.ok) throw new Error(`Gagal mengambil data (status ${res.status})`);
        const json = (await res.json()) as SensorResponse;
        setData(json.data);
        setError(false);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        console.error("Terjadi kesalahan:", err);
        setError(true);
      }
    };

    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      ctrl.abort();
      clearInterval(id);
    };
  }, []);

  return { data, error };
}
