import { LEVEL_VIEW, roomLevel } from "./status";
import type { Phase, SensorData, Tone } from "./types";

export interface Health {
  tone: Tone;
  /** Label singkat di badge. */
  badge: string;
  title: string;
  desc: string;
  icon: string;
  /** true hanya jika nilai sensor boleh tampil sebagai data live. */
  live: boolean;
}

const OFFLINE_REASON: Record<string, string> = {
  disconnected: "Koneksi device terputus, biasanya karena daya mati.",
  timeout: "Device tidak mengirim data melewati batas waktu.",
  no_data: "Device belum pernah mengirim data.",
};

/** updated_at zero-value dari Go berarti belum pernah ada pembacaan valid. */
export const hasReading = (d: SensorData | null): d is SensorData =>
  d !== null && !d.updated_at.startsWith("0001-");

export function describeHealth(phase: Phase, data: SensorData | null): Health {
  if (phase === "loading") {
    return { tone: "off", badge: "Memuat…", title: "Memuat data…", desc: "Mengambil data sensor.", icon: "ti-loader-2", live: false };
  }
  if (phase === "empty") {
    return { tone: "off", badge: "Belum ada data", title: "Belum ada data", desc: "Device belum mengirim data sensor.", icon: "ti-database-off", live: false };
  }
  if (phase === "server_error" || !data) {
    return { tone: "bad", badge: "Server bermasalah", title: "Gagal terhubung ke server", desc: "Akan dicoba lagi otomatis.", icon: "ti-cloud-off", live: false };
  }

  switch (data.status) {
    case "online": {
      const ppm = data.air_quality_ppm === null ? null : Math.round(data.air_quality_ppm);
      const tone = roomLevel(data.temperature, data.humidity, ppm);
      return { tone, badge: "Online", ...LEVEL_VIEW[tone], live: true };
    }
    case "fault":
      return { tone: "warn", badge: "Sensor bermasalah", title: "Sensor bermasalah", desc: data.reason || "Sensor error atau lepas.", icon: "ti-alert-triangle", live: false };
    default:
      return {
        tone: "bad",
        badge: "Offline",
        title: "Sensor offline",
        desc: OFFLINE_REASON[data.reason ?? ""] ?? (data.reason || "Sensor tidak terhubung."),
        icon: "ti-plug-connected-x",
        live: false,
      };
  }
}

/** "Terakhir terlihat …" dari last_seen; tanggal ditambahkan jika bukan hari ini. */
export function lastSeenText(lastSeen: string | null | undefined): string {
  if (!lastSeen) return "Belum pernah terlihat";
  const d = new Date(lastSeen);
  const sameDay = d.toDateString() === new Date().toDateString();
  return "Terakhir terlihat " + (sameDay ? d.toLocaleTimeString("id-ID") : d.toLocaleString("id-ID"));
}
