import { create } from "zustand";
import { persist } from "zustand/middleware";
import { auth, db, firebaseLogin, firebaseLogout, onAuthStateChanged, doc, getDoc } from "@/lib/firebase";

export type Role = "agent" | "admin" | null;

interface AuthState {
  role: Role;
  email: string | null;
  name: string | null;
  uid: string | null;
  phone: string | null;
  region: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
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