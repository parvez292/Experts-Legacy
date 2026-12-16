import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs, query, where, orderBy, limit } from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { weekKey } from "../gamification/gameService";
import { dateKey } from "../../utils/date";

const TABS = [["week", "Weekly"], ["month", "Monthly"], ["global", "Global"], ["friends", "Friends"]];
export default function Leaderboard() {
  const { user } = useAuth(); const u = user.uid;
  const [tab, setTab] = useState("week"); const [n, setN] = useState(20); const [rows, setRows] = useState(null); const [err, setErr] = useState("");
  const wk = weekKey(dateKey()), mo = dateKey().slice(0, 7), lb = collection(db, "leaderboard");
  const val = (r) => tab === "global" ? r.totalExp : tab === "month" ? (r.monthKey === mo ? r.monthExp : 0) : (r.weekKey === wk ? r.weekExp : 0);
  useEffect(() => {
    let off = false; setRows(null); setErr("");
    (async () => {
      try {
        let docs;
        if (tab === "friends") {
          const fs = await getDocs(query(collection(db, "friendships"), where("members", "array-contains", u)));
          const ids = [u, ...fs.docs.map((d) => d.data().members.find((m) => m !== u))].slice(0, 30);
          docs = (await Promise.all(ids.map((id) => getDoc(doc(db, "leaderboard", id))))).filter((s) => s.exists()).map((s) => ({ id: s.id, ...s.data() }));
          docs.sort((a, b) => val(b) - val(a));
        } else {
          const q = tab === "global" ? query(lb, orderBy("totalExp", "desc"), limit(n))
            : tab === "week" ? query(lb, where("weekKey", "==", wk), orderBy("weekExp", "desc"), limit(n))
            : query(lb, where("monthKey", "==", mo), orderBy("monthExp", "desc"), limit(n));
          docs = (await getDocs(q)).docs.map((d) => ({ id: d.id, ...d.data() }));
        }
        if (!off) setRows(docs);
      } catch (e) { if (!off) { setErr(e.code === "failed-precondition" ? "This board needs a Firestore index. See the setup steps." : "Could not load the leaderboard."); setRows([]); } }
    })();
    return () => { off = true; };
  }, [tab, n, u, wk, mo]); // eslint-disable-line
  return (
    <section className="stack">
      <div className="row scroll" role="tablist">{TABS.map(([id, t]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "chip on" : "chip"} onClick={() => { setTab(id); setN(20); }}>{t}</button>)}</div>
      <p className="muted">{tab === "global" ? "Ranked by lifetime EXP." : tab === "month" ? "EXP earned this month." : "EXP earned this week."}</p>
      {err && <p role="alert" className="error">{err}</p>}
      {rows === null ? <p className="muted" role="status">Loading…</p> : !rows.length && !err ? <div className="card"><p className="muted">No one on this board yet.</p></div>
        : rows.map((r, i) => <div key={r.id} className={r.id === u ? "card row between item me" : "card row between item"}>
          <div className="row"><b className="rank">{i + 1}</b><div><strong>{r.username}</strong><p className="muted">Level {r.level}</p></div></div><b>{val(r)} EXP</b></div>)}
      {tab !== "friends" && rows?.length >= n && <button className="btn" onClick={() => setN(n + 20)}>Load more</button>}
    </section>
  );
}
