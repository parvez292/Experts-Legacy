import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendPasswordResetEmail, updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "../services/firebase";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

async function ensureProfile(user, username) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const name = username || user.displayName || user.email.split("@")[0];
    await setDoc(ref, { username: name, usernameLower: name.toLowerCase(), photoURL: user.photoURL || "", createdAt: serverTimestamp() });
  } else if (!snap.data().usernameLower) {
    await updateDoc(ref, { usernameLower: snap.data().username.toLowerCase() });
  }
  return (await getDoc(ref)).data();
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setUser(u);
    setProfile(u ? await ensureProfile(u).catch(() => null) : null);
    setLoading(false);
  }), []);

  const value = {
    user, profile, loading,
    google: () => signInWithPopup(auth, googleProvider),
    register: async (email, pw, username) => {
      const { user: u } = await createUserWithEmailAndPassword(auth, email, pw);
      await updateProfile(u, { displayName: username });
      setProfile(await ensureProfile(u, username));
    },
    login: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
    reset: (email) => sendPasswordResetEmail(auth, email),
    logout: () => signOut(auth),
    saveProfile: async (data) => {
      await updateDoc(doc(db, "users", user.uid), data.username ? { ...data, usernameLower: data.username.toLowerCase() } : data);
      setProfile((p) => ({ ...p, ...data }));
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
