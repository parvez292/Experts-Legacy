import { collection, doc, writeBatch, increment, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
// Conversation id = friendship id, so only friends can chat (enforced by security rules).
export async function sendMessage(u, friend, text) {
  const b = writeBatch(db), cr = doc(db, "conversations", friend.id);
  b.set(doc(collection(cr, "messages")), { from: u, text, at: serverTimestamp() });
  b.set(cr, { members: friend.members, lastMessage: text.slice(0, 80), lastAt: serverTimestamp(), lastFrom: u, unread: { [friend.uid]: increment(1) } }, { merge: true });
  await b.commit();
}
