import { useState } from "react";
import { getPrefs, setPrefs } from "../features/notify/useReminders";
export default function Settings() {
  const [p, setP] = useState(getPrefs()); const [perm, setPerm] = useState(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  const upd = (n) => { const x = { ...p, ...n }; setP(x); setPrefs(x); };
  const ask = async () => { try { setPerm(await Notification.requestPermission()); } catch { setPerm("unsupported"); } };
  return (
    <section className="stack">
      <h2>Settings</h2>
      <div className="card stack"><strong>Task reminders</strong>
        <label className="row between"><span>Remind me before tasks start</span><input type="checkbox" checked={p.on} onChange={(e) => upd({ on: e.target.checked })} /></label>
        <label>Minutes before<input type="number" min="1" max="120" value={p.mins} onChange={(e) => upd({ mins: Math.max(1, Math.min(120, parseInt(e.target.value, 10) || 10)) })} /></label>
        <label className="row between"><span>Play a sound</span><input type="checkbox" checked={p.sound} onChange={(e) => upd({ sound: e.target.checked })} /></label>
        <p className="muted">Browser notifications: <b>{perm}</b></p>
        {perm === "default" && <button className="btn" onClick={ask}>Allow browser notifications</button>}
        <p className="muted">Reminders show inside the app while it is open. System notifications while the app is closed need background support that is not part of this version, and the browser never confirms an alarm was set.</p></div>
    </section>
  );
}
