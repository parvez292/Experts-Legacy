import { useEffect, useState } from "react";
import { collection, doc, getDoc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { searchUsers, sendRequest, respond, removeFriend } from "./friendService";

export default function FriendsPanel() {
  const { user, profile } = useAuth(); const u = user.uid;
  const [q, setQ] = useState(""); const [res, setRes] = useState([]); const [inc, setInc] = useState([]); const [out, setOut] = useState([]);
  const [fr, setFr] = useState([]); const [err, setErr] = useState(""); const [msg, setMsg] = useState("");
  const snap = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }));
  useEffect(() => { const off = [
    onSnapshot(query(collection(db, "friendRequests"), where("to", "==", u), where("status", "==", "pending")), (s) => setInc(snap(s))),
    onSnapshot(query(collection(db, "friendRequests"), where("from", "==", u), where("status", "==", "pending")), (s) => setOut(snap(s))),
    onSnapshot(query(collection(db, "friendships"), where("members", "array-contains", u)), async (s) => {
      setFr(await Promise.all(s.docs.map(async (d) => { const fid = d.data().members.find((m) => m !== u);
        const [p, l] = await Promise.all([getDoc(doc(db, "users", fid)), getDoc(doc(db, "leaderboard", fid))]);
        return { id: d.id, uid: fid, ...(p.data() || {}), level: l.data()?.level || 1, totalExp: l.data()?.totalExp || 0 }; })));
    }),
  ]; return () => off.forEach((f) => f()); }, [u]);
  useEffect(() => { const t = setTimeout(async () => { const s = q.trim().toLowerCase(); if (s.length < 2) return setRes([]);
    try { setRes((await searchUsers(s)).filter((x) => x.id !== u)); } catch { setErr("Search failed."); } }, 400); return () => clearTimeout(t); }, [q, u]);
  const act = async (fn, ok) => { setErr(""); setMsg(""); try { await fn(); ok && setMsg(ok); } catch { setErr("That did not work. Check your connection and try again."); } };
  const state = (id) => fr.some((f) => f.uid === id) ? "Friends" : out.some((r) => r.to === id) ? "Requested" : inc.some((r) => r.from === id) ? "Check requests" : "";
  return (
    <section className="stack">
      {msg && <p role="status" className="ok">{msg}</p>}{err && <p role="alert" className="error">{err}</p>}
      <label>Find people by username<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type at least 2 letters" /></label>
      {res.map((r) => { const st = state(r.id); return (
        <div key={r.id} className="card row between item"><div><strong>{r.username}</strong></div>
          {st ? <span className="muted">{st}</span> : <button className="btn primary" onClick={() => act(() => sendRequest(u, profile.username, r), "Request sent.")}>Add friend</button>}</div>); })}
      {q.trim().length >= 2 && !res.length && <p className="muted">No users found.</p>}
      {inc.length > 0 && <h3>Requests</h3>}
      {inc.map((r) => <div key={r.id} className="card row between item"><strong>{r.fromName}</strong>
        <div className="row"><button className="btn" onClick={() => act(() => respond(r, false))}>Reject</button>
          <button className="btn primary" onClick={() => act(() => respond(r, true), "Friend added.")}>Accept</button></div></div>)}
      <h3>Friends</h3>
      {!fr.length ? <div className="card"><p className="muted">No friends yet. Search for a username above.</p></div>
        : fr.map((f) => <div key={f.id} className="card row between item"><div><strong>{f.username}</strong><p className="muted">Level {f.level} · {f.totalExp} EXP</p></div>
          <button className="btn" onClick={() => window.confirm(`Remove ${f.username}?`) && act(() => removeFriend(f.id))}>Remove</button></div>)}
      {out.length > 0 && <p className="muted">Waiting for: {out.map((r) => r.toName).join(", ")}</p>}
    </section>
  );
}
