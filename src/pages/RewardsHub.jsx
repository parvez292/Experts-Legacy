import { useState } from "react";
import Rewards from "./Rewards"; import Shop from "./Shop";
import "../styles/rewards.css";
export default function RewardsHub() {
  const [t, setT] = useState("r");
  return (
    <section className="stack">
      <div className="row" role="tablist">{[["r", "Rewards"], ["s", "Avatar shop"]].map(([id, n]) => <button key={id} role="tab" aria-selected={t === id} className={t === id ? "chip on" : "chip"} onClick={() => setT(id)}>{n}</button>)}</div>
      {t === "r" ? <Rewards /> : <Shop />}
    </section>
  );
}
