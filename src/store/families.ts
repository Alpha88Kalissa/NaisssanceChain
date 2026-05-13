import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db, collection, doc, getDoc, onSnapshot, query, setDoc, serverTimestamp, where } from "@/lib/firebase";
import { buildQRPayload, parseQRPayload, verifyRecordIntegrity } from "@/lib/blockchain";
import { normalizePhone, safeDateStr } from "@/lib/dateUtils";
import { normalizeBirthRecord, type BirthRecord } from "@/store/records";

export interface FamilyProfile {
  uid: string;
  phone: string;
  name: string;
  region?: string | null;
  childrenIds: string[];
  createdAt?: string;
}

export interface FamilyActivity {
  id: string;
  type: "link" | "download" | "verify" | "view" | "sync";
  title: string;
  detail: string;
  recordId?: string;
  createdAt: string;
}

interface FamilyState {
  profile: FamilyProfile | null;
  children: BirthRecord[];
  activities: FamilyActivity[];
  loadFamily: (uid: string, phone?: string | null) => () => void;
  linkChildByQR: (uid: string, rawQr: string) => Promise<BirthRecord>;
  addActivity: (uid: string, activity: Omit<FamilyActivity, "id" | "createdAt">) => Promise<void>;
}

export const useFamilies = create<FamilyState>()(
  persist(
    (set, get) => ({
      profile: null,
      children: [],
      activities: [],
      loadFamily: (uid, phone) => {
        const familyUnsub = onSnapshot(doc(db, "families", uid), (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            set({ profile: { ...data, uid, childrenIds: data.childrenIds || [], createdAt: data.createdAt ? safeDateStr(data.createdAt) : undefined } as FamilyProfile });
          }
        }, console.warn);

        const normalized = normalizePhone(phone);
        const recordsUnsub = onSnapshot(collection(db, "records"), (snap) => {
          const profileIds = get().profile?.childrenIds || [];
          const children = snap.docs
            .map((d) => normalizeBirthRecord(d.data(), d.id))
            .filter((r) => profileIds.includes(r.id) || (!!normalized && (r.familyPhones || []).includes(normalized)));
          set({ children });
        }, console.warn);

        const activitiesUnsub = onSnapshot(query(collection(db, "family_activities"), where("familyUid", "==", uid)), (snap) => {
          const activities = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              type: data.type || "view",
              title: data.title || "Activité",
              detail: data.detail || "",
              recordId: data.recordId,
              createdAt: data.createdAt && typeof data.createdAt === "string" ? data.createdAt : safeDateStr(data.createdAt || data.createdAtTimestamp),
            } as FamilyActivity;
          }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          set({ activities });
        }, console.warn);

        return () => { familyUnsub(); recordsUnsub(); activitiesUnsub(); };
      },
      linkChildByQR: async (uid, rawQr) => {
        const { id, hash } = parseQRPayload(rawQr);
        const snap = await getDoc(doc(db, "records", id));
        if (!snap.exists()) throw new Error("Acte introuvable");
        const rec = normalizeBirthRecord(snap.data(), snap.id);
        const integrity = verifyRecordIntegrity(rec);
        if (!integrity.valid || (hash && hash !== rec.blockchainHash)) throw new Error("QR code non authentique");
        const current = get().profile?.childrenIds || [];
        const childrenIds = Array.from(new Set([...current, rec.id]));
        await setDoc(doc(db, "families", uid), { childrenIds, updatedAt: serverTimestamp() }, { merge: true } as any);
        await get().addActivity(uid, { type: "link", title: "Enfant lié", detail: `${rec.childFirstName} ${rec.childLastName} ajouté à l'espace famille`, recordId: rec.id });
        return rec;
      },
      addActivity: async (uid, activity) => {
        const id = `fa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const entry = { ...activity, id, familyUid: uid, createdAt: new Date().toISOString(), createdAtTimestamp: serverTimestamp() };
        set({ activities: [entry, ...get().activities] as FamilyActivity[] });
        await setDoc(doc(db, "family_activities", id), entry).catch(console.warn);
      },
    }),
    { name: "nc-families" }
  )
);

export { buildQRPayload };