import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export interface ChartPoint {
  t: number;
  v: number | null;
  fault: string | null;
}

interface Props {
  points: ChartPoint[];
  /** Jarak normal antar titik (ms); selisih lebih besar dianggap data bolong dan garis diputus. */
  stepMs: number;
  color: string;
  label: string;
  format: (v: number) => string;
  formatTime: (t: number) => string;
  formatTick: (t: number) => string;
}

// Koordinat viewBox; SVG diskalakan ke lebar kontainer.
const W = 280;
const H = 150;
const X0 = 34;
const X1 = W - 10;
const Y0 = 10;
const Y1 = H - 26;

function niceTicks(min: number, max: number, count = 3): number[] {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(6)));
  return ticks;
}

export function LineChart({ points, stepMs, color, label, format, formatTime, formatTick }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const vals = points.flatMap((p) => (p.v === null ? [] : [p.v]));
  if (vals.length === 0) return <div className="chart-empty">Tidak ada pembacaan {label.toLowerCase()} di rentang ini</div>;

  const ticks = niceTicks(Math.min(...vals), Math.max(...vals));
  const lo = ticks[0]!;
  const hi = ticks[ticks.length - 1]!;
  const t0 = points[0]!.t;
  const t1 = points[points.length - 1]!.t;
  const x = (t: number) => (t1 === t0 ? (X0 + X1) / 2 : X0 + ((t - t0) / (t1 - t0)) * (X1 - X0));
  const y = (v: number) => Y1 - ((v - lo) / (hi - lo)) * (Y1 - Y0);

  // Garis diputus pada nilai null dan pada bucket yang hilang
  const segs: { t: number; v: number }[][] = [];
  let cur: { t: number; v: number }[] = [];
  let prevT = -Infinity;
  for (const p of points) {
    if (p.v === null || p.t - prevT > stepMs * 1.5) {
      if (cur.length) segs.push(cur);
      cur = [];
    }
    if (p.v !== null) cur.push({ t: p.t, v: p.v });
    prevT = p.t;
  }
  if (cur.length) segs.push(cur);

  const linePath = (s: { t: number; v: number }[]) =>
    s.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join("");

  const last = segs[segs.length - 1]!.at(-1)!;

  const nearest = (vx: number) => {
    let best = 0;
    points.forEach((p, i) => {
      if (Math.abs(x(p.t) - vx) < Math.abs(x(points[best]!.t) - vx)) best = i;
    });
    return best;
  };

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = svgRef.current!.getBoundingClientRect();
    setHover(nearest(((e.clientX - r.left) * W) / r.width));
  };

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step) {
      e.preventDefault();
      setHover((h) => Math.min(points.length - 1, Math.max(0, (h ?? points.length) + step)));
    } else if (e.key === "Escape") setHover(null);
  };

  const hp = hover === null ? null : points[hover]!;
  const hx = hp ? x(hp.t) : 0;
  const tickIdx = [...new Set([0, Math.floor((points.length - 1) / 2), points.length - 1])];

  return (
    <div
      className="chart"
      tabIndex={0}
      onKeyDown={onKey}
      onBlur={() => setHover(null)}
      aria-label={`Grafik ${label}. Panah kiri/kanan untuk membaca tiap titik.`}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-hidden="true"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((v) => (
          <g key={v}>
            <line className="chart-grid" x1={X0} x2={X1} y1={y(v)} y2={y(v)} />
            <text className="chart-axis" x={X0 - 6} y={y(v)} textAnchor="end" dominantBaseline="middle">
              {v.toLocaleString("id-ID")}
            </text>
          </g>
        ))}

        {tickIdx.map((i, k) => (
          <text
            key={i}
            className="chart-axis"
            x={x(points[i]!.t)}
            y={H - 4}
            textAnchor={tickIdx.length === 1 ? "middle" : k === 0 ? "start" : k === tickIdx.length - 1 ? "end" : "middle"}
          >
            {formatTick(points[i]!.t)}
          </text>
        ))}

        {points.map((p) => p.fault && <circle key={p.t} className="chart-fault" cx={x(p.t)} cy={Y1 + 7} r={2.5} />)}

        {segs.map((s) => (
          <g key={s[0]!.t}>
            <path d={`${linePath(s)}L${x(s.at(-1)!.t)},${Y1}L${x(s[0]!.t)},${Y1}Z`} fill={color} opacity={0.1} />
            <path d={linePath(s)} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            {s.length === 1 && <circle cx={x(s[0]!.t)} cy={y(s[0]!.v)} r={2} fill={color} />}
          </g>
        ))}

        {hp ? (
          <>
            <line className="chart-cross" x1={hx} x2={hx} y1={Y0} y2={Y1} />
            {hp.v !== null && <circle className="chart-dot" cx={hx} cy={y(hp.v)} r={4} fill={color} />}
          </>
        ) : (
          <circle className="chart-dot" cx={x(last.t)} cy={y(last.v)} r={4} fill={color} />
        )}
      </svg>

      {hp && (
        <div className="chart-tip" style={{ left: `${(hx / W) * 100}%`, transform: `translateX(-${(hx / W) * 100}%)` }}>
          <div className="tip-val">
            <span className="tip-key" style={{ background: color }}></span>
            {hp.v === null ? "Tidak terbaca" : format(hp.v)}
          </div>
          <div className="tip-time">{formatTime(hp.t)}</div>
          {hp.fault && (
            <div className="tip-fault">
              <i className="ti ti-alert-triangle"></i>
              {hp.fault}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
