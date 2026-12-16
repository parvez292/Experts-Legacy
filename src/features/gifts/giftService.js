import { collection, doc, getDoc, getDocs, setDoc, query, where, runTransaction, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
import { statsRef } from "../routines/routineService";
import { DEFAULT_STATS } from "../gamification/config";

export const GIFT_MAX = 100, GIFT_DAILY = 200; // per-gift cap is also enforced by security rules
const stat = (s) => ({ ...DEFAULT_STATS, ...(s.exists() ? s.data() : {}) });
const note = (tx, u, amount, n) => tx.set(doc(collection(db, "users", u, "transactions")), { type: "gift", amount, note: n, at: serverTimestamp() });

export async function sendGift(u, fromName, friend, amount, today) {
  if (!Number.isInteger(amount) || amount < 1 || amount > GIFT_MAX) throw new Error(`Send between 1 and ${GIFT_MAX} coins.`);
  const sent = (await getDocs(query(collection(db, "gifts"), where("from", "==", u), where("day", "==", today)))).docs.reduce((n, d) => n + d.data().amount, 0);
  if (sent + amount > GIFT_DAILY) throw new Error(`Daily gift limit is ${GIFT_DAILY} coins. You have sent ${sent} today.`);
  await runTransaction(db, async (tx) => {
    const s = stat(await tx.get(statsRef(u)));
    if (s.coins < amount) throw new Error("Not enough coins.");
    tx.set(statsRef(u), { ...s, coins: s.coins - amount });
    tx.set(doc(collection(db, "gifts")), { from: u, to: friend.uid, toName: friend.username, fromName, amount, status: "pending", day: today, at: serverTimestamp() });
    note(tx, u, -amount, `Gift to ${friend.username}`);
  });
}
export async function claimGift(u, g) {
  if (!(await getDoc(statsRef(u))).exists()) await setDoc(statsRef(u), { ...DEFAULT_STATS });
  await runTransaction(db, async (tx) => {
    const gr = doc(db, "gifts", g.id), [gs, ss] = await Promise.all([tx.get(gr), tx.get(statsRef(u))]);
    if (gs.data().status !== "pending") throw new Error("Already claimed.");
    const s = stat(ss);
    tx.update(gr, { status: "claimed" });
    tx.set(statsRef(u), { ...s, coins: s.coins + g.amount });
    note(tx, u, g.amount, `Gift from ${g.fromName}`);
  });
}
