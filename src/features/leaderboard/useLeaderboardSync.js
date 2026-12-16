import { useEffect } from "react";
import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from "../../services/firebase";
import { statsRef } from "../routines/routineService";
import { weekKey } from "../gamification/gameService";
import { DEFAULT_STATS } from "../gamification/config";
import { dateKey } from "../../utils/date";

// Keeps a public summary of EXP earned *this week/month* (not lifetime) for the leaderboard.
export function useLeaderboardSync(user, profile) {
  useEffect(() => {
    if (!user || !profile) return;
    let busy = false;
    return onSnapshot(statsRef(user.uid), async (snap) => {
      if (busy) return; busy = true;
      try {
        const s = { ...DEFAULT_STATS, ...(snap.exists() ? snap.data() : {}) };
        const ref = doc(db, "leaderboard", user.uid), old = (await getDoc(ref)).data() || {};
        const wk = weekKey(dateKey()), mo = dateKey().slice(0, 7);
        const weekBase = old.weekKey === wk ? old.weekBase : s.exp, monthBase = old.monthKey === mo ? old.monthBase : s.exp;
        const next = { username: profile.username, photoURL: profile.photoURL || "", level: s.level, totalExp: s.exp,
          weekKey: wk, weekBase, weekExp: Math.max(0, s.exp - weekBase), monthKey: mo, monthBase, monthExp: Math.max(0, s.exp - monthBase) };
        if (Object.keys(next).some((k) => next[k] !== old[k])) await setDoc(ref, next);
      } catch { /* retried on next stats change */ } finally { busy = false; }
    });
  }, [user?.uid, profile?.username, profile?.photoURL]); // eslint-disable-line
}
