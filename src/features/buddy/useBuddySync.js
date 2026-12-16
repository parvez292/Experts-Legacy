import { useEffect } from "react";
import { collection, doc, getDoc, onSnapshot, query, setDoc, where, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
import { routinesCol, logRef, statsRef, isScheduled } from "../routines/routineService";
import { DEFAULT_STATS } from "../gamification/config";
import { dateKey, addDays } from "../../utils/date";

// Publishes ONLY: today's done/total, streak, level and (if the buddy was allowed it) missed task titles.
// Runs while the app is open; there is no background push.
export function useBuddySync(user) {
  useEffect(() => {
    if (!user) return;
    const u = user.uid, k = dateKey(); let routines = [], log = {}, stats = DEFAULT_STATS, buds = [], y = {}, timer; const last = {};
    const push = () => { clearTimeout(timer); timer = setTimeout(() => {
      if (!buds.length) return;
      const sched = routines.filter((r) => isScheduled(r, k)), done = sched.filter((r) => log.completed?.[r.id]).length;
      const titles = (y.missed || []).map((id) => routines.find((r) => r.id === id)?.title).filter(Boolean).slice(0, 20);
      for (const b of buds) {
        const data = { owner: u, buddy: b.buddy, date: k, total: sched.length, done, streak: stats.streak, level: stats.level, missed: b.notifyMissed ? titles : [] };
        const sig = JSON.stringify(data); if (last[b.id] === sig) continue; last[b.id] = sig;
        setDoc(doc(db, "buddyShares", b.id), { ...data, at: serverTimestamp() }).catch(() => { delete last[b.id]; });
      } }, 800); };
    const off = [
      onSnapshot(routinesCol(u), (s) => { routines = s.docs.map((d) => ({ id: d.id, ...d.data() })); push(); }, () => {}),
      onSnapshot(logRef(u, k), (s) => { log = s.exists() ? s.data() : {}; push(); }, () => {}),
      onSnapshot(statsRef(u), (s) => { stats = { ...DEFAULT_STATS, ...(s.exists() ? s.data() : {}) }; push(); }, () => {}),
      onSnapshot(query(collection(db, "buddies"), where("owner", "==", u), where("status", "==", "active")), (s) => { buds = s.docs.map((d) => ({ id: d.id, ...d.data() })); push(); }, () => {}),
    ];
    getDoc(logRef(u, addDays(k, -1))).then((s) => { y = s.exists() && s.data().evaluated ? s.data() : {}; push(); }).catch(() => {});
    return () => { clearTimeout(timer); off.forEach((f) => f()); };
  }, [user?.uid]); // eslint-disable-line
}
