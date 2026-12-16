import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { routinesCol, logRef, isScheduled } from "../routines/routineService";
import { dateKey } from "../../utils/date";
import { beep } from "../../utils/sound";

export const getPrefs = () => { try { return { on: false, mins: 10, sound: true, ...JSON.parse(localStorage.getItem("el_rem") || "{}") }; } catch { return { on: false, mins: 10, sound: true }; } };
export const setPrefs = (p) => { try { localStorage.setItem("el_rem", JSON.stringify(p)); } catch { /* ignore */ } };

// Reminders work only while the app is open (in-app banner + optional sound/notification).
export function useReminders(user) {
  const [alert, setAlert] = useState(null);
  useEffect(() => {
    if (!user) return;
    let routines = [], log = {}; const fired = new Set(), k = dateKey();
    const off = [onSnapshot(routinesCol(user.uid), (s) => { routines = s.docs.map((d) => ({ id: d.id, ...d.data() })); }, () => {}),
      onSnapshot(logRef(user.uid, k), (s) => { log = s.exists() ? s.data() : {}; }, () => {})];
    const tick = () => { const p = getPrefs(); if (!p.on) return; const now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), key = dateKey();
      for (const r of routines) { if (!isScheduled(r, key) || log.completed?.[r.id]) continue;
        const [h, m] = r.start.split(":").map(Number), diff = h * 60 + m - nm, id = key + r.id;
        if (diff >= 0 && diff <= p.mins && !fired.has(id)) { fired.add(id); setAlert({ title: r.title, start: r.start, diff }); if (p.sound) beep();
          try { if (Notification.permission === "granted") new Notification("Experts Legacy", { body: `${r.title} starts at ${r.start}` }); } catch { /* not supported here */ } } } };
    const t = setInterval(tick, 30000); setTimeout(tick, 3000);
    return () => { clearInterval(t); off.forEach((f) => f()); };
  }, [user?.uid]); // eslint-disable-line
  return [alert, () => setAlert(null)];
}
