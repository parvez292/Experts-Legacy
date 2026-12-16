import { useState } from "react";
import FriendsPanel from "../features/friends/FriendsPanel";
import Leaderboard from "../features/leaderboard/Leaderboard";
import "../styles/rewards.css";
export default function Social() {
  const [t, setT] = useState("board");
  return (
    <section className="stack">
      <div className="row" role="tablist">{[["board", "Leaderboard"], ["friends", "Friends"]].map(([id, n]) =>
        <button key={id} role="tab" aria-selected={t === id} className={t === id ? "chip on" : "chip"} onClick={() => setT(id)}>{n}</button>)}</div>
      {t === "board" ? <Leaderboard /> : <FriendsPanel />}
    </section>
  );
}
