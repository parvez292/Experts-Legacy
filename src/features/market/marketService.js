import { collection, doc, addDoc, deleteDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from "firebase/firestore";
import { db } from "../../services/firebase";
import { saveRoutine } from "../routines/routineService";

// Only task titles, times, categories, priorities and days are shared. Notes are never published.
export const publishTemplate = (u, name, meta, routines) => addDoc(collection(db, "marketplace"), {
  ownerUid: u, ownerName: name, title: meta.title, description: meta.description, category: meta.category,
  tasks: routines.map((r) => ({ title: r.title, description: r.description || "", category: r.category, start: r.start, end: r.end, priority: r.priority, days: r.days })),
  likedBy: [], createdAt: serverTimestamp() });
export const toggleLike = (id, u, liked) => updateDoc(doc(db, "marketplace", id), { likedBy: liked ? arrayRemove(u) : arrayUnion(u) });
export const removeTemplate = (id) => deleteDoc(doc(db, "marketplace", id));
// Import always creates separate personal copies.
export const importTemplate = (u, t) => Promise.all(t.tasks.map((task) => saveRoutine(u, { ...task, notes: "" })));
