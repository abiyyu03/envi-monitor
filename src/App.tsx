import { useState } from "react";
import { BottomNav, NAV_ITEMS } from "./components/BottomNav";
import { PageHeader } from "./components/PageHeader";
import { useClock } from "./hooks/useClock";
import { HistoryScreen } from "./screens/HistoryScreen";
import { HomeScreen } from "./screens/HomeScreen";

export function App() {
  const clock = useClock();
  const [tab, setTab] = useState(0);

  return (
    <div className="phone">
      <div className="sbar">
        <span>{clock}</span>
        <div className="sbar-icons">
          <i className="ti ti-wifi"></i>
          <i className="ti ti-battery-2"></i>
        </div>
      </div>

      {/* key: ganti tab = posisi scroll kembali ke atas */}
      <div className="screen" key={tab}>
        {tab === 0 ? (
          <HomeScreen />
        ) : tab === 1 ? (
          <HistoryScreen />
        ) : (
          <>
            <PageHeader title={NAV_ITEMS[tab]!.label} />
            <div className="placeholder">Belum tersedia.</div>
          </>
        )}
      </div>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
