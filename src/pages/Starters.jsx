import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { saveRoutine } from "../features/routines/routineService";
const T = {
  "Student": [["Wake up and prepare", "06:30", "07:00", "Medium"], ["Attend classes", "09:00", "14:00", "High"], ["Homework", "17:00", "19:00", "High"], ["Revise notes", "20:00", "21:00", "Medium"]],
  "Study": [["Deep study block", "09:00", "11:00", "High"], ["Practice questions", "11:30", "12:30", "Medium"], ["Review mistakes", "16:00", "17:00", "Medium"]],
  "Gym": [["Warm-up", "06:00", "06:15", "Low"], ["Workout", "06:15", "07:15", "High"], ["Stretch and cool-down", "07:15", "07:30", "Low"]],
  "Freelancing": [["Check messages", "09:00", "09:30", "Medium"], ["Client work", "10:00", "13:00", "High"], ["Find new clients", "15:00", "16:00", "Medium"], ["Invoices and admin", "16:30", "17:00", "Low"]],
  "Morning routine": [["Wake up and drink water", "06:00", "06:15", "Medium"], ["Light exercise", "06:15", "06:45", "Medium"], ["Plan the day", "06:45", "07:00", "High"]],
  "Night routine": [["Tidy up", "21:30", "21:45", "Low"], ["Review the day", "21:45", "22:00", "Medium"], ["Read", "22:00", "22:30", "Low"], ["Sleep", "22:30", "23:59", "High"]],
  "Personal development": [["Read a book", "07:00", "07:30", "Medium"], ["Learn a skill", "19:00", "20:00", "High"], ["Journal", "21:00", "21:15", "Low"]],
};
export default function Starters() {
  const { user } = useAuth(); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const add = async (name) => { if (!window.confirm(`Add ${T[name].length} tasks to your routine? You can edit or delete them later.`)) return; setErr(""); setMsg("");
    try { await Promise.all(T[name].map(([title, start, end, priority]) => saveRoutine(user.uid, { title, description: "", category: "Personal", start, end, block: "exact", priority, days: [0, 1, 2, 3, 4, 5, 6], notes: "", location: null }))); setMsg(`${name}: tasks added to your routine.`); }
    catch { setErr("Could not add. Check your connection and try again."); } };
  return (
    <section className="stack">
      <h2>Starter templates</h2>{msg && <p role="status" className="ok">{msg}</p>}{err && <p role="alert" className="error">{err}</p>}
      {Object.entries(T).map(([n, tasks]) => <div key={n} className="card stack"><div className="row between"><strong>{n}</strong><button className="btn primary" onClick={() => add(n)}>Add to my routine</button></div>
        {tasks.map(([t, s, e]) => <p key={t} className="muted">{s}–{e} · {t}</p>)}</div>)}
    </section>
  );
}
