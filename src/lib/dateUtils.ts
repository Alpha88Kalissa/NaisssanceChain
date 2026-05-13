// Safely convert Firebase Timestamp, ISO date, or DD/MM/YYYY string to Date.
export function safeDate(val: any): Date {
  if (!val) return new Date();
  if (val?.toDate && typeof val.toDate === "function") return val.toDate();
  if (val?.seconds && typeof val.seconds === "number") return new Date(val.seconds * 1000);
  if (val instanceof Date) return isNaN(val.getTime()) ? new Date() : val;

  if (typeof val === "string") {
    const raw = val.trim();
    const isoDate = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoDate) return new Date(Date.UTC(+isoDate[1], +isoDate[2] - 1, +isoDate[3]));

    const dmy = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
    if (dmy) {
      const year = +dmy[3] < 100 ? +dmy[3] + 2000 : +dmy[3];
      return new Date(Date.UTC(year, +dmy[2] - 1, +dmy[1]));
    }

    const parsed = new Date(raw);
    return isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  const d = new Date(val);
  return isNaN(d.getTime()) ? new Date() : d;
}

export function safeDateStr(val: any): string {
  return safeDate(val).toISOString();
}

export function normalizePhone(phone?: string | null): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("224")) return `+${digits}`;
  return `+224${digits.slice(-9)}`;
}