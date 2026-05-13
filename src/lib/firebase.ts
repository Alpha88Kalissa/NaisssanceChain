import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, updatePassword, EmailAuthProvider, reauthenticateWithCredential, signInAnonymously, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, getDocs, getDoc, addDoc, updateDoc, query, where, deleteDoc, onSnapshot, serverTimestamp, enableIndexedDbPersistence, orderBy, Timestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDCmacECSidB70aHobWoZp9aUI-9GkLggs",
  authDomain: "naissancechain.firebaseapp.com",
  projectId: "naissancechain",
  storageBucket: "naissancechain.firebasestorage.app",
  messagingSenderId: "728944518745",
  appId: "1:728944518745:web:4057d6fe2a5b60a412f348"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Enable offline persistence
enableIndexedDbPersistence(db).catch((err) => {
  console.warn("Firestore persistence failed:", err.code);
});

// Auth helpers
export const firebaseLogin = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const firebaseLoginFamilyWithPhone = () => signInAnonymously(auth);

export const firebaseSendFamilyOtp = (phone: string, verifier: RecaptchaVerifier) =>
  signInWithPhoneNumber(auth, phone, verifier);

// Create user via secondary app so admin stays logged in
export const firebaseRegisterAgent = async (email: string, password: string) => {
  const secondaryApp = initializeApp(firebaseConfig, "secondary");
  const secondaryAuth = getAuth(secondaryApp);
  try {
    const cred = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    await signOut(secondaryAuth);
    await deleteApp(secondaryApp);
    return cred.user;
  } catch (e) {
    await deleteApp(secondaryApp);
    throw e;
  }
};

export const firebaseLogout = () => signOut(auth);

// Blockchain-style hash
export async function computeHash(data: string, prevHash: string): Promise<string> {
  const enc = new TextEncoder();
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(prevHash + data));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export { onAuthStateChanged, updatePassword, EmailAuthProvider, reauthenticateWithCredential, RecaptchaVerifier, collection, doc, setDoc, getDocs, getDoc, addDoc, updateDoc, query, where, deleteDoc, onSnapshot, serverTimestamp, orderBy, Timestamp };
export type { User } from "firebase/auth";
export { deleteApp };