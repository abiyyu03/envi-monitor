import { useState } from "react";
import { LineChart } from "../components/LineChart";
import { PageHeader } from "../components/PageHeader";
import { fmt } from "../format";
import { RANGES, useLogBuckets, useRecentLogs } from "../hooks/useLogs";
import type { SensorLog } from "../types";

type MetricKey = "temperature" | "humidity" | "air_quality_ppm" | "dew_point";

const METRICS: { key: MetricKey; label: string; unit: string; digits: number; color: string }[] = [
  { key: "temperature", label: "Suhu", unit: " °C", digits: 1, color: "var(--temp-fg)" },
  { key: "humidity", label: "Humidity", unit: "%", digits: 1, color: "var(--good-fg)" },
  { key: "air_quality_ppm", label: "Udara", unit: " ppm", digits: 0, color: "var(--warn-fg)" },
  { key: "dew_point", label: "Embun", unit: " °C", digits: 1, color: "var(--dew-fg)" },
];

const hm = (t: number) => new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
const dayHm = (t: number) =>
  new Date(t).toLocaleString("id-ID", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const day = (t: number) => new Date(t).toLocaleDateString("id-ID", { weekday: "short", day: "numeric" });
const logTime = (s: string) =>
  new Date(s).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });

export function HistoryScreen() {
  const [rangeIdx, setRangeIdx] = useState(1);
  const [metricIdx, setMetricIdx] = useState(0);
  const range = RANGES[rangeIdx]!;
  const metric = METRICS[metricIdx]!;
  const buckets = useLogBuckets(range);

  const logs = buckets.page?.logs ?? [];
  const stepMs = (buckets.page?.interval_seconds ?? 3600) * 1000;
  const points = logs.map((l) => ({ t: Date.parse(l.recorded_at), v: l[metric.key], fault: l.fault }));
  const vals = points.flatMap((p) => (p.v === null ? [] : [p.v]));
  const show = (v: number) => fmt(v, metric.digits) + metric.unit;
  const faults = points.filter((p) => p.fault).length;

  return (
    <div>
      <PageHeader title="Riwayat" />
      <div className="page-sub">Rata-rata per {range.interval.replace("m", " menit").replace("h", " jam")}</div>

      <div className="chips" role="group" aria-label="Rentang waktu">
        {RANGES.map((r, i) => (
          <button key={r.label} type="button" className={`chip${i === rangeIdx ? " on" : ""}`} aria-pressed={i === rangeIdx} onClick={() => setRangeIdx(i)}>
            {r.label}
          </button>
        ))}
      </div>
      <div className="chips" role="group" aria-label="Parameter">
        {METRICS.map((m, i) => (
          <button key={m.key} type="button" className={`chip${i === metricIdx ? " on" : ""}`} aria-pressed={i === metricIdx} onClick={() => setMetricIdx(i)}>
            {m.label}
          </button>
        ))}
      </div>

      <section className="hist-card">
        {buckets.loading ? (
          <div className="chart-empty">Memuat riwayat…</div>
        ) : !buckets.page ? (
          <div className="chart-empty">Gagal memuat riwayat. Akan dicoba lagi otomatis.</div>
        ) : logs.length === 0 ? (
          <div className="chart-empty">Belum ada data di rentang ini.</div>
        ) : (
          <>
            <div className="stats">
              <Stat label="Terendah" value={vals.length ? show(Math.min(...vals)) : "--"} />
              <Stat label="Rata-rata" value={vals.length ? show(vals.reduce((a, b) => a + b, 0) / vals.length) : "--"} />
              <Stat label="Tertinggi" value={vals.length ? show(Math.max(...vals)) : "--"} />
            </div>
            <LineChart
              points={points}
              stepMs={stepMs}
              color={metric.color}
              label={metric.label}
              format={show}
              formatTime={(t) => `${dayHm(t)}–${hm(t + stepMs)}`}
              formatTick={range.hours <= 24 ? hm : day}
            />
            {faults > 0 && (
              <div className="hist-note">
                <span className="fault-dot"></span>
                {faults} periode ada pembacaan sensor yang gagal
              </div>
            )}
            {buckets.error && <div className="hist-note">Gagal memperbarui, menampilkan data terakhir.</div>}
            <details className="hist-table">
              <summary>Lihat sebagai tabel</summary>
              <table>
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>{metric.label}</th>
                    <th>Sampel</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l, i) => (
                    <tr key={l.recorded_at}>
                      <td>{range.hours <= 24 ? hm(points[i]!.t) : dayHm(points[i]!.t)}</td>
                      <td>
                        {fmt(l[metric.key], metric.digits)}
                        {l.fault && <i className="ti ti-alert-triangle fault-ico" title={l.fault} aria-label={l.fault}></i>}
                      </td>
                      <td>{l.samples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </section>

      <RecentLogs />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <div className="stat-val">{value}</div>
      <div className="stat-lbl">{label}</div>
    </div>
  );
}

function RecentLogs() {
  const { logs, page, totalPages, loading, error, goTo } = useRecentLogs();

  return (
    <section className="logs">
      <h2 className="section-title">Log terbaru</h2>
      {logs.length === 0 ? (
        <div className="chart-empty">{loading ? "Memuat…" : error ? "Gagal memuat log." : "Belum ada log."}</div>
      ) : (
        <ul className={`log-list${loading ? " loading" : ""}`} aria-busy={loading}>
          {logs.map((l) => (
            <LogRow key={l.id ?? l.recorded_at} log={l} />
          ))}
        </ul>
      )}
      {error && logs.length > 0 && <div className="hist-note">Gagal memuat halaman ini, menampilkan halaman sebelumnya.</div>}
      {totalPages > 1 && (
        <div className="pager">
          <button type="button" className="pager-btn" disabled={loading || page <= 1} onClick={() => goTo(page - 1)} aria-label="Halaman sebelumnya">
            <i className="ti ti-chevron-left"></i>
          </button>
          <span className="pager-info">
            Hal {page.toLocaleString("id-ID")} / {totalPages.toLocaleString("id-ID")}
          </span>
          <button type="button" className="pager-btn" disabled={loading || page >= totalPages} onClick={() => goTo(page + 1)} aria-label="Halaman berikutnya">
            <i className="ti ti-chevron-right"></i>
          </button>
        </div>
      )}
    </section>
  );
}

function LogRow({ log }: { log: SensorLog }) {
  return (
    <li className="log-row">
      <div className="log-time">{logTime(log.recorded_at)}</div>
      <div className="log-vals">
        {fmt(log.temperature)} °C · {fmt(log.humidity)}% · {fmt(log.air_quality_ppm, 0)} ppm
      </div>
      {log.fault && (
        <div className="log-fault">
          <i className="ti ti-alert-triangle"></i>
          {log.fault}
        </div>
      )}
    </li>
  );
}
