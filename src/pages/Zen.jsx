import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDoc, collection, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../contexts/AuthContext";
import { routinesCol } from "../features/routines/routineService";
import { dateKey } from "../utils/date";
import { beep } from "../utils/sound";

export default function Zen() {
  const { user } = useAuth(); const u = user.uid; const nav = useNavigate();
  const [mins, setMins] = useState(25); const [endAt, setEndAt] = useState(null); const [left, setLeft] = useState(0); const [tasks, setTasks] = useState([]); const [task, setTask] = useState("");
  const [fin, setFin] = useState(false); const [err, setErr] = useState(""); const cfg = useRef({}); cfg.current = { mins, task, tasks };
  useEffect(() => onSnapshot(routinesCol(u), (s) => setTasks(s.docs.map((d) => ({ id: d.id, title: d.data().title }))), () => {}), [u]);
  useEffect(() => { if (!endAt) return;
    const t = setInterval(() => { const rem = Math.max(0, Math.round((endAt - Date.now()) / 1000)); setLeft(rem);
      if (rem === 0) { clearInterval(t); setEndAt(null); setFin(true); beep(); const c = cfg.current, k = c.tasks.find((x) => x.id === c.task);
        addDoc(collection(db, "users", u, "focusSessions"), { minutes: c.mins, taskId: k?.id || "", taskTitle: k?.title || "", day: dateKey(), at: serverTimestamp(), manual: false }).catch(() => setErr("Session finished but could not be saved.")); } }, 250);
    return () => clearInterval(t); }, [endAt, u]);
  const start = () => { setFin(false); setErr(""); setLeft(mins * 60); setEndAt(Date.now() + mins * 60000); };
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => setErr("Fullscreen is not available here."));
  const leave = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); nav("/"); };
  const pct = endAt ? 1 - left / (mins * 60) : fin ? 1 : 0;
  return (
    <div className="zen" role="main">
      <div className="row between"><button className="btn" onClick={leave}>Exit Zen</button><button className="btn" onClick={full}>Fullscreen</button></div>
      <div className="zenbody">
        <svg viewBox="0 0 120 120" width="240" height="240" role="img" aria-label={`Session progress ${Math.round(pct * 100)} percent`}>
          <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="6" />
          <circle cx="60" cy="60" r="52" fill="none" stroke="#c9a24b" strokeWidth="6" strokeLinecap="round" strokeDasharray={2 * Math.PI * 52} strokeDashoffset={2 * Math.PI * 52 * (1 - pct)} transform="rotate(-90 60 60)" />
          <text x="60" y="68" textAnchor="middle" fill="#fff" fontSize="22" fontFamily="Georgia, serif">{endAt ? `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}` : fin ? "Done" : `${mins}:00`}</text></svg>
        {!endAt && <div className="stack zenform">
          <label>Minutes<input type="number" min="5" max="180" value={mins} onChange={(e) => setMins(Math.max(5, Math.min(180, parseInt(e.target.value, 10) || 25)))} /></label>
          <label>Working on<select value={task} onChange={(e) => setTask(e.target.value)}><option value="">No specific task</option>{tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
          <button className="btn primary" onClick={start}>{fin ? "Start another session" : "Begin"}</button>
          {fin && <p role="status">Session complete and saved.</p>}
          <p className="zenlimit">Zen Mode hides everything else in Experts Legacy. A web app cannot block other apps such as Facebook or YouTube. For that, use your phone's own Focus mode or Digital Wellbeing.</p></div>}
        {endAt && <button className="btn" onClick={() => { setEndAt(null); setLeft(0); }}>Stop</button>}
        {err && <p role="alert">{err}</p>}
      </div>
    </div>
  );
}
