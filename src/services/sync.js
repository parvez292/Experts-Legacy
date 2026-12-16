import { useEffect, useState } from "react";
import { getDoc } from "firebase/firestore";
import { qAdd, qAll, qDel } from "./offlineQueue";
import { completeTask, logRef } from "../features/routines/routineService";

let status = navigator.onLine ? "online" : "offline", note = "", pending = 0, running = false;
const subs = new Set(), emit = () => subs.forEach((f) => f());
const set = (s, n = "") => { status = s; note = n; emit(); };
export const getSync = () => ({ status, note, pending });

// opId = uid:day:task, so the same completion can never be queued twice.
export async function completeOrQueue(uid, r, key) {
  const queue = async () => { await qAdd({ opId: `${uid}:${key}:${r.id}`, uid, routineId: r.id, priority: r.priority, key, at: Date.now() }); pending++; emit(); };
  if (!navigator.onLine) return queue();
  try { await completeTask(uid, r, key); } catch (e) { if (!navigator.onLine || e.code === "unavailable") return queue(); throw e; }
}
export async function processQueue(uid) {
  if (running || !navigator.onLine) return;
  const ops = (await qAll()).filter((o) => o.uid === uid); pending = ops.length;
  if (!ops.length) { if (status === "offline") set("online"); return; }
  running = true; set("syncing"); let conflicts = 0, failed = false;
  for (const op of ops) {
    try {
      const log = (await getDoc(logRef(uid, op.key))).data() || {};
      // Server wins: a day already evaluated as missed is never rewarded from stale offline data.
      if (log.evaluated && !log.completed?.[op.routineId]) conflicts++;
      else await completeTask(uid, { id: op.routineId, priority: op.priority }, op.key); // idempotent
      await qDel(op.opId);
    } catch { failed = true; }
  }
  running = false; pending = (await qAll()).filter((o) => o.uid === uid).length;
  set(failed ? "failed" : "done", conflicts ? `${conflicts} task(s) were already counted as missed on the server and got no reward.` : "");
  if (!failed) setTimeout(() => { if (status === "done") set("online"); }, 4000);
  if (conflicts) setTimeout(() => { note = ""; emit(); }, 10000);
}
export function useSyncStatus(uid) {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1); subs.add(f);
    if (!uid) return () => subs.delete(f);
    const on = () => { set("online"); processQueue(uid); }, off = () => set("offline");
    window.addEventListener("online", on); window.addEventListener("offline", off);
    processQueue(uid).catch(() => {}); const t = setInterval(() => processQueue(uid).catch(() => {}), 30000);
    return () => { subs.delete(f); window.removeEventListener("online", on); window.removeEventListener("offline", off); clearInterval(t); };
  }, [uid]);
  return getSync();
}
export function usePending(key) {
  const [s, setS] = useState(new Set());
  useEffect(() => { const load = () => qAll().then((ops) => setS(new Set(ops.filter((o) => o.key === key).map((o) => o.routineId)))).catch(() => {});
    load(); subs.add(load); return () => subs.delete(load); }, [key]);
  return s;
}
