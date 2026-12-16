import { useEffect, useState } from "react";
import { collection, doc, getDoc, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../services/firebase";
export function useFriends(u) {
  const [list, setList] = useState([]);
  useEffect(() => onSnapshot(query(collection(db, "friendships"), where("members", "array-contains", u)), async (s) => {
    setList(await Promise.all(s.docs.map(async (d) => { const members = d.data().members, uid = members.find((m) => m !== u);
      const p = await getDoc(doc(db, "users", uid)); return { id: d.id, uid, members, username: p.data()?.username || "User" }; })));
  }), [u]);
  return list;
}
