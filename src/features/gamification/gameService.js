import { collection, doc, getDocs, setDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
import { DEFAULT_STATS, CONFIG, levelFromExp } from "./config";
import { DEFAULT_INV, ACHIEVEMENTS } from "./catalog";
import { statsRef } from "../routines/routineService";
import { addDays, parseKey } from "../../utils/date";

export const invRef = (u) => doc(db, "users", u, "inventory", "main");
const stat = (snap) => ({ ...DEFAULT_STATS, ...(snap.exists() ? snap.data() : {}) });
const logTx = (tx, u, type, amount, note) =>
  tx.set(doc(collection(db, "users", u, "transactions")), { type, amount, note, at: serverTimestamp() });

export async function buyItem(u, item) {
  await runTransaction(db, async (tx) => {
    const [ss, is] = await Promise.all([tx.get(statsRef(u)), tx.get(invRef(u))]);
    const s = stat(ss), inv = is.exists() ? is.data() : DEFAULT_INV;
    if (inv.owned.includes(item.id)) throw new Error("You already own this item.");
    if (item.minLevel && s.level < item.minLevel) throw new Error(`Reach level ${item.minLevel} first.`);
    if (item.ach && !(await tx.get(doc(db, "users", u, "achievements", item.ach))).exists()) throw new Error("Unlock the required achievement first.");
    if (s.coins < item.price) throw new Error("Not enough coins.");
    tx.set(statsRef(u), { ...s, coins: s.coins - item.price });
    tx.set(invRef(u), { ...inv, owned: [...inv.owned, item.id] });
    if (item.price) logTx(tx, u, "purchase", -item.price, item.name);
  });
}
export const equipItem = (u, inv, item) =>
  setDoc(invRef(u), { owned: inv.owned, equipped: { ...inv.equipped, [item.slot]: item.id } });

export async function claimQuest(u, key, q) {
  await runTransaction(db, async (tx) => {
    const qr = doc(db, "users", u, "quests", key);
    const [qs, ss] = await Promise.all([tx.get(qr), tx.get(statsRef(u))]);
    const claimed = qs.exists() ? qs.data().claimed || {} : {};
    if (claimed[q.id]) throw new Error("Already claimed today.");
    const s = stat(ss), exp = s.exp + q.exp;
    tx.set(qr, { claimed: { ...claimed, [q.id]: true } }, { merge: true });
    tx.set(statsRef(u), { ...s, exp, level: levelFromExp(exp), coins: s.coins + q.coins });
    logTx(tx, u, "quest", q.coins, q.title);
  });
}
export const setHidden = (u, hidden) => setDoc(doc(db, "users", u, "quests", "prefs"), { hidden });

export async function unlockAchievements(u, stats) {
  const got = [];
  for (const a of ACHIEVEMENTS.filter((x) => x.ok(stats))) {
    await runTransaction(db, async (tx) => {
      const ar = doc(db, "users", u, "achievements", a.id);
      const [as, ss] = await Promise.all([tx.get(ar), tx.get(statsRef(u))]);
      if (as.exists()) return; // each achievement is awarded once
      tx.set(ar, { unlockedAt: serverTimestamp() });
      tx.set(statsRef(u), { ...stat(ss), coins: stat(ss).coins + a.coins });
      logTx(tx, u, "achievement", a.coins, a.name);
      got.push(a.name);
    });
  }
  return got;
}

export const weekKey = (today) => addDays(today, -((parseKey(today).getDay() + 6) % 7));
export async function claimRestDay(u, today) {
  const ids = (await getDocs(collection(db, "users", u, "restDays"))).docs.map((d) => ({ id: d.id, ...d.data() }));
  const wk = weekKey(today), used = ids.filter((r) => r.id.startsWith(wk + "_"));
  if (used.some((r) => r.day === today)) throw new Error("Today is already a rest day.");
  if (used.length >= CONFIG.restDaysPerWeek) throw new Error("No rest days left this week.");
  await setDoc(doc(db, "users", u, "restDays", `${wk}_${used.length + 1}`), { day: today });
}
