import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { routinesCol, saveRoutine, deleteRoutine } from "../features/routines/routineService";
import RoutineForm from "../features/routines/RoutineForm";
import { DAYS } from "../utils/date";

export default function Routines() {
  const { user } = useAuth();
  const [list, setList] = useState(null); const [edit, setEdit] = useState(null); const [err, setErr] = useState("");
  useEffect(() => onSnapshot(routinesCol(user.uid),
    (s) => setList(s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.start.localeCompare(b.start))),
    () => setErr("Could not load tasks.")), [user.uid]);
  const save = async (data) => { await saveRoutine(user.uid, data, edit?.id); setEdit(null); };
  const del = async (r) => { if (window.confirm(`Delete "${r.title}"?`)) deleteRoutine(user.uid, r.id).catch(() => setErr("Could not delete.")); };
  if (edit) return <RoutineForm initial={edit.id ? edit : null} onSave={save} onCancel={() => setEdit(null)} />;
  return (
    <section className="stack">
      <div className="row between"><h2>Routine</h2><button className="btn primary" onClick={() => setEdit({})}>Add task</button></div>
      {err && <p role="alert" className="error">{err}</p>}
      {list === null ? <p className="muted" role="status">Loading…</p> : !list.length
        ? <div className="card"><p className="muted">No tasks yet. Add your first task to build today's routine.</p></div>
        : list.map((r) => (
          <div key={r.id} className={`card task p-${r.priority}`}>
            <div className="grow"><strong>{r.title}</strong>
              <p className="muted">{r.start}–{r.end} · {r.category} · {r.priority}</p>
              <p className="muted">{r.days.length === 7 ? "Every day" : r.days.map((d) => DAYS[d]).join(", ")}</p></div>
            <div className="stack"><button className="btn" onClick={() => setEdit(r)}>Edit</button>
              <button className="btn" onClick={() => del(r)}>Delete</button></div>
          </div>))}
    </section>
  );
}
