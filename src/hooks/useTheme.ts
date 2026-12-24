import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

const KEY = "theme";
const media = () => window.matchMedia("(prefers-color-scheme: dark)");

const stored = (): Theme | null => {
  const v = localStorage.getItem(KEY);
  return v === "light" || v === "dark" ? v : null;
};

// Ikut tema sistem sampai user memilih sendiri; pilihan user disimpan di localStorage.
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => stored() ?? (media().matches ? "dark" : "light"));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const mq = media();
    const onChange = (e: MediaQueryListEvent) => {
      if (!stored()) setTheme(e.matches ? "dark" : "light");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    localStorage.setItem(KEY, next);
    setTheme(next);
  };

  return { theme, toggle };
}
