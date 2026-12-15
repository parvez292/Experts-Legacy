import { HashRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Login from "./pages/Login"; import Home from "./pages/Home"; import Profile from "./pages/Profile";

function Shell() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center" role="status">Loading…</div>;
  if (!user) return <Login />;
  return (
    <div className="shell">
      <header className="top"><img src="./logo.svg" alt="" width="32" height="32" /><strong>Experts Legacy</strong></header>
      <main className="content"><Routes>
        <Route path="/" element={<Home />} /><Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" />} /></Routes></main>
      <nav className="tabs" aria-label="Main"><NavLink to="/" end>Today</NavLink><NavLink to="/profile">Profile</NavLink></nav>
    </div>
  );
}
export default function App() { return <AuthProvider><HashRouter><Shell /></HashRouter></AuthProvider>; }
