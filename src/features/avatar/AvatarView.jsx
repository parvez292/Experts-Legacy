import { ITEMS } from "../gamification/catalog";
export default function AvatarView({ equipped = {}, size = 120 }) {
  const g = (s) => ITEMS.find((i) => i.id === equipped[s]);
  const hat = g("hat"), acc = g("accessory");
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="Your avatar">
      <rect width="100" height="100" rx="18" fill={g("background")?.color || "#f1ead8"} />
      <path d="M16 100c0-24 15-34 34-34s34 10 34 34z" fill={g("outfit")?.color || "#0b1f3a"} />
      <circle cx="50" cy="45" r="19" fill={g("style")?.color || "#e8bf9a"} />
      <circle cx="43" cy="44" r="2" fill="#222" /><circle cx="57" cy="44" r="2" fill="#222" />
      <path d="M43 53q7 5 14 0" stroke="#222" fill="none" strokeWidth="2" strokeLinecap="round" />
      {hat?.kind === "cap" && <path d="M29 40q21-30 42 0zM60 38h18v4H60z" fill={hat.color} />}
      {hat?.kind === "crown" && <path d="M32 30l6-14 12 10 12-10 6 14z" fill={hat.color} />}
      {acc?.kind === "glasses" && <g stroke="#222" strokeWidth="2" fill="none"><circle cx="43" cy="44" r="6" /><circle cx="57" cy="44" r="6" /><path d="M49 44h2" /></g>}
      {acc?.kind === "medal" && <circle cx="50" cy="78" r="6" fill={acc.color} stroke="#8a6a1c" strokeWidth="1.5" />}
    </svg>
  );
}
