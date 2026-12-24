export const DASH = "--";

/** Angka gaya Indonesia (koma desimal); null/undefined jadi "--". */
export const fmt = (v: number | null | undefined, digits = 1) =>
  v == null ? DASH : v.toLocaleString("id-ID", { maximumFractionDigits: digits });
