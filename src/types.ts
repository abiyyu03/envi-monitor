export type SensorStatus = "online" | "fault" | "offline";

export interface SensorData {
  temperature: number;
  humidity: number;
  air_quality_ppm: number;
  /** Waktu pembacaan valid terakhir. "0001-01-01T00:00:00Z" = belum pernah ada. */
  updated_at: string;
  /** Status sensor (teks). Bukan kode HTTP di level atas respons. */
  status: SensorStatus;
  /** Penjelasan saat status bukan online; kosong/tidak ada saat online. */
  reason?: string;
  /** Waktu terakhir device mengirim pesan apa pun; null = belum pernah. */
  last_seen: string | null;
}

export interface SensorResponse {
  data: SensorData;
}

export type Level = "good" | "warn" | "bad";

/** Tone tampilan; "off" = abu-abu netral (belum ada data / memuat). */
export type Tone = Level | "off";

/** Kondisi pengambilan data dari server (terpisah dari status sensor). */
export type Phase = "loading" | "ok" | "empty" | "server_error";
