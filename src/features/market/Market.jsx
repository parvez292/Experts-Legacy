import { useEffect, useState } from "react";
import { collection, getDocs, onSnapshot, orderBy, limit, query } from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { routinesCol } from "../routines/routineService";
import { publishTemplate, toggleLike, removeTemplate, importTemplate } from "./marketService";

const CATS = ["Student", "Study", "Gym", "Freelancing", "Morning", "Night", "Personal development", "Other"];
export default function Market() {
  const { user, profile } = useAuth(); const u = user.uid;
  const [list, setList] = useState(null); const [n, setN] = useState(20); const [show, setShow] = useState(null); const [form, setForm] = useState(null);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  useEffect(() => onSnapshot(query(collection(db, "marketplace"), orderBy("createdAt", "desc"), limit(n)),
    (s) => setList(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => { setErr("Could not load templates."); setList([]); }), [n]);
  const act = async (fn, ok) => { setErr(""); setMsg(""); try { await fn(); ok && setMsg(ok); } catch { setErr("That did not work. Try again."); } };
  const publish = async (e) => { e.preventDefault();
    const rs = (await getDocs(routinesCol(u))).docs.map((d) => d.data());
    if (!rs.length) return setErr("Add tasks to your routine first.");
    if (!window.confirm(`Publish ${rs.length} task(s) publicly? Titles, times and days are shared. Notes are not.`)) return;
    await act(async () => { await publishTemplate(u, profile.username, form, rs.slice(0, 30)); setForm(null); }, "Template published."); };
  return (
    <section className="stack">
      {msg && <p role="status" className="ok">{msg}</p>}{err && <p role="alert" className="error">{err}</p>}
      {form ? <form className="card stack" onSubmit={publish}><h3>Publish my routine</h3>
        <label>Title<input required maxLength={80} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label>Description<input maxLength={200} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></label>
        <div className="row"><button className="btn primary">Publish</button><button type="button" className="btn" onClick={() => setForm(null)}>Cancel</button></div></form>
        : <button className="btn primary" onClick={() => setForm({ title: "", description: "", category: "Student" })}>Publish my routine</button>}
      {list === null ? <p className="muted" role="status">Loading…</p> : !list.length ? <div className="card"><p className="muted">No templates yet. Be the first to publish.</p></div>
        : list.map((t) => { const liked = t.likedBy.includes(u); return (
          <div key={t.id} className="card stack">
            <div className="row between"><div><strong>{t.title}</strong><p className="muted">{t.category} · {t.tasks.length} tasks · by {t.ownerName}</p></div>
              <button className="btn" aria-pressed={liked} aria-label={liked ? "Remove like" : "Like"} onClick={() => act(() => toggleLike(t.id, u, liked))}>{liked ? "♥" : "♡"} {t.likedBy.length}</button></div>
            {t.description && <p className="muted">{t.description}</p>}
            {show === t.id && t.tasks.map((k, i) => <p key={i} className="muted">{k.start}–{k.end} · {k.title}</p>)}
            <div className="row"><button className="btn" onClick={() => setShow(show === t.id ? null : t.id)}>{show === t.id ? "Hide tasks" : "View tasks"}</button>
              <button className="btn primary" onClick={() => window.confirm(`Add ${t.tasks.length} tasks to your routine?`) && act(() => importTemplate(u, t), "Added to your routine as your own copy.")}>Import</button>
              {t.ownerUid === u && <button className="btn" onClick={() => window.confirm("Remove this template?") && act(() => removeTemplate(t.id), "Template removed.")}>Delete</button>}</div>
          </div>); })}
      {list?.length >= n && <button className="btn" onClick={() => setN(n + 20)}>Load more</button>}
    </section>
  );
}
