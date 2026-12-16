const L = { online: "Online", offline: "Offline", syncing: "Syncing…", done: "Sync completed", failed: "Sync failed" };
export default function SyncPill({ sync }) {
  return <span className={`pill ${sync.status}`} role="status" aria-live="polite">● {L[sync.status]}{sync.pending ? ` (${sync.pending})` : ""}</span>;
}
