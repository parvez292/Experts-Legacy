import { useEffect, useState } from "react";
import { onSnapshot, collection, doc } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../contexts/AuthContext";
import { statsRef } from "../features/routines/routineService";
import { DEFAULT_STATS, CONFIG } from "../features/gamification/config";
import { ACHIEVEMENTS, QUESTS } from "../features/gamification/catalog";
import { claimQuest, setHidden, unlockAchievements, claimRestDay, weekKey } from "../features/gamification/gameService";
import { dateKey } from "../utils/date";
import "../styles/rewards.css";

export default function Rewards() {
  const { user } = useAuth(); const u = user.uid; const key = dateKey();
  const [stats, setStats] = useState(null); const [ach, setAch] = useState({}); const [day, setDay] = useState({});
  const [hidden, setHid] = useState([]); const [rest, setRest] = useState([]); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  useEffect(() => { const off = [
    onSnapshot(statsRef(u), (s) => setStats({ ...DEFAULT_STATS, ...(s.exists() ? s.data() : {}) })),
    onSnapshot(collection(db, "users", u, "achievements"), (s) => setAch(Object.fromEntries(s.docs.map((d) => [d.id, d.data()])))),
    onSnapshot(doc(db, "users", u, "quests", key), (s) => setDay(s.exists() ? s.data().claimed || {} : {})),
    onSnapshot(doc(db, "users", u, "quests", "prefs"), (s) => setHid(s.exists() ? s.data().hidden || [] : [])),
    onSnapshot(collection(db, "users", u, "restDays"), (s) => setRest(s.docs.map((d) => ({ id: d.id, ...d.data() })))),
  ]; return () => off.forEach((f) => f()); }, [u, key]);
  useEffect(() => { if (stats) unlockAchievements(u, stats).then((n) => n.length && setMsg("Unlocked: " + n.join(", "))).catch(() => {}); },
    [u, stats?.tasksCompleted, stats?.longestStreak, stats?.level]); // eslint-disable-line
  const act = async (fn, ok) => { setErr(""); setMsg(""); try { await fn(); ok && setMsg(ok); } catch (e) { setErr(e.message || "Something went wrong."); } };
  const wk = weekKey(key), used = rest.filter((r) => r.id.startsWith(wk + "_")), today = used.some((r) => r.day === key);
  return (
    <section className="stack">
      <h2>Rewards</h2>
      {msg && <p role="status" className="ok">{msg}</p>}{err && <p role="alert" className="error">{err}</p>}
      <div className="card stack"><strong>Rest day</strong>
        <p className="muted">A rest day keeps your streak without completing tasks. {used.length}/{CONFIG.restDaysPerWeek} used this week.</p>
        <button className="btn" disabled={today || used.length >= CONFIG.restDaysPerWeek} onClick={() => act(() => claimRestDay(u, key), "Today is a rest day. Your streak is safe.")}>{today ? "Today is a rest day" : "Use a rest day today"}</button></div>
      <h3>Daily quests</h3>
      {QUESTS.filter((q) => !hidden.includes(q.id)).map((q) => (
        <div key={q.id} className="card row between item"><div><strong>{q.title}</strong><p className="muted">+{q.exp} EXP · +{q.coins} coins</p></div>
          <div className="row"><button className="btn" onClick={() => setHidden(u, [...hidden, q.id])}>Hide</button>
            <button className="btn primary" disabled={!!day[q.id]} onClick={() => act(() => claimQuest(u, key, q), "Quest claimed.")}>{day[q.id] ? "Claimed" : "Claim"}</button></div></div>))}
      {hidden.length > 0 && <button className="link" onClick={() => setHidden(u, [])}>Restore {hidden.length} hidden quest{hidden.length > 1 ? "s" : ""}</button>}
      <h3>Achievements</h3>
      {ACHIEVEMENTS.map((a) => { const d = ach[a.id]; return (
        <div key={a.id} className={d ? "card row item" : "card row item locked"}><span className="icon" aria-hidden>{a.icon}</span>
          <div><strong>{a.name}</strong><p className="muted">{a.desc} Reward: {a.coins} coins.</p>
            <p className="muted">{d?.unlockedAt ? "Unlocked " + d.unlockedAt.toDate().toLocaleDateString() : d ? "Unlocked" : "Locked"}</p></div></div>); })}
    </section>
  );
}
