import { useState } from "react";
import { getPrefs, setPrefs } from "../features/notify/useReminders";
export default function Settings() {
  const [p, setP] = useState(getPrefs()); const [perm, setPerm] = useState(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  const upd = (n) => { const x = { ...p, ...n }; setP(x); setPrefs(x); };
  const ask = async () => { try { setPerm(await Notification.requestPermission()); } catch { setPerm("unsupported"); } };
  const loc = (on) => { upd({ loc: on }); if (on && navigator.geolocation) navigator.geolocation.getCurrentPosition(() => {}, () => {}); };
  return (
    <section className="stack">
      <h2>Settings</h2>
      <div className="card stack"><strong>Task reminders</strong>
        <label className="row between"><span>Remind me before tasks start</span><input type="checkbox" checked={p.on} onChange={(e) => upd({ on: e.target.checked })} /></label>
        <label>Minutes before<input type="number" min="1" max="120" value={p.mins} onChange={(e) => upd({ mins: Math.max(1, Math.min(120, parseInt(e.target.value, 10) || 10)) })} /></label>
        <label className="row between"><span>Play a sound</span><input type="checkbox" checked={p.sound} onChange={(e) => upd({ sound: e.target.checked })} /></label>
        <p className="muted">Browser notifications: <b>{perm}</b></p>
        {perm === "default" && <button className="btn" onClick={ask}>Allow browser notifications</button>}
        <p className="muted">Reminders show inside the app while it is open. The browser never confirms that an alarm was set.</p></div>
      <div className="card stack"><strong>Location reminders</strong>
        <label className="row between"><span>Alert me when I am near a task's place</span><input type="checkbox" checked={!!p.loc} onChange={(e) => loc(e.target.checked)} /></label>
        <p className="muted">Works only while the app is open, within about 150 m. Takes effect next time you open the app. Background geofencing is not available in browsers.</p></div>
    </section>
  );
}
