import { useState } from "react";
import AnalyticsView from "../features/analytics/AnalyticsView";
import HistoryView from "../features/analytics/HistoryView";
import "../styles/rewards.css"; import "../styles/insights.css";
export default function Insights() {
  const [t, setT] = useState("a");
  return (
    <section className="stack">
      <h2>Insights</h2>
      <div className="row" role="tablist">{[["a", "Analytics"], ["h", "History"]].map(([id, n]) => <button key={id} role="tab" aria-selected={t === id} className={t === id ? "chip on" : "chip"} onClick={() => setT(id)}>{n}</button>)}</div>
      {t === "a" ? <AnalyticsView /> : <HistoryView />}
    </section>
  );
}
