import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

const msg = (e) => ({
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Use a password of at least 6 characters.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
}[e.code] || "Something went wrong. Check your connection and try again.");

export default function Login() {
  const { google, login, register, reset } = useAuth();
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ email: "", pw: "", username: "" });
  const [err, setErr] = useState(""); const [info, setInfo] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const run = async (fn) => { setErr(""); setInfo(""); setBusy(true);
    try { await fn(); } catch (e) { setErr(msg(e)); } finally { setBusy(false); } };
  const submit = (e) => { e.preventDefault();
    run(() => mode === "login" ? login(f.email, f.pw)
      : mode === "register" ? register(f.email, f.pw, f.username.trim())
      : reset(f.email).then(() => setInfo("Reset link sent. Check your inbox."))); };

  return (
    <main className="auth">
      <img src="./logo.svg" alt="" width="72" height="72" />
      <h1>Experts Legacy</h1>
      <p className="muted">Build a routine you keep.</p>
      <form onSubmit={submit} className="card stack">
        {mode === "register" && <label>Username<input required minLength={3} maxLength={24} value={f.username} onChange={set("username")} /></label>}
        <label>Email<input type="email" required autoComplete="email" value={f.email} onChange={set("email")} /></label>
        {mode !== "reset" && <label>Password<input type="password" required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} value={f.pw} onChange={set("pw")} /></label>}
        {err && <p role="alert" className="error">{err}</p>}
        {info && <p role="status" className="ok">{info}</p>}
        <button className="btn primary" disabled={busy}>{busy ? "Please wait" : mode === "login" ? "Sign in" : mode === "register" ? "Create account" : "Send reset link"}</button>
        {mode !== "reset" && <button type="button" className="btn" disabled={busy} onClick={() => run(google)}>Continue with Google</button>}
        <div className="row links">
          {mode !== "login" && <button type="button" className="link" onClick={() => setMode("login")}>Sign in</button>}
          {mode !== "register" && <button type="button" className="link" onClick={() => setMode("register")}>Create account</button>}
          {mode === "login" && <button type="button" className="link" onClick={() => setMode("reset")}>Forgot password</button>}
        </div>
      </form>
    </main>
  );
}
