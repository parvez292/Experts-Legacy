import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import FriendsPanel from "../features/friends/FriendsPanel";
import Leaderboard from "../features/leaderboard/Leaderboard";
import ChatPanel from "../features/chat/ChatPanel";
import GiftsPanel from "../features/gifts/GiftsPanel";
import Market from "../features/market/Market";
import BuddyPanel from "../features/buddy/BuddyPanel";
import "../styles/rewards.css";
const TABS = [["board", "Leaderboard"], ["friends", "Friends"], ["chat", "Chat"], ["gifts", "Gifts"], ["market", "Templates"], ["buddy", "Buddy"]];
export default function Social() {
  const { tab } = useParams(); const [t, setT] = useState(tab || "board"); useEffect(() => { if (tab) setT(tab); }, [tab]);
  return (
    <section className="stack">
      <div className="row scroll" role="tablist">{TABS.map(([id, n]) => <button key={id} role="tab" aria-selected={t === id} className={t === id ? "chip on" : "chip"} onClick={() => setT(id)}>{n}</button>)}</div>
      {t === "board" && <Leaderboard />}{t === "friends" && <FriendsPanel />}{t === "chat" && <ChatPanel />}{t === "gifts" && <GiftsPanel />}{t === "market" && <Market />}{t === "buddy" && <BuddyPanel />}
    </section>
  );
}
