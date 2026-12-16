import { useEffect, useState } from "react";
import { getDocs, getDoc } from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";
import { routinesCol, statsRef } from "../routines/routineService";
import { DEFAULT_STATS } from "../gamification/config";
import { dateKey, addDays, DAYS, parseKey } from "../../utils/date";
import { loadLogs, loadSessions, periodStats, score, failureInsights } from "./analytics";
import { Bars, Line, Pie } from "./Charts";
import { toCsv, downloadBlob, printReport } from "./exportService";
import { makeCard, shareBlob } from "./progressCard";

const Delta = ({ a, b, unit = "" }) => { const d = a - b; return <span className={d >= 0 ? "ok" : "error"}> {d >= 0 ? "▲" : "▼"} {Math.abs(d)}{unit} vs previous</span>; };
export default function AnalyticsView() {
  const { user, profile } = useAuth(); const u = user.uid;
  const [per, setPer] = useState("week"); const N = per === "week" ? 7 : 30;
  const [d, setD] = useState(null); const [err, setErr] = useState(""); const [msg, setMsg] = useState("");
  useEffect(() => {
    let off = false; setD(null); setErr("");
    (async () => { try {
      const today = dateKey(), from = addDays(today, -(2 * N - 1)), c0 = addDays(today, -(N - 1));
      const [logs, sess, rs, ss] = await Promise.all([loadLogs(u, from, today), loadSessions(u, from), getDocs(routinesCol(u)), getDoc(statsRef(u))]);
      const stats = { ...DEFAULT_STATS, ...(ss.exists() ? ss.data() : {}) }, titles = Object.fromEntries(rs.docs.map((x) => [x.id, x.data().title]));
      const cl = logs.filter((l) => l.day >= c0), cur = periodStats(cl, sess.filter((s) => s.day >= c0)), prev = periodStats(logs.filter((l) => l.day < c0), sess.filter((s) => s.day < c0));
      if (!off) setD({ cur, prev, cl, stats, sc: score(cur, stats.streak, N), fi: failureInsights(cl, titles), days: Array.from({ length: N }, (_, i) => addDays(c0, i)) });
    } catch { if (!off) setErr("Could not load analytics."); } })();
    return () => { off = true; };
  }, [u, N]);
  const act = async (fn, ok) => { setErr(""); setMsg(""); try { await fn(); ok && setMsg(ok); } catch (e) { setErr(e.message || "Something went wrong."); } };
  if (err && !d) return <p role="alert" className="error">{err}</p>;
  if (!d) return <p className="muted" role="status">Loading…</p>;
  const { cur, prev, cl, stats, sc, fi, days } = d, by = Object.fromEntries(cl.map((l) => [l.day, l]));
  const pctDay = (k) => { const l = by[k]; if (!l?.evaluated) return 0; const c = Object.keys(l.completed || {}).length, m = (l.missed || []).length; return c + m ? Math.round((c / (c + m)) * 100) : 0; };
  const rows = [["Date", "Completed", "Missed", "Fully successful", "EXP earned", "EXP penalty"],
    ...days.map((k) => { const l = by[k] || {}; return [k, Object.keys(l.completed || {}).length, (l.missed || []).length, l.success ? "yes" : "no", l.expEarned || 0, l.penalty || 0]; })];
  const title = `${per === "week" ? "Weekly" : "Monthly"} report`;
  const card = () => makeCard({ title, name: profile.username, st: cur, sc: sc.total, streak: stats.streak });
  return (
    <section className="stack">
      <div className="row" role="tablist">{[["week", "Last 7 days"], ["month", "Last 30 days"]].map(([id, n]) => <button key={id} role="tab" aria-selected={per === id} className={per === id ? "chip on" : "chip"} onClick={() => setPer(id)}>{n}</button>)}</div>
      {msg && <p role="status" className="ok">{msg}</p>}{err && <p role="alert" className="error">{err}</p>}
      <div className="tiles">
        <div className="tile"><b>{cur.pct}%</b><span>Completion<Delta a={cur.pct} b={prev.pct} unit="%" /></span></div>
        <div className="tile"><b>{cur.completed}</b><span>Completed<Delta a={cur.completed} b={prev.completed} /></span></div>
        <div className="tile"><b>{cur.missed}</b><span>Missed</span></div>
        <div className="tile"><b>{cur.exp - cur.penalty}</b><span>Net EXP<Delta a={cur.exp - cur.penalty} b={prev.exp - prev.penalty} /></span></div>
        <div className="tile"><b>{(cur.focusMin / 60).toFixed(1)}h</b><span>Focus time<Delta a={+(cur.focusMin / 60).toFixed(1)} b={+(prev.focusMin / 60).toFixed(1)} unit="h" /></span></div>
        <div className="tile"><b>{stats.streak}</b><span>Streak (best {stats.longestStreak})</span></div>
      </div>
      <div className="card stack"><div className="row between"><strong>Productivity score</strong><b style={{ fontSize: "1.6rem" }}>{sc.total}/100</b></div>
        {sc.factors.map((f) => <div key={f.name}><div className="row between"><span>{f.name}</span><span>{f.pts}/{f.max}</span></div><div className="bar"><i style={{ width: (f.pts / f.max) * 100 + "%" }} /></div></div>)}</div>
      <div className="card stack"><strong>Daily completion %</strong>
        <Bars label="Daily completion percentage" items={days.map((k) => ({ label: DAYS[parseKey(k).getDay()][0], value: pctDay(k) }))} /></div>
      <div className="card stack"><strong>Net EXP per day</strong>
        <Line label="Net EXP per day" values={days.map((k) => (by[k]?.expEarned || 0) - (by[k]?.penalty || 0))} /></div>
      <div className="card row item"><Pie label="Completed versus missed" parts={[{ value: cur.completed, color: "var(--ok)" }, { value: cur.missed, color: "#b3261e" }]} />
        <div><p className="ok">● Completed {cur.completed}</p><p className="error">● Missed {cur.missed}</p></div></div>
      <div className="card stack"><strong>Most missed tasks</strong>
        {fi.top.length ? fi.top.map((t) => <div key={t.title} className="row between"><span>{t.title}</span><b>{t.count}×</b></div>) : <p className="muted">Nothing missed.</p>}
        <strong>Suggestions</strong>{fi.tips.map((t, i) => <p key={i} className="muted">• {t}</p>)}
        <p className="muted">Rule-based suggestions from your recorded data. No AI model is used.</p></div>
      <div className="card stack"><strong>Export & share</strong>
        <div className="row scroll">
          <button className="btn" onClick={() => act(async () => downloadBlob(new Blob([toCsv(rows)], { type: "text/csv" }), `experts-legacy-${per}.csv`), "CSV downloaded.")}>CSV</button>
          <button className="btn" onClick={() => act(async () => printReport(`${title} - ${profile.username}`, rows, [`Productivity score: ${sc.total}/100`, ...fi.tips]))}>PDF</button>
          <button className="btn" onClick={() => act(async () => downloadBlob(await card(), `progress-${per}.jpg`), "Progress card saved.")}>Card (JPG)</button>
          <button className="btn" onClick={() => act(async () => shareBlob(await card(), `progress-${per}.jpg`))}>Share card</button></div>
        <p className="muted">PDF opens the print dialog. Choose "Save as PDF".</p></div>
    </section>
  );
}
