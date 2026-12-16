import { useState } from "react";
import { HashRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { useLeaderboardSync } from "./features/leaderboard/useLeaderboardSync";
import { useBuddySync } from "./features/buddy/useBuddySync";
import { useReminders } from "./features/notify/useReminders";
import { useNearby } from "./features/notify/useNearby";
import { useAlarms } from "./features/alarm/useAlarms";
import { useSyncStatus } from "./services/sync";
import { usePwa, applyUpdate, installApp } from "./pwa";
import { getTheme, applyTheme, tourSeen, markTour } from "./theme/theme";
import { getLang, setLang } from "./i18n/translate";
import SyncPill from "./components/SyncPill"; import Menu from "./components/Menu"; import Onboarding from "./components/Onboarding";
import Login from "./pages/Login"; import Home from "./pages/Home"; import Routines from "./pages/Routines"; import Focus from "./pages/Focus";
import RewardsHub from "./pages/RewardsHub"; import Social from "./pages/Social"; import Insights from "./pages/Insights";
import Profile from "./pages/Profile"; import Settings from "./pages/Settings"; import Zen from "./pages/Zen"; import Alarm from "./pages/Alarm"; import Starters from "./pages/Starters";
import "./styles/app.css"; import "./styles/polish.css"; import "./styles/insights.css"; import "./styles/advanced.css"; import "./styles/premium.css";

const TABS = [["/", "Today", "🏠"], ["/routine", "Routine", "📋"], ["/focus", "Focus", "⏱️"], ["/rewards", "Rewards", "🏆"], ["/social", "Social", "👥"], ["/insights", "Insights", "📊"]];
function Shell() {
  const { user, profile, loading, logout } = useAuth();
  useLeaderboardSync(user, profile); useBuddySync(user);
  const [rem, dismiss] = useReminders(user); const [near, clearNear] = useNearby(user); const sync = useSyncStatus(user?.uid);
  const [ring, stopRing, snoozeRing] = useAlarms(); const pwa = usePwa();
  const [menu, setMenu] = useState(false); const [theme, setThemeS] = useState(getTheme()); const [lang, setLangS] = useState(getLang()); const [tour, setTour] = useState(!tourSeen());
  if (loading) return <div className="center" role="status">Loading…</div>;
  if (!user) return <Login />;
  const closeTour = () => { markTour(); setTour(false); };
  return (
    <div className="shell">
      <header className="top"><img src="./logo.png" alt="" width="32" height="32" /><strong style={{ flex: 1 }} data-notranslate>Experts Legacy</strong>
        <SyncPill sync={sync} /><button className="menubtn" aria-label="Menu" onClick={() => setMenu(true)}>☰</button></header>
      {pwa.update && <div className="reminder" role="status"><span>A new version is available.</span><button className="btn" onClick={applyUpdate}>Refresh now</button></div>}
      {ring && <div className="reminder" role="alert"><span>⏰ {ring.label} · {ring.time}</span><span className="row"><button className="btn" onClick={snoozeRing}>Snooze</button><button className="btn" onClick={stopRing}>Stop</button></span></div>}
      {rem && <div className="reminder" role="alert"><span>{rem.title} starts {rem.diff ? `in ${rem.diff} min` : "now"} ({rem.start})</span><button className="btn" onClick={dismiss}>Dismiss</button></div>}
      {near && <div className="reminder" role="alert"><span>You are near {near.label || "a task's place"}: {near.title}</span><button className="btn" onClick={clearNear}>Dismiss</button></div>}
      {sync.note && <div className="reminder" role="status"><span>{sync.note}</span></div>}
      <main className="content"><Routes>
        <Route path="/" element={<Home />} /><Route path="/routine" element={<Routines />} /><Route path="/focus" element={<Focus />} />
        <Route path="/rewards/:tab?" element={<RewardsHub />} /><Route path="/social/:tab?" element={<Social />} /><Route path="/insights/:tab?" element={<Insights />} />
        <Route path="/profile" element={<Profile />} /><Route path="/settings" element={<Settings />} /><Route path="/zen" element={<Zen />} />
        <Route path="/alarm" element={<Alarm />} /><Route path="/starters" element={<Starters />} />
        <Route path="*" element={<Navigate to="/" />} /></Routes></main>
      <nav className="tabs" aria-label="Main">{TABS.map(([to, n, i]) => <NavLink key={to} to={to} end={to === "/"}><span className="ti" aria-hidden>{i}</span>{n}</NavLink>)}</nav>
      <Menu open={menu} onClose={() => setMenu(false)} theme={theme} setTheme={(t) => { applyTheme(t); setThemeS(t); }} lang={lang} setLang={(l) => { setLang(l); setLangS(l); }}
        canInstall={pwa.install} onInstall={installApp} onTour={() => setTour(true)} onLogout={logout} />
      {tour && <Onboarding onClose={closeTour} />}
    </div>
  );
}
export default function App() { return <AuthProvider><HashRouter><Shell /></HashRouter></AuthProvider>; }
