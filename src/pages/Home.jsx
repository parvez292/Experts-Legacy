import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { routinesCol, logRef, statsRef, isScheduled, evaluatePastDays } from "../features/routines/routineService";
import { DEFAULT_STATS, expForLevel } from "../features/gamification/config";
import { dateKey } from "../utils/date";
import { completeOrQueue, usePending } from "../services/sync";
import Reschedule from "../features/routines/Reschedule";

export default function Home() {
  const { user, profile } = useAuth();
  const [key, setKey] = useState(dateKey());
  const [routines, setR] = useState(null); const [log, setLog] = useState({}); const [stats, setStats] = useState(DEFAULT_STATS);
  const [err, setErr] = useState(""); const [busy, setBusy] = useState("");

  useEffect(() => {
    const check = () => { setKey(dateKey()); evaluatePastDays(user.uid).catch(() => {}); };
    check();
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [user.uid]);
  useEffect(() => {
    const off = [
      onSnapshot(routinesCol(user.uid), (s) => setR(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => setErr("Could not load tasks.")),
      onSnapshot(logRef(user.uid, key), (s) => setLog(s.exists() ? s.data() : {})),
      onSnapshot(statsRef(user.uid), (s) => setStats({ ...DEFAULT_STATS, ...(s.exists() ? s.data() : {}) })),
    ];
    return () => off.forEach((f) => f());
  }, [user.uid, key]);

  const today = (routines || []).filter((r) => isScheduled(r, key)).sort((a, b) => a.start.localeCompare(b.start));
  const pend = usePending(key);
  const done = today.filter((r) => log.completed?.[r.id] || pend.has(r.id)).length;
  const pct = today.length ? Math.round((done / today.length) * 100) : 0;
  const base = expForLevel(stats.level), next = expForLevel(stats.level + 1);
  const lvlPct = Math.min(100, Math.round(((stats.exp - base) / (next - base)) * 100));
  const complete = async (r) => { setBusy(r.id); setErr(""); try { await completeOrQueue(user.uid, r, key); } catch { setErr("Could not save. Try again."); } setBusy(""); };

  return (
    <section className="stack">
      <div><h2>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h2>
        <p className="muted">Welcome, {profile?.username}.</p></div>
      <div className="card stack">
        <div className="row between"><strong>Level {stats.level}</strong><span className="muted">{stats.exp} EXP</span></div>
        <div className="bar" role="progressbar" aria-label="Level progress" aria-valuenow={lvlPct} aria-valuemin="0" aria-valuemax="100"><i style={{ width: lvlPct + "%" }} /></div>
        <p className="muted">{next - stats.exp} EXP to level {stats.level + 1}</p>
        <div className="stats"><div><b>{stats.streak}</b><span>Streak</span></div><div><b>{stats.longestStreak}</b><span>Best streak</span></div><div><b>{stats.coins}</b><span>Coins</span></div></div>
      </div>
      <div className="card stack">
        <div className="row between"><strong>Today's progress</strong><span>{pct}%</span></div>
        <div className="bar"><i style={{ width: pct + "%" }} /></div>
        <p className="muted">{today.length} tasks · {done} done · {today.length - done} pending</p>
      </div>
      <Reschedule uid={user.uid} routines={routines} todayKey={key} />
      {err && <p role="alert" className="error">{err}</p>}
      {routines === null ? <p className="muted" role="status">Loading…</p> : !today.length
        ? <div className="card"><p className="muted">Nothing scheduled today. Add tasks in the Routine tab.</p></div>
        : today.map((r) => { const d = !!log.completed?.[r.id] || pend.has(r.id); return (
          <div key={r.id} className={`card task p-${r.priority}`}>
            <button className={d ? "check on" : "check"} aria-label={d ? `${r.title} completed` : `Complete ${r.title}`} aria-pressed={d} disabled={d || busy === r.id} onClick={() => complete(r)}>{d ? "✓" : ""}</button>
            <div className="grow"><strong className={d ? "done" : ""}>{r.title}</strong><p className="muted">{r.start}–{r.end} · {r.priority}{r.location?.label ? ` · 📍${r.location.label}` : ""}{pend.has(r.id) && !log.completed?.[r.id] ? " · waiting to sync" : ""}</p></div>
          </div>); })}
    </section>
  );
}
