import { BottomNav } from "./components/BottomNav";
import { describeHealth, hasReading, lastSeenText } from "./health";
import { useClock } from "./hooks/useClock";
import { useSensors } from "./hooks/useSensors";
import { useTheme } from "./hooks/useTheme";
import { aqiNote, humNote, tempNote } from "./status";

const DASH = "--";

export function App() {
  const clock = useClock();
  const { data, phase } = useSensors();
  const { theme, toggle } = useTheme();

  const health = describeHealth(phase, data);
  const reading = hasReading(data) ? data : null;

  const t = reading?.temperature;
  const h = reading?.humidity;
  const ppm = reading ? Math.round(reading.air_quality_ppm) : undefined;

  // Nilai yang tidak live tetap tampil (abu-abu) bila pernah ada pembacaan; catatan saran disembunyikan.
  const note = (live: string | undefined) =>
    !reading ? "Belum ada pembacaan" : health.live ? live : "Nilai terakhir, bukan data live";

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
            <span className="main-val">{t ?? DASH}</span>
            <span className="main-unit">°C</span>
          </div>
          <div className="main-note">{note(t === undefined ? undefined : tempNote(t))}</div>
        </div>

        <div className="row2">
          <div className="small-card sc-hum">
            <div className="sc-label hum-lbl">
              <i className="ti ti-droplet"></i>Humidity
            </div>
            <div>
              <span className="sc-val hum-val">{h ?? DASH}</span>
              <span className="sc-unit hum-val">%</span>
            </div>
            <div className="sc-note hum-note">{note(h === undefined ? undefined : humNote(h))}</div>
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
            <div className="sc-note aqi-note">{note(ppm === undefined ? undefined : aqiNote(ppm))}</div>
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
