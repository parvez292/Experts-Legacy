import { useEffect, useRef, useState } from "react";
import { collection, doc, onSnapshot, orderBy, limit, query, updateDoc, where } from "firebase/firestore";
import { db } from "../../services/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useFriends } from "../friends/useFriends";
import { sendMessage } from "./chatService";
import "../../styles/chat.css";

function ChatView({ friend, conv, onBack }) {
  const { user } = useAuth(); const u = user.uid;
  const [msgs, setMsgs] = useState([]); const [text, setText] = useState(""); const [err, setErr] = useState(""); const last = useRef(0); const end = useRef();
  useEffect(() => onSnapshot(query(collection(db, "conversations", friend.id, "messages"), orderBy("at", "desc"), limit(50)),
    (s) => setMsgs(s.docs.map((d) => ({ id: d.id, ...d.data() })).reverse()), () => {}), [friend.id]);
  const unread = conv?.unread?.[u] || 0;
  useEffect(() => { if (unread > 0) updateDoc(doc(db, "conversations", friend.id), { [`unread.${u}`]: 0 }).catch(() => {}); }, [unread, friend.id, u]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length]);
  const send = async (e) => {
    e.preventDefault(); const t = text.trim(); if (!t) return;
    if (Date.now() - last.current < 1000) return setErr("Slow down a little."); // basic abuse prevention
    last.current = Date.now(); setErr(""); setText("");
    try { await sendMessage(u, friend, t.slice(0, 500)); } catch { setErr("Message not sent. Try again."); setText(t); }
  };
  const lastMine = [...msgs].reverse().find((m) => m.from === u);
  return (
    <section className="stack">
      <div className="row between"><button className="link" onClick={onBack}>← Back</button><strong>{friend.username}</strong></div>
      <div className="msgs" aria-live="polite">{!msgs.length && <p className="muted">Say hello.</p>}
        {msgs.map((m) => <div key={m.id} className={m.from === u ? "bub mine" : "bub"}>{m.text}
          <small>{m.at?.toDate().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{m.id === lastMine?.id && conv?.unread?.[friend.uid] === 0 ? " · Seen" : ""}</small></div>)}
        <div ref={end} /></div>
      {err && <p role="alert" className="error">{err}</p>}
      <form className="row" onSubmit={send}><input style={{ flex: 1 }} aria-label="Message" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder="Write a message" />
        <button className="btn primary">Send</button></form>
    </section>
  );
}
export default function ChatPanel() {
  const { user } = useAuth(); const u = user.uid; const friends = useFriends(u);
  const [convs, setConvs] = useState({}); const [open, setOpen] = useState(null);
  useEffect(() => onSnapshot(query(collection(db, "conversations"), where("members", "array-contains", u)),
    (s) => setConvs(Object.fromEntries(s.docs.map((d) => [d.id, d.data()]))), () => {}), [u]);
  const cur = open && friends.find((f) => f.id === open);
  if (cur) return <ChatView friend={cur} conv={convs[cur.id]} onBack={() => setOpen(null)} />;
  const list = [...friends].sort((a, b) => (convs[b.id]?.lastAt?.seconds || 0) - (convs[a.id]?.lastAt?.seconds || 0));
  return (
    <section className="stack">
      {!list.length ? <div className="card"><p className="muted">Add friends first, then you can chat with them here.</p></div>
        : list.map((f) => { const c = convs[f.id], n = c?.unread?.[u] || 0; return (
          <button key={f.id} className="card row between item" style={{ textAlign: "left", font: "inherit", color: "inherit", cursor: "pointer" }} onClick={() => setOpen(f.id)}>
            <div><strong>{f.username}</strong><p className="muted">{c?.lastMessage || "No messages yet"}</p></div>{n > 0 && <span className="badge">{n}</span>}</button>); })}
    </section>
  );
}
