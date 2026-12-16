import { HashRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { useLeaderboardSync } from "./features/leaderboard/useLeaderboardSync";
import { useReminders } from "./features/notify/useReminders";
import { useBuddySync } from "./features/buddy/useBuddySync";
import { useNearby } from "./features/notify/useNearby";
import { useSyncStatus } from "./services/sync";
import SyncPill from "./components/SyncPill";
import Zen from "./pages/Zen";
import Login from "./pages/Login"; import Home from "./pages/Home"; import Routines from "./pages/Routines"; import Focus from "./pages/Focus";
import RewardsHub from "./pages/RewardsHub"; import Social from "./pages/Social"; import Insights from "./pages/Insights";
import Profile from "./pages/Profile"; import Settings from "./pages/Settings";
import "./styles/app.css"; import "./styles/polish.css"; import "./styles/insights.css"; import "./styles/advanced.css";

const TABS = [["/", "Today", "🏠"], ["/routine", "Routine", "📋"], ["/focus", "Focus", "⏱️"], ["/rewards", "Rewards", "🏆"], ["/social", "Social", "👥"], ["/insights", "Insights", "📊"]];
function Shell() {
  const { user, profile, loading } = useAuth();
  useLeaderboardSync(user, profile);
  useBuddySync(user);
  const [rem, dismiss] = useReminders(user);
  const [near, clearNear] = useNearby(user);
  const sync = useSyncStatus(user?.uid);
  if (loading) return <div className="center" role="status">Loading…</div>;
  if (!user) return <Login />;
  return (
    <div className="shell">
      <header className="top"><img src="./logo.svg" alt="" width="32" height="32" /><strong style={{ flex: 1 }}>Experts Legacy</strong><SyncPill sync={sync} /><NavLink className="hlink" to="/zen" aria-label="Zen mode">🧘</NavLink>
        <NavLink className="hlink" to="/settings" aria-label="Settings">⚙️</NavLink><NavLink className="hlink" to="/profile" aria-label="Profile">👤</NavLink></header>
      {rem && <div className="reminder" role="alert"><span>{rem.title} starts {rem.diff ? `in ${rem.diff} min` : "now"} ({rem.start})</span><button className="btn" onClick={dismiss}>Dismiss</button></div>}
      {near && <div className="reminder" role="alert"><span>You are near {near.label || "a task's place"}: {near.title}</span><button className="btn" onClick={clearNear}>Dismiss</button></div>}
      {sync.note && <div className="reminder" role="status"><span>{sync.note}</span></div>}
      <main className="content"><Routes>
        <Route path="/" element={<Home />} /><Route path="/routine" element={<Routines />} /><Route path="/focus" element={<Focus />} />
        <Route path="/rewards" element={<RewardsHub />} /><Route path="/social" element={<Social />} /><Route path="/insights" element={<Insights />} />
        <Route path="/profile" element={<Profile />} /><Route path="/settings" element={<Settings />} /><Route path="/zen" element={<Zen />} />
        <Route path="*" element={<Navigate to="/" />} /></Routes></main>
      <nav className="tabs" aria-label="Main">{TABS.map(([to, n, i]) => <NavLink key={to} to={to} end={to === "/"}><span className="ti" aria-hidden>{i}</span>{n}</NavLink>)}</nav>
    </div>
  );
}
export default function App() { return <AuthProvider><HashRouter><Shell /></HashRouter></AuthProvider>; }
