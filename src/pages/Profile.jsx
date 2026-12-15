import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { uploadImage } from "../services/imgbb";
export default function Profile() {
  const { profile, saveProfile, logout } = useAuth();
  const [name, setName] = useState(profile?.username || "");
  const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false);
  const run = async (fn, ok) => { setBusy(true); setStatus(""); try { await fn(); setStatus(ok); } catch (e) { setStatus(e.message); } finally { setBusy(false); } };
  return (
    <section className="stack">
      <h2>Profile</h2>
      <div className="card stack">
        {profile?.photoURL ? <img className="avatar" src={profile.photoURL} alt="Your profile" /> : <div className="avatar" aria-hidden />}
        <label>Profile picture<input type="file" accept="image/*" disabled={busy}
          onChange={(e) => e.target.files[0] && run(async () => saveProfile({ photoURL: await uploadImage(e.target.files[0]) }), "Picture updated.")} /></label>
        <label>Username<input value={name} minLength={3} maxLength={24} onChange={(e) => setName(e.target.value)} /></label>
        <button className="btn primary" disabled={busy || name.trim().length < 3} onClick={() => run(() => saveProfile({ username: name.trim() }), "Username saved.")}>Save changes</button>
        {status && <p role="status" className="muted">{status}</p>}
        <button className="btn" onClick={logout}>Sign out</button>
      </div>
    </section>
  );
}
