import { BottomNav } from "./components/BottomNav";
import { describeHealth, hasReading, lastSeenText } from "./health";
import { useClock } from "./hooks/useClock";
import { useSensors } from "./hooks/useSensors";
import { useTheme } from "./hooks/useTheme";
import { aqiNote, dewNote, humNote, tempNote } from "./status";

const DASH = "--";
const fmt = (v: number | undefined) =>
  v === undefined ? DASH : v.toLocaleString("id-ID", { maximumFractionDigits: 1 });

export function App() {
  const clock = useClock();
  const { data, phase } = useSensors();
  const { theme, toggle } = useTheme();

  const health = describeHealth(phase, data);
  const reading = hasReading(data) ? data : null;

  // null (gagal dibaca) dan undefined (backend lama) sama-sama tampil sebagai "--"
  const t = reading?.temperature ?? undefined;
  const h = reading?.humidity ?? undefined;
  const ppm = reading?.air_quality_ppm == null ? undefined : Math.round(reading.air_quality_ppm);
  const dp = reading?.dew_point ?? undefined;
  const ah = reading?.absolute_humidity ?? undefined;

  // Nilai yang tidak live tetap tampil (abu-abu) bila pernah ada pembacaan; catatan saran disembunyikan.
  const note = <T,>(v: T | undefined, live: (v: T) => string) =>
    !reading ? "Belum ada pembacaan"
    : v === undefined ? "Gagal dibaca"
    : health.live ? live(v)
    : "Nilai terakhir, bukan data live";

  const subtitle = health.live && reading
    ? "Sensor aktif · diperbarui " + new Date(reading.updated_at).toLocaleTimeString("id-ID")
    : health.badge;

  const showLastSeen = !health.live && phase === "ok";

  return (
    <div className="phone">
      <div className="sbar">
        <span>{clock}</span>
        <div className="sbar-icons">
          <i className="ti ti-wifi"></i>
          <i className="ti ti-battery-2"></i>
        </div>
      </div>

      <div className={`screen${health.live ? "" : " stale"}`}>
        <div className="title-row">
          <div className="page-title">Ruangan Saya</div>
          <button
            type="button"
            className="theme-btn"
            onClick={toggle}
            aria-label={theme === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
            title={theme === "dark" ? "Mode terang" : "Mode gelap"}
          >
            <i className={`ti ${theme === "dark" ? "ti-sun" : "ti-moon"}`}></i>
          </button>
        </div>
        <div className="page-sub">
          <span className={`live-dot dot-${health.tone}${health.live ? " live" : ""}`}></span>
          <span className={`badge badge-${health.tone}`}>{subtitle}</span>
        </div>

        <div className="main-card">
          <div className="main-label">
            <i className="ti ti-temperature"></i>Suhu
          </div>
          <div>
            <span className="main-val">{fmt(t)}</span>
            <span className="main-unit">°C</span>
          </div>
          <div className="main-note">{note(t, tempNote)}</div>
        </div>

        <div className="row2">
          <div className="small-card sc-hum">
            <div className="sc-label hum-lbl">
              <i className="ti ti-droplet"></i>Humidity
            </div>
            <div>
              <span className="sc-val hum-val">{fmt(h)}</span>
              <span className="sc-unit hum-val">%</span>
            </div>
            <div className="sc-note hum-note">{note(h, humNote)}</div>
          </div>
          <div className="small-card sc-aqi">
            <div className="sc-label aqi-lbl">
              <i className="ti ti-leaf"></i>Udara
            </div>
            <div>
              <span className="sc-val aqi-val" style={{ fontSize: 22 }}>
                {ppm === undefined ? DASH : ppm.toLocaleString("id-ID")}
              </span>
              <span className="sc-unit aqi-val"> ppm</span>
            </div>
            <div className="sc-note aqi-note">{note(ppm, aqiNote)}</div>
          </div>
        </div>

        <div className="row2">
          <div className="small-card sc-extra">
            <div className="sc-label extra-lbl">
              <i className="ti ti-droplets"></i>Titik Embun
            </div>
            <div>
              <span className="sc-val extra-val" style={{ fontSize: 22 }}>{fmt(dp)}</span>
              <span className="sc-unit extra-val">°C</span>
            </div>
            <div className="sc-note extra-note">{note(dp, dewNote)}</div>
          </div>
          <div className="small-card sc-extra">
            <div className="sc-label extra-lbl">
              <i className="ti ti-cloud"></i>Kelembapan Abs.
            </div>
            <div>
              <span className="sc-val extra-val" style={{ fontSize: 22 }}>{fmt(ah)}</span>
              <span className="sc-unit extra-val"> g/m³</span>
            </div>
            <div className="sc-note extra-note">{note(ah, () => "Uap air per m³ udara")}</div>
          </div>
        </div>

        <div className="status-card">
          <div className={`status-icon si-${health.tone}`}>
            <i className={`ti ${health.icon}`}></i>
          </div>
          <div>
            <div className="status-title">{health.title}</div>
            <div className="status-text">{health.desc}</div>
            {showLastSeen && <div className="status-text last-seen">{lastSeenText(data?.last_seen)}</div>}
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}
