import { useEffect, useState } from "react";
import { getDocs } from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";
import { routinesCol } from "../routines/routineService";
import { dateKey, parseKey } from "../../utils/date";
import { loadLogs } from "./analytics";

export default function HistoryView() {
  const { user } = useAuth(); const u = user.uid;
  const [ym, setYm] = useState(dateKey().slice(0, 7)); const [logs, setLogs] = useState({}); const [titles, setTitles] = useState({}); const [sel, setSel] = useState(null); const [err, setErr] = useState("");
  useEffect(() => { setSel(null); setErr("");
    Promise.all([loadLogs(u, ym + "-01", ym + "-31"), getDocs(routinesCol(u))]).then(([l, rs]) => {
      setLogs(Object.fromEntries(l.map((x) => [x.day, x]))); setTitles(Object.fromEntries(rs.docs.map((x) => [x.id, x.data().title])));
    }).catch(() => setErr("Could not load history.")); }, [u, ym]);
  const first = parseKey(ym + "-01"), dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const shift = (n) => setYm(dateKey(new Date(first.getFullYear(), first.getMonth() + n, 1)).slice(0, 7));
  const st = (l) => !l ? "" : (l.missed || []).length ? "bad" : Object.keys(l.completed || {}).length ? (l.evaluated ? "ok" : "part") : "";
  const l = sel && logs[sel];
  return (
    <section className="stack">
      <div className="row between"><button className="btn" aria-label="Previous month" onClick={() => shift(-1)}>←</button>
        <strong>{first.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</strong>
        <button className="btn" aria-label="Next month" onClick={() => shift(1)}>→</button></div>
      {err && <p role="alert" className="error">{err}</p>}
      <div className="grid7">{Array.from({ length: first.getDay() }, (_, i) => <span key={"e" + i} />)}
        {Array.from({ length: dim }, (_, i) => { const k = `${ym}-${String(i + 1).padStart(2, "0")}`, s = st(logs[k]);
          return <button key={k} className={`dcell ${s} ${sel === k ? "sel" : ""}`} aria-label={`${k}: ${s === "ok" ? "all done" : s === "bad" ? "missed tasks" : s === "part" ? "in progress" : "no record"}`} onClick={() => setSel(k)}>{i + 1}</button>; })}</div>
      <p className="muted">Green: all done · Red: missed tasks · Yellow: today in progress</p>
      {sel && <div className="card stack"><strong>{sel}</strong>
        {!l ? <p className="muted">No record for this day.</p> : <>
          <p className="ok">Completed: {Object.keys(l.completed || {}).map((id) => titles[id] || "Deleted task").join(", ") || "none"}</p>
          <p className="error">Missed: {(l.missed || []).map((id) => titles[id] || "Deleted task").join(", ") || "none"}</p>
          <p className="muted">EXP earned {l.expEarned || 0}, penalty {l.penalty || 0}. Rescheduled tasks are not tracked yet.</p></>}</div>}
    </section>
  );
}
