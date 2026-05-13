import CryptoJS from "crypto-js";
import type { BirthRecord } from "@/store/records";

/**
 * Build a deterministic, canonical payload from a record's immutable fields.
 * Order matters — keep this function stable across versions.
 */
export function buildRecordPayload(r: Partial<BirthRecord>): string {
  return JSON.stringify({
    childFirstName: r.childFirstName || "",
    childLastName: r.childLastName || "",
    birthDate: r.birthDate || "",
    birthTime: r.birthTime || "",
    sex: r.sex || "",
    region: r.region || "",
    locality: r.locality || "",
    father: {
      lastName: r.father?.lastName || "",
      firstName: r.father?.firstName || "",
      age: r.father?.age || "",
      profession: r.father?.profession || "",
    },
    mother: {
      lastName: r.mother?.lastName || "",
      firstName: r.mother?.firstName || "",
      age: r.mother?.age || "",
      profession: r.mother?.profession || "",
    },
    createdAt: r.createdAt || "",
  });
}

/** SHA-256 hash of the canonical record payload. */
export function computeRecordHash(r: Partial<BirthRecord>): string {
  return CryptoJS.SHA256(buildRecordPayload(r)).toString();
}

/** Verify the stored blockchainHash matches the recomputed hash. */
export function verifyRecordIntegrity(r: BirthRecord): {
  valid: boolean;
  expected: string;
  actual: string | undefined;
} {
  const expected = computeRecordHash(r);
  return { valid: expected === r.blockchainHash, expected, actual: r.blockchainHash };
}

/** Build the QR payload as `id|hash`. */
export function buildQRPayload(r: BirthRecord): string {
  return `${r.id}|${r.blockchainHash || ""}`;
}

/** Parse a QR payload into id + hash; tolerates legacy QR codes (id only). */
export function parseQRPayload(s: string): { id: string; hash?: string } {
  const parts = (s || "").trim().split("|");
  return { id: parts[0] || "", hash: parts[1] || undefined };
}

/** Short hash for display (first 10 chars + …). */
export function shortHash(h?: string): string {
  if (!h) return "—";
  return h.length <= 14 ? h : `${h.slice(0, 10)}…${h.slice(-4)}`;
}