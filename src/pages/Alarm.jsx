import { useState } from "react";
import { loadAlarms, saveAlarms } from "../features/alarm/useAlarms";
export default function Alarm() {
  const [list, setList] = useState(loadAlarms()); const [f, setF] = useState({ time: "06:30", label: "", snooze: 5 }); const [msg, setMsg] = useState("");
  const upd = (l) => { setList(l); saveAlarms(l); };
  const add = () => upd([...list, { id: Date.now(), time: f.time, label: f.label.trim() || "Alarm", snooze: f.snooze, on: true }]);
  const tryClock = () => { const [h, m] = f.time.split(":").map(Number);
    setMsg(`We asked your phone's clock app to open. A browser cannot confirm that an alarm was created, so please check your Clock app, or set ${f.time} there manually.`);
    window.location.href = `intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR=${h};i.android.intent.extra.alarm.MINUTES=${m};S.android.intent.extra.alarm.MESSAGE=${encodeURIComponent(f.label || "Experts Legacy")};end`; };
  return (
    <section className="stack">
      <h2>Alarms</h2>
      <div className="card stack">
        <label>Time<input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
        <label>Label<input value={f.label} maxLength={40} onChange={(e) => setF({ ...f, label: e.target.value })} /></label>
        <label>Snooze (minutes)<input type="number" min="1" max="30" value={f.snooze} onChange={(e) => setF({ ...f, snooze: Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 5)) })} /></label>
        <button className="btn primary" onClick={add}>Add alarm</button>
        <button className="btn" onClick={tryClock}>Try my phone's clock app</button>
        {msg && <p role="status" className="muted">{msg}</p>}
        <p className="muted">In-app alarms ring daily at the chosen time, but only while Experts Legacy is open.</p></div>
      {!list.length ? <p className="muted">No alarms yet.</p> : list.map((a) => <div key={a.id} className="card row between item">
        <div><strong>{a.time}</strong><p className="muted">{a.label}</p></div>
        <div className="row"><input type="checkbox" aria-label="Alarm on" checked={a.on} onChange={(e) => upd(list.map((x) => x.id === a.id ? { ...x, on: e.target.checked } : x))} />
          <button className="btn" onClick={() => upd(list.filter((x) => x.id !== a.id))}>Delete</button></div></div>)}
    </section>
  );
}
