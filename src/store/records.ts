import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db, collection, doc, setDoc, getDocs, updateDoc, deleteDoc, query, orderBy, onSnapshot, serverTimestamp } from "@/lib/firebase";
import { computeRecordHash } from "@/lib/blockchain";
import { normalizePhone, safeDateStr } from "@/lib/dateUtils";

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
  latitude?: number;
  longitude?: number;
  geoAddress?: string;
  blockchainStatus?: "verified" | "unverified" | "compromised";
  blockchainTimestamp?: string;
  integrityVerified?: boolean;
  familyPhones?: string[];
}

export function normalizeBirthRecord(data: any, id: string): BirthRecord {
  const birthDate = data?.birthDate && typeof data.birthDate !== "string" ? safeDateStr(data.birthDate) : (data?.birthDate || "");
  const createdAt = data?.createdAt && typeof data.createdAt === "string" ? data.createdAt : safeDateStr(data?.createdAt || data?.createdAtTimestamp);
  const father = data?.father || {};
  const mother = data?.mother || {};
  const familyPhones = Array.from(new Set([...(data?.familyPhones || []), father.phone, mother.phone].map(normalizePhone).filter(Boolean)));

  return {
    ...data,
    id,
    childFirstName: data?.childFirstName || "",
    childLastName: data?.childLastName || "",
    birthDate,
    sex: data?.sex || "M",
    region: data?.region || "—",
    locality: data?.locality || "",
    father: { lastName: father.lastName || "", firstName: father.firstName || "", age: father.age || "", profession: father.profession || "", phone: father.phone || "" },
    mother: { lastName: mother.lastName || "", firstName: mother.firstName || "", age: mother.age || "", profession: mother.profession || "", phone: mother.phone || "" },
    status: data?.status || "pending",
    createdAt,
    agentId: data?.agentId || "unknown",
    blockchainTimestamp: data?.blockchainTimestamp && typeof data.blockchainTimestamp !== "string" ? safeDateStr(data.blockchainTimestamp) : data?.blockchainTimestamp,
    familyPhones,
  } as BirthRecord;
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
  remove: (id: string) => Promise<void>;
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
        const familyPhones = Array.from(new Set([r.father?.phone, r.mother?.phone].map(normalizePhone).filter(Boolean)));
        const baseRec = { ...r, id, createdAt, status, agentId, prevHash, familyPhones } as BirthRecord;
        const blockchainHash = computeRecordHash(baseRec);
        const blockchainTimestamp = new Date().toISOString();
        const rec: BirthRecord = {
          ...baseRec,
          blockchainHash,
          blockchainStatus: "verified",
          blockchainTimestamp,
          integrityVerified: true,
        };
        set({ records: [rec, ...get().records] });
        // Save to Firestore
        try {
          await setDoc(doc(db, "records", id), {
            ...rec,
            createdAtTimestamp: serverTimestamp(),
          });
          // Audit log
          try {
            const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
            await setDoc(doc(db, "audit_logs", logId), {
              action: "record.create",
              recordId: id,
              userId: agentId,
              status: "success",
              details: `Hash ${blockchainHash.slice(0,10)}…`,
              timestamp: serverTimestamp(),
            });
          } catch {}
        } catch (e) {
          console.warn("Failed to write to Firestore, saved locally", e);
          if (status !== "pending") {
            set({ records: get().records.map(x => x.id === id ? { ...x, status: "pending" } : x) });
          }
        }
        return rec;
      },
      remove: async (id) => {
        set({ records: get().records.filter(r => r.id !== id) });
        try {
          await deleteDoc(doc(db, "records", id));
          await setDoc(doc(db, "logs", `log-${Date.now()}`), {
            action: "Suppression acte",
            detail: `Acte ${id} supprimé`,
            userId: "admin",
            userName: "Administrateur",
            type: "delete",
            createdAt: new Date().toISOString(),
            createdAtTimestamp: serverTimestamp(),
          });
        } catch (e) { console.warn(e); }
      },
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
        try {
          await updateDoc(doc(db, "records", id), { status: "validated" });
          await setDoc(doc(db, "logs", `log-${Date.now()}`), { action: "Validation acte", detail: `Acte ${id} validé`, userId: "admin", userName: "Administrateur", type: "validate", createdAt: new Date().toISOString(), createdAtTimestamp: serverTimestamp() });
          await setDoc(doc(db, "notifications", `n-${Date.now()}`), { title: "Acte validé", message: `L'acte ${id} est validé par l'administration`, type: "success", read: false, recordId: id, createdAt: new Date().toISOString(), createdAtTimestamp: serverTimestamp() });
        } catch (e) { console.warn(e); }
      },
      reject: async (id) => {
        set({ records: get().records.map(r => r.id === id ? { ...r, status: "rejected" } : r) });
        try {
          await updateDoc(doc(db, "records", id), { status: "rejected" });
          await setDoc(doc(db, "logs", `log-${Date.now()}`), { action: "Rejet acte", detail: `Acte ${id} rejeté`, userId: "admin", userName: "Administrateur", type: "reject", createdAt: new Date().toISOString(), createdAtTimestamp: serverTimestamp() });
        } catch (e) { console.warn(e); }
      },
      findById: (id) => get().records.find(r => r.id === id),
      loadFromFirestore: (agentId?: string) => {
        const q2 = agentId
          ? query(collection(db, "records"), orderBy("createdAt", "desc"))
          : query(collection(db, "records"), orderBy("createdAt", "desc"));
        const unsub = onSnapshot(q2, (snap) => {
          let recs = snap.docs.map(d => normalizeBirthRecord(d.data(), d.id));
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