export const NAV_ITEMS = [
  { icon: "ti-home", label: "Beranda" },
  { icon: "ti-chart-line", label: "Riwayat" },
  { icon: "ti-bell", label: "Notifikasi" },
  { icon: "ti-settings", label: "Pengaturan" },
];

export function BottomNav({ active, onChange }: { active: number; onChange: (i: number) => void }) {
  return (
    <nav className="nav">
      {NAV_ITEMS.map((item, i) => (
        <button
          key={item.label}
          type="button"
          className={`ni${i === active ? " on" : ""}`}
          aria-current={i === active ? "page" : undefined}
          onClick={() => onChange(i)}
        >
          <i className={`ti ${item.icon}`}></i>
          <span>{item.label}</span>
          {i === active && <div className="ni-dot"></div>}
        </button>
      ))}
    </nav>
  );
}
