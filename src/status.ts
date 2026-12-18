import type { Level } from "./types";

export const tempNote = (t: number) =>
  t < 24 ? "Agak dingin, pertimbangkan jaket"
  : t > 30 ? "Cukup panas, ventilasi dianjurkan"
  : "Terasa nyaman untuk beraktivitas";

export const humNote = (h: number) =>
  h < 40 ? "Terlalu kering" : h > 70 ? "Terlalu lembap" : "Normal";

// Ambang disesuaikan untuk sensor gas MQ-series
export const aqiNote = (ppm: number) =>
  ppm < 1000 ? "Baik"
  : ppm < 5000 ? "Sedang"
  : ppm < 15000 ? "Kurang Baik"
  : "Tidak Sehat";

export const roomLevel = (t: number, h: number, ppm: number): Level => {
  if (t > 32 || ppm > 15000 || h > 80) return "bad";
  if (t > 29 || ppm > 5000 || h > 70) return "warn";
  return "good";
};

export const LEVEL_VIEW: Record<Level, { icon: string; title: string; desc: string }> = {
  good: { icon: "ti-mood-happy", title: "Kondisi Ruangan Baik", desc: "Semua parameter dalam batas normal." },
  warn: { icon: "ti-mood-neutral", title: "Cukup Baik", desc: "Ada satu parameter yang perlu diperhatikan." },
  bad: { icon: "ti-mood-sad", title: "Perlu Perhatian", desc: "Beberapa parameter di luar batas ideal." },
};
