import { BottomNav } from "./components/BottomNav";
import { useClock } from "./hooks/useClock";
import { useSensors } from "./hooks/useSensors";
import { LEVEL_VIEW, aqiNote, humNote, roomLevel, tempNote } from "./status";

export function App() {
  const clock = useClock();
  const { data, error } = useSensors();

  const t = data?.temperature ?? 0;
  const h = data?.humidity ?? 0;
  const ppm = data ? Math.round(data.air_quality_ppm) : 0;
  const level = LEVEL_VIEW[roomLevel(t, h, ppm)];

  const subtitle = error
    ? "Gagal memuat data sensor"
    : data
      ? "Sensor aktif · diperbarui " + new Date(data.updated_at).toLocaleTimeString("id-ID")
      : "Sensor aktif · diperbarui baru saja";

  return (
    <div className="phone">
      <div className="sbar">
        <span>{clock}</span>
        <div className="sbar-icons">
          <i className="ti ti-wifi"></i>
          <i className="ti ti-battery-2"></i>
        </div>
      </div>

      <div className="screen">
        <div className="page-title">Ruangan Saya</div>
        <div className="page-sub">
          <span className="live-dot"></span>
          <span>{subtitle}</span>
        </div>

        <div className="main-card">
          <div className="main-label">
            <i className="ti ti-temperature"></i>Suhu
          </div>
          <div>
            <span className="main-val">{t}</span>
            <span className="main-unit">°C</span>
          </div>
          <div className="main-note">{tempNote(t)}</div>
        </div>

        <div className="row2">
          <div className="small-card sc-hum">
            <div className="sc-label hum-lbl">
              <i className="ti ti-droplet"></i>Humidity
            </div>
            <div>
              <span className="sc-val hum-val">{h}</span>
              <span className="sc-unit hum-val">%</span>
            </div>
            <div className="sc-note hum-note">{humNote(h)}</div>
          </div>
          <div className="small-card sc-aqi">
            <div className="sc-label aqi-lbl">
              <i className="ti ti-leaf"></i>Udara
            </div>
            <div>
              <span className="sc-val aqi-val" style={{ fontSize: 22 }}>
                {ppm.toLocaleString("id-ID")}
              </span>
              <span className="sc-unit aqi-val"> ppm</span>
            </div>
            <div className="sc-note aqi-note">{aqiNote(ppm)}</div>
          </div>
        </div>

        <div className="status-card">
          <div className={`status-icon si-${roomLevel(t, h, ppm)}`}>
            <i className={`ti ${level.icon}`}></i>
          </div>
          <div>
            <div className="status-title">{level.title}</div>
            <div className="status-text">{level.desc}</div>
          </div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}
