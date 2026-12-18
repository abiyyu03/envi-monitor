import { useState } from "react";

const ITEMS = [
  { icon: "ti-home", label: "Beranda" },
  { icon: "ti-chart-line", label: "Riwayat" },
  { icon: "ti-bell", label: "Notifikasi" },
  { icon: "ti-settings", label: "Pengaturan" },
];

export function BottomNav() {
  const [active, setActive] = useState(0);
  return (
    <div className="nav">
      {ITEMS.map((item, i) => (
        <div key={item.label} className={`ni${i === active ? " on" : ""}`} onClick={() => setActive(i)}>
          <i className={`ti ${item.icon}`}></i>
          <span>{item.label}</span>
          {i === active && <div className="ni-dot"></div>}
        </div>
      ))}
    </div>
  );
}
