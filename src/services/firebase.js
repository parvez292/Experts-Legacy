import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
const firebaseConfig = {
  apiKey: "AIzaSyDvODmF48ofkv-k29zS4q5O92Cpv3NmOxc",
  authDomain: "experts-legacy.firebaseapp.com",
  projectId: "experts-legacy",
  storageBucket: "experts-legacy.firebasestorage.app",
  messagingSenderId: "1078880114887",
  appId: "1:1078880114887:web:15e2c1e48cd611997fc6e2",
  measurementId: "G-QM0DECY6WS",
};
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
// IndexedDB-backed cache: routines, logs and stats stay readable offline.
let firestore;
try { firestore = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch { firestore = getFirestore(app); }
export const auth = getAuth(app);
export const db = firestore;
export const googleProvider = new GoogleAuthProvider();
