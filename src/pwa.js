import { useEffect, useState } from "react";
let waiting = null, deferred = null; const subs = new Set(), emit = () => subs.forEach((f) => f());
export function registerSW() {
  if (!("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").then((reg) => {
    const check = () => { if (reg.waiting && navigator.serviceWorker.controller) { waiting = reg.waiting; emit(); } };
    check();
    reg.addEventListener("updatefound", () => { const w = reg.installing; w?.addEventListener("statechange", () => { if (w.state === "installed") check(); }); });
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {}));
}
export function applyUpdate() {
  if (!waiting) return; let done = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!done) { done = true; location.reload(); } });
  waiting.postMessage("SKIP_WAITING");
}
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; emit(); });
export async function installApp() { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; emit(); }
export function usePwa() {
  const [, t] = useState(0);
  useEffect(() => { const f = () => t((n) => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  return { update: !!waiting, install: !!deferred };
}
