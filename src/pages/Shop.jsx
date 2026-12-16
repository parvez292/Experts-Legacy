import { useEffect, useState } from "react";
import { onSnapshot, collection, query, orderBy, limit } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../contexts/AuthContext";
import { statsRef } from "../features/routines/routineService";
import { DEFAULT_STATS } from "../features/gamification/config";
import { ITEMS, SLOTS, DEFAULT_INV } from "../features/gamification/catalog";
import { buyItem, equipItem, invRef } from "../features/gamification/gameService";
import AvatarView from "../features/avatar/AvatarView";
import "../styles/rewards.css";

export default function Shop() {
  const { user } = useAuth(); const u = user.uid;
  const [stats, setStats] = useState(DEFAULT_STATS); const [inv, setInv] = useState(DEFAULT_INV);
  const [ach, setAch] = useState([]); const [hist, setHist] = useState([]);
  const [slot, setSlot] = useState("background"); const [prev, setPrev] = useState({}); const [err, setErr] = useState(""); const [busy, setBusy] = useState("");
  useEffect(() => { const off = [
    onSnapshot(statsRef(u), (s) => setStats({ ...DEFAULT_STATS, ...(s.exists() ? s.data() : {}) })),
    onSnapshot(invRef(u), (s) => s.exists() && setInv(s.data())),
    onSnapshot(collection(db, "users", u, "achievements"), (s) => setAch(s.docs.map((d) => d.id))),
    onSnapshot(query(collection(db, "users", u, "transactions"), orderBy("at", "desc"), limit(10)), (s) => setHist(s.docs.map((d) => d.data()))),
  ]; return () => off.forEach((f) => f()); }, [u]);
  const act = async (id, fn) => { setBusy(id); setErr(""); try { await fn(); } catch (e) { setErr(e.message || "Something went wrong."); } setBusy(""); };
  const why = (i) => i.minLevel > stats.level ? `Level ${i.minLevel} required` : i.ach && !ach.includes(i.ach) ? "Achievement required" : stats.coins < i.price ? "Not enough coins" : "";
  return (
    <section className="stack">
      <div className="card stack center-t"><AvatarView equipped={{ ...inv.equipped, ...prev }} size={140} />
        <p className="muted">Coins: <b>{stats.coins}</b> · Level {stats.level}</p></div>
      <div className="row scroll" role="tablist">{SLOTS.map(([id, n]) => <button key={id} role="tab" aria-selected={slot === id} className={slot === id ? "chip on" : "chip"} onClick={() => setSlot(id)}>{n}</button>)}</div>
      {err && <p role="alert" className="error">{err}</p>}
      {ITEMS.filter((i) => i.slot === slot).map((i) => { const own = inv.owned.includes(i.id), eq = inv.equipped[i.slot] === i.id, r = why(i); return (
        <div key={i.id} className="card row between item">
          <div><strong>{i.name}</strong><p className="muted">{own ? (eq ? "Equipped" : "Owned") : i.price ? `${i.price} coins` : "Free"}{!own && r ? ` · ${r}` : ""}</p></div>
          <div className="row">
            <button className="btn" onClick={() => setPrev({ ...prev, [i.slot]: i.id })}>Preview</button>
            {own ? <button className="btn primary" disabled={eq || busy === i.id} onClick={() => act(i.id, () => equipItem(u, inv, i).then(() => setPrev({})))}>Equip</button>
              : <button className="btn primary" disabled={!!r || busy === i.id} onClick={() => act(i.id, () => buyItem(u, i))}>Buy</button>}
          </div></div>); })}
      <div className="card stack"><strong>Recent coin activity</strong>
        {!hist.length ? <p className="muted">No activity yet.</p> : hist.map((h, k) => <div key={k} className="row between"><span>{h.note}</span><b className={h.amount < 0 ? "error" : "ok"}>{h.amount > 0 ? "+" : ""}{h.amount}</b></div>)}</div>
    </section>
  );
}
