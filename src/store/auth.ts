import { create } from "zustand";
import { persist } from "zustand/middleware";
import { auth, db, firebaseLogin, firebaseLoginFamilyWithPhone, firebaseLogout, onAuthStateChanged, doc, getDoc, setDoc, serverTimestamp } from "@/lib/firebase";
import { normalizePhone } from "@/lib/dateUtils";

export type Role = "agent" | "admin" | "family" | null;

interface AuthState {
  role: Role;
  email: string | null;
  name: string | null;
  uid: string | null;
  phone: string | null;
  region: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginFamily: (phone: string, otp: string, firebaseUserUid?: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (data: { role: Role; email: string | null; name: string | null; uid: string | null; phone?: string | null; region?: string | null }) => void;
  setLoading: (v: boolean) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      role: null,
      email: null,
      name: null,
      uid: null,
      phone: null,
      region: null,
      loading: false,
      login: async (email: string, password: string) => {
        set({ loading: true });
        try {
          const cred = await firebaseLogin(email, password);
          const snap = await getDoc(doc(db, "users", cred.user.uid));
          if (!snap.exists()) throw new Error("Utilisateur non trouvé dans la base");
          const data = snap.data();
          set({
            role: data.role as Role,
            email: data.email,
            name: data.name,
            uid: cred.user.uid,
            phone: data.phone || null,
            region: data.region || null,
            loading: false,
          });
        } catch (e) {
          set({ loading: false });
          throw e;
        }
      },
      loginFamily: async (phone: string, otp: string, firebaseUserUid?: string) => {
        const normalized = normalizePhone(phone);
        if (!normalized || otp.length < 4) throw new Error("Numéro ou code OTP invalide");
        set({ loading: true });
        try {
          const firebaseUser = firebaseUserUid ? { uid: firebaseUserUid } : (auth.currentUser || (await firebaseLoginFamilyWithPhone()).user);
          const uid = firebaseUser.uid;
          const ref = doc(db, "families", uid);
          const snap = await getDoc(ref);
          const familyData = {
            uid,
            phone: normalized,
            name: snap.exists() ? (snap.data().name || `Famille ${normalized.slice(-4)}`) : `Famille ${normalized.slice(-4)}`,
            region: snap.exists() ? (snap.data().region || null) : null,
            childrenIds: snap.exists() ? (snap.data().childrenIds || []) : [],
            lastLoginAt: serverTimestamp(),
          };
          await setDoc(ref, { ...familyData, createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp() }, { merge: true } as any);
          set({ role: "family", email: null, name: familyData.name, uid, phone: normalized, region: familyData.region, loading: false });
        } catch (e) {
          set({ loading: false });
          throw e;
        }
      },
      logout: async () => {
        await firebaseLogout();
        set({ role: null, email: null, name: null, uid: null, phone: null, region: null });
      },
      setUser: (data) => set(data),
      setLoading: (v) => set({ loading: v }),
    }),
    { name: "nc-auth" }
  )
);