import { useCallback, useEffect, useState } from "react";
import { getLogs } from "../api";
import type { LogsPage, SensorLog } from "../types";

export interface Range {
  label: string;
  hours: number;
  /** Lebar bucket, format durasi backend (mis. "15m", "1h"). */
  interval: string;
}

// Tiap rentang sekitar 24–28 bucket: cukup rapat untuk grafik 280px, tetap di bawah page_size default (50).
export const RANGES: Range[] = [
  { label: "6 jam", hours: 6, interval: "15m" },
  { label: "24 jam", hours: 24, interval: "1h" },
  { label: "7 hari", hours: 24 * 7, interval: "6h" },
];

const BUCKET_REFRESH_MS = 60_000;

/** Rata-rata per bucket untuk grafik; dimuat ulang tiap menit. */
export function useLogBuckets(range: Range) {
  const [page, setPage] = useState<LogsPage | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    setPage(null);
    setError(false);

    const load = async () => {
      const to = new Date();
      const from = new Date(to.getTime() - range.hours * 3_600_000);
      try {
        const p = await getLogs(
          { interval: range.interval, order: "asc", from: from.toISOString(), to: to.toISOString() },
          ctrl.signal,
        );
        setPage(p);
        setError(false);
      } catch (err) {
        if (ctrl.signal.aborted) return;
        console.error("Gagal memuat riwayat:", err);
        setError(true); // data lama (bila ada) tetap ditampilkan
      }
    };

    load();
    const id = setInterval(load, BUCKET_REFRESH_MS);
    return () => {
      ctrl.abort();
      clearInterval(id);
    };
  }, [range]);

  return { page, error, loading: !page && !error };
}

/** Log mentah terbaru, bertahap per halaman ("Muat lagi"). */
export function useRecentLogs(pageSize = 20) {
  const [logs, setLogs] = useState<SensorLog[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    getLogs({ page, page_size: pageSize, order: "desc" }, ctrl.signal)
      .then((p) => {
        // Log baru bisa masuk di antara halaman sehingga baris bergeser; buang id ganda.
        setLogs((prev) => {
          const base = page === 1 ? [] : prev;
          const seen = new Set(base.map((l) => l.id));
          return [...base, ...p.logs.filter((l) => !seen.has(l.id))];
        });
        setTotalPages(p.pagination.total_pages);
        setError(false);
        setLoading(false);
      })
      .catch((err) => {
        if (ctrl.signal.aborted) return;
        console.error("Gagal memuat log:", err);
        setError(true);
        setLoading(false);
      });
    return () => ctrl.abort();
  }, [page, pageSize]);

  const loadMore = useCallback(() => setPage((p) => p + 1), []);

  return { logs, loading, error, hasMore: page < totalPages, loadMore };
}
