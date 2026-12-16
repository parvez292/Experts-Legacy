import { useEffect, useState } from "react";
import { onSnapshot } from "firebase/firestore";
import { routinesCol, logRef, isScheduled } from "../routines/routineService";
import { getPrefs } from "./useReminders";
import { distance } from "../../utils/geo";
import { dateKey } from "../../utils/date";
import { beep } from "../../utils/sound";
// Location is checked only while the app is open. Browsers do not offer reliable background geofencing.
export function useNearby(user) {
  const [a, setA] = useState(null);
  useEffect(() => {
    if (!user || !getPrefs().loc || !navigator.geolocation) return;
    let routines = [], log = {}; const fired = new Set(), k = dateKey();
    const off = [onSnapshot(routinesCol(user.uid), (s) => { routines = s.docs.map((d) => ({ id: d.id, ...d.data() })); }, () => {}),
      onSnapshot(logRef(user.uid, k), (s) => { log = s.exists() ? s.data() : {}; }, () => {})];
    const id = navigator.geolocation.watchPosition((p) => {
      for (const r of routines) { if (!r.location?.lat || fired.has(r.id) || !isScheduled(r, k) || log.completed?.[r.id]) continue;
        if (distance(p.coords, r.location) <= 150) { fired.add(r.id); setA({ title: r.title, label: r.location.label }); beep(); } }
    }, () => {}, { maximumAge: 60000, timeout: 20000 });
    return () => { navigator.geolocation.clearWatch(id); off.forEach((f) => f()); };
  }, [user?.uid]); // eslint-disable-line
  return [a, () => setA(null)];
}
