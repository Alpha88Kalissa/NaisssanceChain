import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db, collection, doc, setDoc, getDocs, updateDoc, query, orderBy, onSnapshot, serverTimestamp, computeHash } from "@/lib/firebase";

export type RecordStatus = "synced" | "pending" | "error" | "validated" | "rejected";

export interface BirthRecord {
  id: string;
  childFirstName: string;
  childLastName: string;
  birthDate: string; // ISO date
  birthTime?: string;
  sex: "M" | "F";
  region: string;
  locality: string;
  father: { lastName: string; firstName: string; age: string; profession: string; phone?: string };
  mother: { lastName: string; firstName: string; age: string; profession: string; phone?: string };
  status: RecordStatus;
  createdAt: string;
  agentId: string;
  blockchainHash?: string;
  prevHash?: string;
}

function rid() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `NC-2026-${n}`;
}

interface State {
  records: BirthRecord[];
  online: boolean;
  loaded: boolean;
  setOnline: (v: boolean) => void;
  add: (r: Omit<BirthRecord, "id" | "createdAt" | "status" | "agentId"> & { status?: RecordStatus }, agentId?: string) => Promise<BirthRecord>;
  remove: (id: string) => void;
  syncAll: () => Promise<void>;
  validate: (id: string) => Promise<void>;
  reject: (id: string) => Promise<void>;
  findById: (id: string) => BirthRecord | undefined;
  loadFromFirestore: (agentId?: string) => () => void;
  setRecords: (r: BirthRecord[]) => void;
}

export const useRecords = create<State>()(
  persist(
    (set, get) => ({
      records: [],
      online: true,
      loaded: false,
      setOnline: (v) => set({ online: v }),
      add: async (r, agentId = "unknown") => {
        const id = rid();
        const status: RecordStatus = r.status ?? (get().online ? "synced" : "pending");
        const createdAt = new Date().toISOString();
        const records = get().records;
        const prevHash = records.length > 0 ? (records[0].blockchainHash || "0") : "0";
        const dataStr = JSON.stringify({ id, ...r, agentId, createdAt });
        const blockchainHash = await computeHash(dataStr, prevHash);
        const rec: BirthRecord = { ...r, id, createdAt, status, agentId, blockchainHash, prevHash };
        set({ records: [rec, ...get().records] });
        // Save to Firestore
        try {
          await setDoc(doc(db, "records", id), {
            ...rec,
            createdAtTimestamp: serverTimestamp(),
          });
        } catch (e) {
          console.warn("Failed to write to Firestore, saved locally", e);
          if (status !== "pending") {
            set({ records: get().records.map(x => x.id === id ? { ...x, status: "pending" } : x) });
          }
        }
        return rec;
      },
      remove: (id) => set({ records: get().records.filter(r => r.id !== id) }),
      syncAll: async () => {
        const pending = get().records.filter(r => r.status === "pending" || r.status === "error");
        for (const rec of pending) {
          try {
            await setDoc(doc(db, "records", rec.id), { ...rec, status: "synced", createdAtTimestamp: serverTimestamp() });
            set({ records: get().records.map(r => r.id === rec.id ? { ...r, status: "synced" } : r) });
          } catch (e) {
            console.warn("Sync failed for", rec.id, e);
          }
        }
      },
      validate: async (id) => {
        set({ records: get().records.map(r => r.id === id ? { ...r, status: "validated" } : r) });
        try { await updateDoc(doc(db, "records", id), { status: "validated" }); } catch (e) { console.warn(e); }
      },
      reject: async (id) => {
        set({ records: get().records.map(r => r.id === id ? { ...r, status: "rejected" } : r) });
        try { await updateDoc(doc(db, "records", id), { status: "rejected" }); } catch (e) { console.warn(e); }
      },
      findById: (id) => get().records.find(r => r.id === id),
      loadFromFirestore: (agentId?: string) => {
        const q2 = agentId
          ? query(collection(db, "records"), orderBy("createdAt", "desc"))
          : query(collection(db, "records"), orderBy("createdAt", "desc"));
        const unsub = onSnapshot(q2, (snap) => {
          let recs = snap.docs.map(d => ({ ...d.data(), id: d.id } as BirthRecord));
          if (agentId) recs = recs.filter(r => r.agentId === agentId);
          // Merge with local pending records
          const localPending = get().records.filter(r => r.status === "pending" && !recs.find(x => x.id === r.id));
          set({ records: [...localPending, ...recs], loaded: true });
        }, (err) => {
          console.warn("Firestore listen error:", err);
          set({ loaded: true });
        });
        return unsub;
      },
      setRecords: (r) => set({ records: r }),
    }),
    { name: "nc-records" }
  )
);