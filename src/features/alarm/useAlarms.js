import { useEffect, useRef, useState } from "react";
import { beep } from "../../utils/sound";
export const loadAlarms = () => { try { return JSON.parse(localStorage.getItem("el_alarms") || "[]"); } catch { return []; } };
export const saveAlarms = (a) => { try { localStorage.setItem("el_alarms", JSON.stringify(a)); } catch { /* ignore */ } };
const p = (n) => String(n).padStart(2, "0");
// In-app alarms: they ring only while the app is open. Smart snooze allows up to 3 snoozes.
export function useAlarms() {
  const [ring, setRing] = useState(null); const timers = useRef([]);
  useEffect(() => { const t = setInterval(() => { const n = new Date(), hm = `${p(n.getHours())}:${p(n.getMinutes())}`, stamp = n.toDateString() + hm;
    const list = loadAlarms(); let changed = false;
    for (const a of list) if (a.on && a.time === hm && a.last !== stamp) { a.last = stamp; changed = true; setRing({ ...a, n: 0 }); }
    if (changed) saveAlarms(list); }, 5000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!ring) return; beep(880, 250); const t = setInterval(() => beep(880, 250), 1500); return () => clearInterval(t); }, [ring]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const stop = () => setRing(null);
  const snooze = () => { const a = ring; setRing(null); if (a.n >= 3) return; timers.current.push(setTimeout(() => setRing({ ...a, n: a.n + 1 }), (a.snooze || 5) * 60000)); };
  return [ring, stop, snooze];
}
