export type SensorStatus = "online" | "fault" | "offline";

export interface SensorData {
  /** null = sensor gagal membaca nilai ini (status biasanya "fault"). */
  temperature: number | null;
  humidity: number | null;
  air_quality_ppm: number | null;
  /** Titik embun (°C), dihitung backend dari suhu + RH; null jika salah satunya null. Opsional untuk backend lama. */
  dew_point?: number | null;
  /** Kelembapan absolut (g/m³), dihitung dari suhu + RH; null jika salah satunya null. Opsional untuk backend lama. */
  absolute_humidity?: number | null;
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

/** Envelope semua response API. */
export interface ApiResponse<T> {
  message: string;
  status: number;
  data: T;
  error?: string | null;
}

/** Satu baris log. Mode mentah punya id; mode bucket (interval) tidak, dan samples = total pesan di bucket. */
export interface SensorLog {
  id?: number;
  recorded_at: string;
  temperature: number | null;
  humidity: number | null;
  air_quality_ppm: number | null;
  dew_point: number | null;
  absolute_humidity: number | null;
  samples: number;
  /** Teks fault bila ada pembacaan gagal di baris/bucket ini. */
  fault: string | null;
}

export interface LogsPage {
  from: string;
  to: string;
  /** null = baris mentah; angka = lebar bucket rata-rata. */
  interval_seconds: number | null;
  /** Selalu array, [] bila kosong. */
  logs: SensorLog[];
  pagination: { page: number; page_size: number; total_items: number; total_pages: number };
}
