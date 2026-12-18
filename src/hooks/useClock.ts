import { useEffect, useState } from "react";

const hhmm = () =>
  new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false }).replace(".", ":");

// Jam status bar (HP), bukan jam sensor
export function useClock() {
  const [time, setTime] = useState(hhmm);
  useEffect(() => {
    const id = setInterval(() => setTime(hhmm()), 30000);
    return () => clearInterval(id);
  }, []);
  return time;
}
