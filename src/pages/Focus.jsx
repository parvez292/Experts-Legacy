import { useEffect, useRef, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, where, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../contexts/AuthContext";
import { routinesCol } from "../features/routines/routineService";
import { dateKey, addDays } from "../utils/date";
import { beep } from "../utils/sound";
import "../styles/insights.css";

const MODES = { focus: "Focus", short: "Short break", long: "Long break" };
const loadDurs = () => { try { return { focus: 25, short: 5, long: 15, ...JSON.parse(localStorage.getItem("el_durs") || "{}") }; } catch { return { focus: 25, short: 5, long: 15 }; } };
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function Focus() {
  const { user } = useAuth(); const u = user.uid; const today = dateKey();
  const [durs, setDurs] = useState(loadDurs); const [mode, setMode] = useState("focus"); const [left, setLeft] = useState(durs.focus * 60); const [endAt, setEndAt] = useState(null);
  const [tasks, setTasks] = useState([]); const [task, setTask] = useState(""); const [sess, setSess] = useState([]); const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [manual, setManual] = useState(20);
  const done = useRef(false), cfg = useRef({}); cfg.current = { mode, task, durs, tasks };
  useEffect(() => onSnapshot(routinesCol(u), (s) => setTasks(s.docs.map((d) => ({ id: d.id, title: d.data().title }))), () => {}), [u]);
  useEffect(() => onSnapshot(query(collection(db, "users", u, "focusSessions"), where("day", ">=", addDays(today, -6))),
    (s) => setSess(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => {}), [u, today]);
  const save = (minutes, manualFlag) => { const c = cfg.current, t = c.tasks.find((x) => x.id === c.task);
    return addDoc(collection(db, "users", u, "focusSessions"), { minutes, taskId: t?.id || "", taskTitle: t?.title || "", day: dateKey(), at: serverTimestamp(), manual: !!manualFlag }); };
  const complete = () => { const c = cfg.current; setEndAt(null); beep(); setLeft(c.durs[c.mode] * 60); done.current = false;
    if (c.mode === "focus") { save(c.durs.focus).then(() => setMsg("Focus session saved.")).catch(() => setErr("Session finished but could not be saved.")); } else setMsg("Break over."); };
  useEffect(() => { if (!endAt) return;
    const t = setInterval(() => { const rem = Math.max(0, Math.round((endAt - Date.now()) / 1000)); setLeft(rem); if (rem === 0 && !done.current) { done.current = true; complete(); } }, 250);
    return () => clearInterval(t); }, [endAt]); // eslint-disable-line
  const pick = (m) => { setEndAt(null); setMode(m); setLeft(durs[m] * 60); setMsg(""); };
  const setDur = (m, v) => { const n = Math.max(1, Math.min(180, parseInt(v, 10) || 1)), nd = { ...durs, [m]: n }; setDurs(nd);
    try { localStorage.setItem("el_durs", JSON.stringify(nd)); } catch { /* ignore */ } if (!endAt && m === mode) setLeft(n * 60); };
  const running = !!endAt, paused = !running && left < durs[mode] * 60 && left > 0;
  const act = async (fn, ok) => { setErr(""); setMsg(""); try { await fn(); ok && setMsg(ok); } catch { setErr("That did not work. Try again."); } };
  const day = sess.filter((s) => s.day === today).reduce((n, s) => n + s.minutes, 0), week = sess.reduce((n, s) => n + s.minutes, 0);
  const recent = [...sess].sort((a, b) => (b.at?.seconds || 9e9) - (a.at?.seconds || 9e9)).slice(0, 8);
  return (
    <section className="stack">
      <h2>Focus</h2>
      <div className="row scroll" role="tablist">{Object.entries(MODES).map(([id, n]) => <button key={id} role="tab" aria-selected={mode === id} className={mode === id ? "chip on" : "chip"} onClick={() => pick(id)}>{n}</button>)}</div>
      <div className="card stack">
        <div className="timer" role="timer" aria-live="off">{fmt(left)}</div>
        {mode === "focus" && <label>Working on<select value={task} onChange={(e) => setTask(e.target.value)}><option value="">No specific task</option>{tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>}
        <div className="row">
          {!running ? <button className="btn primary" style={{ flex: 1 }} onClick={() => { done.current = false; setEndAt(Date.now() + (left || durs[mode] * 60) * 1000); setMsg(""); }}>{paused ? "Resume" : "Start"}</button>
            : <button className="btn primary" style={{ flex: 1 }} onClick={() => setEndAt(null)}>Pause</button>}
          <button className="btn" onClick={() => pick(mode)}>Reset</button></div>
        {msg && <p role="status" className="ok">{msg}</p>}{err && <p role="alert" className="error">{err}</p>}
      </div>
      <div className="card stack"><strong>Durations (minutes)</strong>
        <div className="row">{Object.entries(MODES).map(([m, n]) => <label key={m} style={{ flex: 1 }}>{n}<input type="number" min="1" max="180" value={durs[m]} disabled={running} onChange={(e) => setDur(m, e.target.value)} /></label>)}</div></div>
      <div className="tiles"><div className="tile"><b>{day}</b><span>Minutes today</span></div><div className="tile"><b>{week}</b><span>Minutes, last 7 days ({sess.length} sessions)</span></div></div>
      <div className="card stack"><strong>Log time manually</strong>
        <div className="row"><input type="number" min="1" max="240" aria-label="Minutes" style={{ flex: 1 }} value={manual} onChange={(e) => setManual(parseInt(e.target.value, 10) || 0)} />
          <button className="btn" disabled={manual < 1 || manual > 240} onClick={() => act(() => save(manual, true), "Time logged.")}>Add</button></div></div>
      <div className="card stack"><strong>Recent sessions</strong>{!recent.length && <p className="muted">No sessions yet.</p>}
        {recent.map((s) => <div key={s.id} className="row between"><span>{s.day} · {s.minutes} min{s.taskTitle ? ` · ${s.taskTitle}` : ""}{s.manual ? " (manual)" : ""}</span>
          <button className="link" aria-label="Delete session" onClick={() => act(() => deleteDoc(doc(db, "users", u, "focusSessions", s.id)))}>Delete</button></div>)}</div>
    </section>
  );
}
