import { collection, getDocs, query, where, documentId } from "firebase/firestore";
import { db } from "../../services/firebase";
import { parseKey, DAYS } from "../../utils/date";

export const loadLogs = async (u, from, to) => (await getDocs(query(collection(db, "users", u, "dailyLogs"),
  where(documentId(), ">=", from), where(documentId(), "<=", to)))).docs.map((d) => ({ day: d.id, ...d.data() }));
export const loadSessions = async (u, from) => (await getDocs(query(collection(db, "users", u, "focusSessions"),
  where("day", ">=", from)))).docs.map((d) => ({ id: d.id, ...d.data() }));

// Rates use evaluated (finished) days only, so today's unfinished tasks never count as missed.
export function periodStats(logs, sessions) {
  let completed = 0, ec = 0, missed = 0, exp = 0, penalty = 0, perfect = 0, days = 0;
  for (const l of logs) {
    const c = Object.keys(l.completed || {}).length; completed += c; exp += l.expEarned || 0;
    if (l.evaluated) { const m = (l.missed || []).length; ec += c; missed += m; penalty += l.penalty || 0;
      if (c + m > 0) { days++; if (m === 0) perfect++; } }
  }
  const focusMin = sessions.reduce((n, s) => n + (s.minutes || 0), 0);
  return { completed, missed, pct: ec + missed ? Math.round((ec / (ec + missed)) * 100) : 0, exp, penalty, perfect, days, focusMin };
}
// Transparent 0-100 score: completion 50 + perfect days 25 + streak 15 + focus 10.
export function score(st, streak, n) {
  const f = [
    { name: "Task completion", pts: Math.round((st.pct / 100) * 50), max: 50 },
    { name: "Perfect days", pts: st.days ? Math.round((st.perfect / st.days) * 25) : 0, max: 25 },
    { name: "Current streak (7 days = full)", pts: Math.round((Math.min(streak, 7) / 7) * 15), max: 15 },
    { name: "Focus time (30 min/day = full)", pts: Math.round(Math.min(1, st.focusMin / (n * 30)) * 10), max: 10 },
  ];
  return { total: f.reduce((a, x) => a + x.pts, 0), factors: f };
}
// Rule-based tips from recorded data. No AI is involved.
export function failureInsights(logs, titles) {
  const byTask = {}, byDow = {};
  for (const l of logs) for (const id of l.missed || []) { byTask[id] = (byTask[id] || 0) + 1; const d = parseKey(l.day).getDay(); byDow[d] = (byDow[d] || 0) + 1; }
  const top = Object.entries(byTask).map(([id, n]) => ({ title: titles[id] || "Deleted task", count: n })).sort((a, b) => b.count - a.count).slice(0, 5);
  const tips = [];
  if (top[0]?.count >= 3) tips.push(`"${top[0].title}" was missed ${top[0].count} times. Try a different time slot, a shorter duration, or a lower priority.`);
  const worst = Object.entries(byDow).sort((a, b) => b[1] - a[1])[0];
  if (worst && worst[1] >= 3) tips.push(`Most misses fall on ${DAYS[worst[0]]}days (${worst[1]}). Consider a lighter schedule that day, or use a rest day.`);
  if (!top.length) tips.push("No missed tasks recorded in this period. Keep going.");
  return { top, tips };
}
