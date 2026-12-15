import { useState } from "react";
import { DAYS } from "../../utils/date";
const CATS = ["Study", "Work", "Health", "Personal", "Home", "Other"];
export default function RoutineForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState({ title: "", description: "", category: "Personal", start: "08:00", end: "09:00",
    priority: "Medium", days: [0, 1, 2, 3, 4, 5, 6], notes: "", ...initial });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (d) => setF({ ...f, days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d].sort() });
  const submit = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setErr("Enter a task title.");
    if (f.end <= f.start) return setErr("End time must be after start time.");
    if (!f.days.length) return setErr("Pick at least one day.");
    setBusy(true); setErr("");
    try { const { id, ...data } = f; await onSave({ ...data, title: f.title.trim() }); }
    catch { setErr("Could not save. Check your connection and try again."); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card stack">
      <h3>{initial?.id ? "Edit task" : "New task"}</h3>
      <label>Title<input value={f.title} maxLength={80} onChange={set("title")} /></label>
      <label>Description<input value={f.description} maxLength={200} onChange={set("description")} /></label>
      <div className="row"><label style={{ flex: 1 }}>Start<input type="time" value={f.start} onChange={set("start")} /></label>
        <label style={{ flex: 1 }}>End<input type="time" value={f.end} onChange={set("end")} /></label></div>
      <div className="row">
        <label style={{ flex: 1 }}>Category<select value={f.category} onChange={set("category")}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label style={{ flex: 1 }}>Priority<select value={f.priority} onChange={set("priority")}>{["High", "Medium", "Low"].map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <fieldset className="days"><legend>Repeat on</legend>
        {DAYS.map((n, i) => <label key={n} className={f.days.includes(i) ? "day on" : "day"}>
          <input type="checkbox" checked={f.days.includes(i)} onChange={() => toggle(i)} />{n}</label>)}
      </fieldset>
      <label>Notes<input value={f.notes} maxLength={300} onChange={set("notes")} /></label>
      {err && <p role="alert" className="error">{err}</p>}
      <div className="row"><button className="btn primary" disabled={busy}>Save task</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}
