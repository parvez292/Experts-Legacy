import { useEffect, useState } from "react";
import { getDoc } from "firebase/firestore";
import { logRef, isScheduled, saveRoutine } from "./routineService";
import { addDays, parseKey } from "../../utils/date";

const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
// Never changes the schedule silently: it proposes a free slot and waits for confirmation.
export default function Reschedule({ uid, routines, todayKey }) {
  const [missed, setMissed] = useState([]); const [prop, setProp] = useState(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const yKey = addDays(todayKey, -1);
  useEffect(() => { getDoc(logRef(uid, yKey)).then((s) => setMissed(s.exists() && s.data().evaluated ? s.data().missed || [] : [])).catch(() => {}); }, [uid, yKey]);
  const list = (routines || []).filter((r) => missed.includes(r.id) && !routines.some((x) => x.rescheduledFrom === `${r.id}:${yKey}`));
  if (!list.length) return null;
  const find = (r) => {
    const dur = Math.max(15, toMin(r.end) - toMin(r.start)), now = new Date();
    const busyIv = routines.filter((x) => isScheduled(x, todayKey)).map((x) => [toMin(x.start), toMin(x.end)]).sort((a, b) => a[0] - b[0]);
    let t = Math.ceil((now.getHours() * 60 + now.getMinutes() + 1) / 15) * 15;
    for (const [s, e] of busyIv) { if (t + dur <= s) break; if (e > t) t = Math.ceil(e / 15) * 15; }
    if (t + dur > 23 * 60 + 59) { setProp(null); return setErr("No free slot is left today."); }
    setErr(""); setProp({ r, start: fmt(t), end: fmt(t + dur) });
  };
  const confirm = async () => { setBusy(true);
    try { const { r, start, end } = prop; await saveRoutine(uid, { title: r.title, description: r.description || "", category: r.category, start, end, block: "exact", priority: r.priority,
      days: [parseKey(todayKey).getDay()], notes: "", location: r.location || null, onceKey: todayKey, rescheduledFrom: `${r.id}:${yKey}` }); setProp(null); }
    catch { setErr("Could not reschedule. Try again."); } setBusy(false); };
  return (
    <div className="card stack"><strong>Missed yesterday</strong>
      {list.map((r) => <div key={r.id} className="row between"><span>{r.title}</span><button className="btn" onClick={() => find(r)}>Find a time today</button></div>)}
      {prop && <div className="stack"><p>Move <b>{prop.r.title}</b> to <b>{prop.start}–{prop.end}</b> today as a one-time task?</p>
        <div className="row"><button className="btn primary" disabled={busy} onClick={confirm}>Confirm</button><button className="btn" onClick={() => setProp(null)}>Not now</button></div></div>}
      {err && <p role="alert" className="error">{err}</p>}</div>
  );
}
