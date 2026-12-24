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

// Titik embun lebih mencerminkan rasa gerah daripada RH saja
export const dewNote = (dp: number) =>
  dp < 10 ? "Udara kering"
  : dp < 16 ? "Nyaman"
  : dp < 19 ? "Mulai terasa lembap"
  : dp < 22 ? "Gerah"
  : "Sangat gerah";

// Nilai null (gagal dibaca) dilewati, tidak dianggap 0
export const roomLevel = (t: number | null, h: number | null, ppm: number | null): Level => {
  const over = (v: number | null, max: number) => v !== null && v > max;
  if (over(t, 32) || over(ppm, 15000) || over(h, 80)) return "bad";
  if (over(t, 29) || over(ppm, 5000) || over(h, 70)) return "warn";
  return "good";
};

export const LEVEL_VIEW: Record<Level, { icon: string; title: string; desc: string }> = {
  good: { icon: "ti-mood-happy", title: "Kondisi Ruangan Baik", desc: "Semua parameter dalam batas normal." },
  warn: { icon: "ti-mood-neutral", title: "Cukup Baik", desc: "Ada satu parameter yang perlu diperhatikan." },
  bad: { icon: "ti-mood-sad", title: "Perlu Perhatian", desc: "Beberapa parameter di luar batas ideal." },
};
