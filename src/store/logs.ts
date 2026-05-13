import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db, collection, doc, setDoc, onSnapshot, serverTimestamp, query, orderBy } from "@/lib/firebase";
import { safeDateStr } from "@/lib/dateUtils";

export interface LogEntry {
  id: string;
  action: string;
  detail: string;
  userId: string;
  userName: string;
  type: "create" | "validate" | "reject" | "sync" | "login" | "delete" | "edit" | "info";
  createdAt: string;
}

interface LogState {
  logs: LogEntry[];
  add: (l: Omit<LogEntry, "id" | "createdAt">) => void;
  loadFromFirestore: () => () => void;
}

export const useLogs = create<LogState>()(
  persist(
    (set, get) => ({
      logs: [],
      add: (l) => {
        const entry: LogEntry = { ...l, id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: new Date().toISOString() };
        set({ logs: [entry, ...get().logs].slice(0, 500) });
        setDoc(doc(db, "logs", entry.id), { ...entry, createdAtTimestamp: serverTimestamp() }).catch(console.warn);
      },
      loadFromFirestore: () => {
        const mapDoc = (d: any, fallbackType: LogEntry["type"] = "info") => {
          const data = d.data();
          const createdAt = data.createdAt && typeof data.createdAt === "string"
            ? data.createdAt
            : safeDateStr(data.createdAt || data.createdAtTimestamp || data.timestamp);
          return {
            id: d.id,
            action: data.action || "Action système",
            detail: data.detail || data.details || data.status || "Activité enregistrée",
            userId: data.userId || "system",
            userName: data.userName || data.userId || "NaissanceChain",
            type: data.type || (String(data.action || "").includes("verify") ? "validate" : fallbackType),
            createdAt,
          } as LogEntry;
        };
        const unsub = onSnapshot(collection(db, "logs"), (snap) => {
          const logs = snap.docs.map(d => {
            return mapDoc(d);
          }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          set({ logs: logs.slice(0, 500) });
        }, () => {
          const unsubAudit = onSnapshot(collection(db, "audit_logs"), (snap) => {
            const logs = snap.docs.map(d => mapDoc(d, "validate"))
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            set({ logs: logs.slice(0, 500) });
          }, console.warn);
          return unsubAudit;
        });
        return unsub;
      },
    }),
    { name: "nc-logs" }
  )
);