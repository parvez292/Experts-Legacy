import { HashRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Login from "./pages/Login"; import Home from "./pages/Home"; import Routines from "./pages/Routines";
import Rewards from "./pages/Rewards"; import Shop from "./pages/Shop"; import Profile from "./pages/Profile";
import "./styles/app.css";

function Shell() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center" role="status">Loading…</div>;
  if (!user) return <Login />;
  return (
    <div className="shell">
      <header className="top"><img src="./logo.svg" alt="" width="32" height="32" /><strong>Experts Legacy</strong></header>
      <main className="content"><Routes>
        <Route path="/" element={<Home />} /><Route path="/routine" element={<Routines />} /><Route path="/rewards" element={<Rewards />} />
        <Route path="/shop" element={<Shop />} /><Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" />} /></Routes></main>
      <nav className="tabs" aria-label="Main"><NavLink to="/" end>Today</NavLink><NavLink to="/routine">Routine</NavLink><NavLink to="/rewards">Rewards</NavLink><NavLink to="/shop">Shop</NavLink><NavLink to="/profile">Profile</NavLink></nav>
    </div>
  );
}
export default function App() { return <AuthProvider><HashRouter><Shell /></HashRouter></AuthProvider>; }
