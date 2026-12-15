import { useAuth } from "../contexts/AuthContext";
export default function Home() {
  const { profile } = useAuth();
  const d = new Date();
  return (
    <section className="stack">
      <h2>{d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h2>
      <p className="muted">Welcome, {profile?.username}.</p>
      <div className="card"><h3>Your routine</h3>
        <p className="muted">Routine creation arrives in Phase 2. Your account and profile are ready.</p></div>
    </section>
  );
}
