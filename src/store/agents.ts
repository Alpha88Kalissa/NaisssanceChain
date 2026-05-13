import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db, collection, doc, setDoc, getDocs, updateDoc, deleteDoc, onSnapshot, serverTimestamp, firebaseRegisterAgent } from "@/lib/firebase";

export interface Agent {
  id: string;
  name: string;
  email: string;
  phone: string;
  region: string;
  locality: string;
  status: "active" | "inactive";
  createdAt: string;
}

interface AgentsState {
  agents: Agent[];
  loaded: boolean;
  add: (a: Omit<Agent, "id" | "createdAt"> & { password: string; locality?: string }) => Promise<Agent>;
  remove: (id: string) => Promise<void>;
  toggle: (id: string) => Promise<void>;
  loadFromFirestore: () => () => void;
}

export const useAgents = create<AgentsState>()(
  persist(
    (set, get) => ({
      agents: [],
      loaded: false,
      add: async (a) => {
        // Create Firebase Auth user
        const fbUser = await firebaseRegisterAgent(a.email, a.password);
        const uid = fbUser.uid;
        const agent: Agent = {
          id: uid,
          name: a.name,
          email: a.email,
          phone: a.phone,
          region: a.region,
          locality: a.locality || "",
          status: a.status,
          createdAt: new Date().toISOString(),
        };
        // Write to users collection with role
        await setDoc(doc(db, "users", uid), {
          name: a.name,
          email: a.email,
          phone: a.phone,
          region: a.region,
          locality: a.locality || "",
          role: "agent",
          status: a.status,
          createdAt: serverTimestamp(),
        });
        set({ agents: [...get().agents, agent] });
        return agent;
      },
      remove: async (id) => {
        set({ agents: get().agents.filter(a => a.id !== id) });
        try { await deleteDoc(doc(db, "users", id)); } catch (e) { console.warn(e); }
      },
      toggle: async (id) => {
        const agent = get().agents.find(a => a.id === id);
        if (!agent) return;
        const newStatus = agent.status === "active" ? "inactive" : "active";
        set({ agents: get().agents.map(a => a.id === id ? { ...a, status: newStatus } : a) });
        try { await updateDoc(doc(db, "users", id), { status: newStatus }); } catch (e) { console.warn(e); }
      },
      loadFromFirestore: () => {
        const unsub = onSnapshot(collection(db, "users"), (snap) => {
          const agents = snap.docs
            .map(d => ({ ...d.data(), id: d.id } as any))
            .filter((u: any) => u.role === "agent")
            .map((u: any): Agent => ({
              id: u.id,
              name: u.name || "",
              email: u.email || "",
              phone: u.phone || "",
              region: u.region || "",
              locality: u.locality || "",
              status: u.status || "active",
              createdAt: u.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
            }));
          set({ agents, loaded: true });
        });
        return unsub;
      },
    }),
    { name: "nc-agents" }
  )
);