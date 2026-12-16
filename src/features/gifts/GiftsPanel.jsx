import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useFriends } from "../friends/useFriends";
import { sendGift, claimGift, GIFT_MAX, GIFT_DAILY } from "./giftService";
import { dateKey } from "../../utils/date";

export default function GiftsPanel() {
  const { user, profile } = useAuth(); const u = user.uid; const friends = useFriends(u);
  const [inc, setInc] = useState([]); const [who, setWho] = useState(""); const [amt, setAmt] = useState(10);
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => onSnapshot(query(collection(db, "gifts"), where("to", "==", u), where("status", "==", "pending")),
    (s) => setInc(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}), [u]);
  const run = async (fn, ok) => { setErr(""); setMsg(""); setBusy(true); try { await fn(); setMsg(ok); } catch (e) { setErr(e.message || "Something went wrong."); } setBusy(false); };
  const f = friends.find((x) => x.uid === (who || friends[0]?.uid));
  return (
    <section className="stack">
      {msg && <p role="status" className="ok">{msg}</p>}{err && <p role="alert" className="error">{err}</p>}
      {inc.length > 0 && <h3>Gifts for you</h3>}
      {inc.map((g) => <div key={g.id} className="card row between item"><div><strong>{g.amount} coins</strong><p className="muted">from {g.fromName}</p></div>
        <button className="btn primary" disabled={busy} onClick={() => run(() => claimGift(u, g), "Coins added to your balance.")}>Claim</button></div>)}
      <h3>Send coins</h3>
      {!friends.length ? <div className="card"><p className="muted">Add a friend first.</p></div> :
        <div className="card stack">
          <label>Friend<select value={f?.uid || ""} onChange={(e) => setWho(e.target.value)}>{friends.map((x) => <option key={x.uid} value={x.uid}>{x.username}</option>)}</select></label>
          <label>Coins (max {GIFT_MAX} per gift, {GIFT_DAILY} per day)<input type="number" min="1" max={GIFT_MAX} value={amt} onChange={(e) => setAmt(parseInt(e.target.value, 10) || 0)} /></label>
          <button className="btn primary" disabled={busy || !f} onClick={() => run(() => sendGift(u, profile.username, f, amt, dateKey()), `Sent ${amt} coins to ${f.username}.`)}>Send gift</button>
          <p className="muted">Coins leave your balance now and reach your friend when they claim.</p></div>}
    </section>
  );
}
