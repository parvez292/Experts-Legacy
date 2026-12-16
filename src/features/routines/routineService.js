import { collection, doc, addDoc, updateDoc, deleteDoc, getDoc, getDocs, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
import { CONFIG, DEFAULT_STATS, levelFromExp } from "../gamification/config";
import { dateKey, addDays, parseKey } from "../../utils/date";

export const routinesCol = (uid) => collection(db, "users", uid, "routines");
export const logRef = (uid, key) => doc(db, "users", uid, "dailyLogs", key);
export const statsRef = (uid) => doc(db, "users", uid, "stats", "game");

export const saveRoutine = (uid, data, id) => id
  ? updateDoc(doc(routinesCol(uid), id), data)
  : addDoc(routinesCol(uid), { ...data, active: true, createdKey: dateKey(), createdAt: serverTimestamp() });
export const deleteRoutine = (uid, id) => deleteDoc(doc(routinesCol(uid), id));

export const isScheduled = (r, key) =>
  r.onceKey ? r.onceKey === key && r.active !== false
    : r.active !== false && r.createdKey <= key && (r.days || []).includes(parseKey(key).getDay());

const readStats = (snap) => ({ ...DEFAULT_STATS, ...(snap.exists() ? snap.data() : {}) });

// Completion is atomic and idempotent: a task can reward only once per day.
export async function completeTask(uid, routine, key) {
  await runTransaction(db, async (tx) => {
    const [ls, ss] = await Promise.all([tx.get(logRef(uid, key)), tx.get(statsRef(uid))]);
    const log = ls.exists() ? ls.data() : { completed: {} };
    if (log.completed?.[routine.id]) return;
    const s = readStats(ss);
    const gain = CONFIG.exp[routine.priority] ?? 10;
    const exp = s.exp + gain;
    tx.set(logRef(uid, key), { completed: { ...(log.completed || {}), [routine.id]: true },
      evaluated: !!log.evaluated, expEarned: (log.expEarned || 0) + gain }, { merge: true });
    tx.set(statsRef(uid), { ...s, exp, level: levelFromExp(exp), coins: s.coins + (CONFIG.coins[routine.priority] ?? 3), tasksCompleted: (s.tasksCompleted || 0) + 1 });
  });
}

async function evaluateDay(uid, key, routines, rest) {
  await runTransaction(db, async (tx) => {
    const [ls, ss] = await Promise.all([tx.get(logRef(uid, key)), tx.get(statsRef(uid))]);
    const s = readStats(ss);
    if (s.lastEvaluated >= key) return; // audit guard: never evaluate twice
    const log = ls.exists() ? ls.data() : { completed: {} };
    const scheduled = rest.has(key) ? [] : routines.filter((r) => isScheduled(r, key));
    const missed = scheduled.filter((r) => !log.completed?.[r.id]);
    let { exp, streak, longestStreak } = s, penalty = 0, bonus = 0;
    if (scheduled.length) {
      if (missed.length) { penalty = missed.reduce((n, r) => n + Math.floor((CONFIG.exp[r.priority] ?? 10) * CONFIG.penaltyRatio), 0); streak = 0; }
      else { streak += 1; bonus = CONFIG.streakMilestones[streak] || 0; }
      exp = Math.max(0, exp - penalty + bonus);
      longestStreak = Math.max(longestStreak, streak);
      tx.set(logRef(uid, key), { completed: log.completed || {}, evaluated: true, missed: missed.map((r) => r.id),
        success: !missed.length, penalty, expEarned: (log.expEarned || 0) + bonus }, { merge: true });
    }
    tx.set(statsRef(uid), { ...s, exp, level: levelFromExp(exp), streak, longestStreak, lastEvaluated: key });
  });
}

// Runs on app open / tab focus. Catches up on every unevaluated past day (max 31).
export async function evaluatePastDays(uid) {
  const today = dateKey();
  const routines = (await getDocs(routinesCol(uid))).docs.map((d) => ({ id: d.id, ...d.data() }));
  if (!routines.length) return;
  const rest = new Set((await getDocs(collection(db, "users", uid, "restDays"))).docs.map((d) => d.data().day));
  const s = readStats(await getDoc(statsRef(uid)));
  let k = s.lastEvaluated ? addDays(s.lastEvaluated, 1) : routines.map((r) => r.createdKey).sort()[0];
  for (let n = 0; k < today && n < 31; n++, k = addDays(k, 1)) await evaluateDay(uid, k, routines, rest);
}
