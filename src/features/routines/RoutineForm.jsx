import { useState } from "react";
import { DAYS } from "../../utils/date";
const CATS = ["Study", "Work", "Health", "Personal", "Home", "Other"];
const BLOCKS = { exact: ["Exact time"], morning: ["Morning (06:00–12:00)", "06:00", "12:00"], afternoon: ["Afternoon (12:00–17:00)", "12:00", "17:00"],
  evening: ["Evening (17:00–21:00)", "17:00", "21:00"], night: ["Night (21:00–23:59)", "21:00", "23:59"], custom: ["Custom window"] };
export default function RoutineForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState({ title: "", description: "", category: "Personal", start: "08:00", end: "09:00", block: "exact",
    priority: "Medium", days: [0, 1, 2, 3, 4, 5, 6], notes: "", location: null, ...initial });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const preset = !!BLOCKS[f.block][1];
  const setBlock = (e) => { const b = e.target.value, x = BLOCKS[b]; setF({ ...f, block: b, ...(x[1] ? { start: x[1], end: x[2] } : {}) }); };
  const toggle = (d) => setF({ ...f, days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d].sort() });
  const locate = () => navigator.geolocation ? navigator.geolocation.getCurrentPosition(
    (p) => setF({ ...f, location: { label: f.location?.label || "", lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5) } }),
    () => setErr("Location permission was denied or is unavailable. You can still type a place name."), { timeout: 10000 }) : setErr("This browser has no location support.");
  const submit = async (e) => {
    e.preventDefault();
    if (!f.title.trim()) return setErr("Enter a task title.");
    if (f.end <= f.start) return setErr("End time must be after start time.");
    if (!f.days.length) return setErr("Pick at least one day.");
    setBusy(true); setErr("");
    try { const { id, ...data } = f; const loc = f.location && (f.location.lat || f.location.label) ? { ...f.location, label: f.location.label || "Saved place" } : null;
      await onSave({ ...data, location: loc, title: f.title.trim() }); }
    catch { setErr("Could not save. Check your connection and try again."); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card stack">
      <h3>{initial?.id ? "Edit task" : "New task"}</h3>
      <label>Title<input value={f.title} maxLength={80} onChange={set("title")} /></label>
      <label>Description<input value={f.description} maxLength={200} onChange={set("description")} /></label>
      <label>Time type<select value={f.block} onChange={setBlock}>{Object.entries(BLOCKS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></label>
      <div className="row"><label style={{ flex: 1 }}>{f.block === "custom" ? "Window start" : "Start"}<input type="time" disabled={preset} value={f.start} onChange={set("start")} /></label>
        <label style={{ flex: 1 }}>{f.block === "custom" ? "Window end" : "End"}<input type="time" disabled={preset} value={f.end} onChange={set("end")} /></label></div>
      <div className="row">
        <label style={{ flex: 1 }}>Category<select value={f.category} onChange={set("category")}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label style={{ flex: 1 }}>Priority<select value={f.priority} onChange={set("priority")}>{["High", "Medium", "Low"].map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <fieldset className="days"><legend>Repeat on</legend>
        {DAYS.map((n, i) => <label key={n} className={f.days.includes(i) ? "day on" : "day"}>
          <input type="checkbox" checked={f.days.includes(i)} onChange={() => toggle(i)} />{n}</label>)}
      </fieldset>
      <label>Place name (optional)<input value={f.location?.label || ""} maxLength={60} onChange={(e) => setF({ ...f, location: { ...(f.location || {}), label: e.target.value } })} /></label>
      <div className="row"><button type="button" className="btn" onClick={locate}>Use my current location</button>
        {f.location?.lat && <button type="button" className="btn" onClick={() => setF({ ...f, location: null })}>Clear</button>}</div>
      {f.location?.lat && <p className="muted">Saved: {f.location.lat}, {f.location.lng}. Nearby alerts work only while the app is open (turn on in Settings).</p>}
      <label>Notes<input value={f.notes} maxLength={300} onChange={set("notes")} /></label>
      {err && <p role="alert" className="error">{err}</p>}
      <div className="row"><button className="btn primary" disabled={busy}>Save task</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}
