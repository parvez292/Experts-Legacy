import { HashRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { useLeaderboardSync } from "./features/leaderboard/useLeaderboardSync";
import Login from "./pages/Login"; import Home from "./pages/Home"; import Routines from "./pages/Routines";
import Rewards from "./pages/Rewards"; import Shop from "./pages/Shop"; import Social from "./pages/Social"; import Profile from "./pages/Profile";
import "./styles/app.css"; import "./styles/polish.css";

const TABS = [["/", "Today", "🏠"], ["/routine", "Routine", "📋"], ["/rewards", "Rewards", "🏆"], ["/shop", "Shop", "🛍️"], ["/social", "Social", "👥"], ["/profile", "Me", "👤"]];
function Shell() {
  const { user, profile, loading } = useAuth();
  useLeaderboardSync(user, profile);
  if (loading) return <div className="center" role="status">Loading…</div>;
  if (!user) return <Login />;
  return (
    <div className="shell">
      <header className="top"><img src="./logo.svg" alt="" width="32" height="32" /><strong>Experts Legacy</strong></header>
      <main className="content"><Routes>
        <Route path="/" element={<Home />} /><Route path="/routine" element={<Routines />} /><Route path="/rewards" element={<Rewards />} />
        <Route path="/shop" element={<Shop />} /><Route path="/social" element={<Social />} /><Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" />} /></Routes></main>
      <nav className="tabs" aria-label="Main">{TABS.map(([to, n, i]) => <NavLink key={to} to={to} end={to === "/"}><span className="ti" aria-hidden>{i}</span>{n}</NavLink>)}</nav>
    </div>
  );
}
export default function App() { return <AuthProvider><HashRouter><Shell /></HashRouter></AuthProvider>; }
