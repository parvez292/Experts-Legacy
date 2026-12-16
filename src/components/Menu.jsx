import { useEffect } from "react";
import { NavLink } from "react-router-dom";
const GROUPS = [
  ["Explore", [["/social/board", "🏅", "Leaderboard"], ["/social/friends", "👥", "Friends"], ["/social/chat", "💬", "Chat"], ["/social/gifts", "🎁", "Gifts"], ["/social/market", "📚", "Templates"], ["/social/buddy", "🤝", "Buddy"]]],
  ["Growth", [["/insights/a", "📊", "Analytics"], ["/insights/h", "🗓️", "History"], ["/rewards/s", "🛍️", "Avatar shop"], ["/rewards/r", "🎯", "Daily quests"]]],
  ["Tools", [["/zen", "🧘", "Zen mode"], ["/alarm", "⏰", "Set alarm"], ["/starters", "🧩", "Starter templates"], ["/settings", "⚙️", "Settings"], ["/profile", "👤", "Profile"]]],
];
const Seg = ({ value, set, opts }) => <div className="seg" role="group">{opts.map(([v, n]) => <button key={v} className={value === v ? "on" : ""} aria-pressed={value === v} onClick={() => set(v)}>{n}</button>)}</div>;
export default function Menu({ open, onClose, theme, setTheme, lang, setLang, canInstall, onInstall, onTour, onLogout }) {
  useEffect(() => { if (!open) return; const k = (e) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
        <div className="row between"><strong className="eyebrow">Menu</strong><button className="btn" onClick={onClose} aria-label="Close">✕</button></div>
        {GROUPS.map(([g, items]) => <div key={g} className="stack"><p className="eyebrow">{g}</p>
          {items.map(([to, i, n]) => <NavLink key={to} to={to} className="mi" onClick={onClose}><span aria-hidden>{i}</span>{n}</NavLink>)}</div>)}
        <div className="stack"><p className="eyebrow">Preferences</p>
          <label>Theme<Seg value={theme} set={setTheme} opts={[["system", "System"], ["light", "Light"], ["dark", "Dark"], ["amoled", "AMOLED"]]} /></label>
          <label>Language<span data-notranslate><Seg value={lang} set={setLang} opts={[["en", "English"], ["bn", "বাংলা"]]} /></span></label></div>
        <div className="stack"><p className="eyebrow">App</p>
          {canInstall && <button className="btn" onClick={onInstall}>Install app</button>}
          <button className="btn" onClick={() => { onClose(); onTour(); }}>Replay tutorial</button>
          <button className="btn" onClick={onLogout}>Sign out</button></div>
      </aside>
    </div>
  );
}
