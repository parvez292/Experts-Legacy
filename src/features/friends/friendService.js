import { collection, doc, getDocs, setDoc, deleteDoc, query, where, limit, writeBatch, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";

export const searchUsers = async (s) => (await getDocs(query(collection(db, "users"),
  where("usernameLower", ">=", s), where("usernameLower", "<=", s + "\uf8ff"), limit(8)))).docs.map((d) => ({ id: d.id, ...d.data() }));

export async function sendRequest(me, meName, other) {
  const ref = doc(db, "friendRequests", `${me}_${other.id}`);
  await deleteDoc(ref).catch(() => {}); // clears an old rejected request
  await setDoc(ref, { from: me, to: other.id, fromName: meName, toName: other.username, status: "pending", at: serverTimestamp() });
}
export async function respond(req, accept) {
  const b = writeBatch(db);
  b.update(doc(db, "friendRequests", req.id), { status: accept ? "accepted" : "rejected" });
  if (accept) b.set(doc(db, "friendships", req.id), { members: [req.from, req.to], at: serverTimestamp() });
  await b.commit();
}
export async function removeFriend(id) {
  const b = writeBatch(db);
  b.delete(doc(db, "friendships", id)); b.delete(doc(db, "friendRequests", id));
  await b.commit();
}
