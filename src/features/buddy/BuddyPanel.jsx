import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, where, setDoc, updateDoc, writeBatch, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useFriends } from "../friends/useFriends";

function Watch({ b, onLeave }) {
  const [s, setS] = useState(undefined);
  useEffect(() => onSnapshot(doc(db, "buddyShares", b.id), (x) => setS(x.exists() ? x.data() : null), () => setS(null)), [b.id]);
  return (
    <div className="card stack"><div className="row between"><strong>{b.ownerName}</strong><button className="btn" onClick={() => onLeave(b)}>Stop watching</button></div>
      {s === undefined ? <p className="muted">Loading…</p> : s === null ? <p className="muted">No update yet. Progress appears after {b.ownerName} opens the app.</p> : <>
        <div className="bar"><i style={{ width: (s.total ? Math.round((s.done / s.total) * 100) : 0) + "%" }} /></div>
        <p>{s.done}/{s.total} tasks today · streak {s.streak} · level {s.level}</p>
        {s.missed?.length > 0 && <p className="error">Missed yesterday: {s.missed.join(", ")}</p>}
        <p className="muted">Last updated {s.at?.toDate().toLocaleString()} (when they last had the app open).</p></>}</div>
  );
}
export default function BuddyPanel() {
  const { user, profile } = useAuth(); const u = user.uid; const friends = useFriends(u);
  const [mine, setMine] = useState([]); const [watching, setW] = useState([]); const [who, setWho] = useState(""); const [notify, setNotify] = useState(false);
  const [err, setErr] = useState(""); const [msg, setMsg] = useState("");
  const snap = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }));
  useEffect(() => { const off = [onSnapshot(query(collection(db, "buddies"), where("owner", "==", u)), (s) => setMine(snap(s)), () => {}),
    onSnapshot(query(collection(db, "buddies"), where("buddy", "==", u)), (s) => setW(snap(s)), () => {})]; return () => off.forEach((f) => f()); }, [u]);
  const act = async (fn, ok) => { setErr(""); setMsg(""); try { await fn(); ok && setMsg(ok); } catch { setErr("That did not work. Check your connection and try again."); } };
  const free = friends.filter((f) => !mine.some((b) => b.buddy === f.uid)), pick = free.find((f) => f.uid === who) || free[0];
  const end = (b) => { const bt = writeBatch(db); bt.delete(doc(db, "buddyShares", b.id)); bt.delete(doc(db, "buddies", b.id)); return bt.commit(); };
  return (
    <section className="stack">
      <p className="muted">An accountability buddy is a trusted friend who can see your daily progress. You choose what is shared and can stop at any time.</p>
      {msg && <p role="status" className="ok">{msg}</p>}{err && <p role="alert" className="error">{err}</p>}
      {watching.filter((b) => b.status === "pending").map((b) => <div key={b.id} className="card stack"><p><b>{b.ownerName}</b> asked you to be their accountability buddy. You will see their daily progress{b.notifyMissed ? " and the names of tasks they miss" : ""}.</p>
        <div className="row"><button className="btn primary" onClick={() => act(() => updateDoc(doc(db, "buddies", b.id), { status: "active" }), "You are now their buddy.")}>Accept</button>
          <button className="btn" onClick={() => act(() => end(b))}>Decline</button></div></div>)}
      <h3>Invite a buddy</h3>
      {!pick ? <div className="card"><p className="muted">{friends.length ? "All your friends are already buddies." : "Add a friend first."}</p></div> :
        <div className="card stack">
          <label>Friend<select value={pick.uid} onChange={(e) => setWho(e.target.value)}>{free.map((f) => <option key={f.uid} value={f.uid}>{f.username}</option>)}</select></label>
          <label className="row between"><span>Also share names of tasks I miss</span><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /></label>
          <p className="muted">They will see: tasks done today, streak and level{notify ? ", and the titles of tasks you missed yesterday" : ""}. Nothing else.</p>
          <button className="btn primary" onClick={() => act(() => setDoc(doc(db, "buddies", `${u}_${pick.uid}`), { owner: u, buddy: pick.uid, ownerName: profile.username, buddyName: pick.username, status: "pending", notifyMissed: notify, at: serverTimestamp() }), "Invitation sent.")}>Send invitation</button></div>}
      {mine.length > 0 && <h3>My buddies</h3>}
      {mine.map((b) => <div key={b.id} className="card stack"><div className="row between"><strong>{b.buddyName}</strong><span className="muted">{b.status === "active" ? "Active" : "Invitation pending"}</span></div>
        <label className="row between"><span>Share names of missed tasks</span><input type="checkbox" checked={b.notifyMissed} onChange={(e) => act(() => updateDoc(doc(db, "buddies", b.id), { notifyMissed: e.target.checked }))} /></label>
        <button className="btn" onClick={() => window.confirm(`Stop sharing with ${b.buddyName}?`) && act(() => end(b), "Sharing stopped.")}>Revoke access</button></div>)}
      {watching.some((b) => b.status === "active") && <h3>People I am watching</h3>}
      {watching.filter((b) => b.status === "active").map((b) => <Watch key={b.id} b={b} onLeave={(x) => act(() => end(x))} />)}
    </section>
  );
}
