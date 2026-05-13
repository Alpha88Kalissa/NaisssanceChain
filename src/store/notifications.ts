import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db, collection, doc, setDoc, onSnapshot, updateDoc, serverTimestamp, query, orderBy } from "@/lib/firebase";
import { safeDateStr } from "@/lib/dateUtils";

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean;
  createdAt: string;
}

interface NotifState {
  notifications: Notification[];
  add: (n: Omit<Notification, "id" | "read" | "createdAt">) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  unreadCount: () => number;
  loadFromFirestore: () => () => void;
}

export const useNotifications = create<NotifState>()(
  persist(
    (set, get) => ({
      notifications: [],
      add: (n) => {
        const notif = { ...n, id: `n-${Date.now()}`, read: false, createdAt: new Date().toISOString() };
        set({ notifications: [notif, ...get().notifications] });
        setDoc(doc(db, "notifications", notif.id), { ...notif, createdAtTimestamp: serverTimestamp() }).catch(console.warn);
      },
      markRead: (id) => {
        set({ notifications: get().notifications.map(n => n.id === id ? { ...n, read: true } : n) });
        updateDoc(doc(db, "notifications", id), { read: true }).catch(console.warn);
      },
      markAllRead: () => {
        const notifs = get().notifications;
        set({ notifications: notifs.map(n => ({ ...n, read: true })) });
        notifs.filter(n => !n.read).forEach(n => updateDoc(doc(db, "notifications", n.id), { read: true }).catch(console.warn));
      },
      unreadCount: () => get().notifications.filter(n => !n.read).length,
      loadFromFirestore: () => {
        const unsub = onSnapshot(collection(db, "notifications"), (snap) => {
          const notifs = snap.docs.map(d => {
            const data = d.data();
            const createdAt = data.createdAt && typeof data.createdAt === "string"
              ? data.createdAt
              : safeDateStr(data.createdAt || data.createdAtTimestamp);
            return {
              ...data,
              id: d.id,
              createdAt,
            } as Notification;
          }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          set({ notifications: notifs });
        });
        return unsub;
      },
    }),
    { name: "nc-notifications" }
  )
);