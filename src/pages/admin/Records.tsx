import { useState, useMemo } from "react";
import { useRecords, RecordStatus } from "@/store/records";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download, Eye } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { toast } from "sonner";

/**
 * Helper: format a value that can be:
 * - Firestore Timestamp (has toDate)
 * - number (ms since epoch)
 * - ISO/string
 * - Date
 * - null/undefined
 *
 * Returns formatted string "dd/MM/yyyy" or "—" if invalid.
 */
const formatDateValue = (val: any) => {
  if (!val && val !== 0) return "—";
  try {
    let d: Date;
    if (typeof val === "object" && val !== null && typeof val.toDate === "function") {
      d = val.toDate();
    } else if (typeof val === "number") {
      d = new Date(val);
    } else if (val instanceof Date) {
      d = val;
    } else {
      d = new Date(String(val));
    }
    if (isNaN(d.getTime())) return "—";
    return format(d, "dd/MM/yyyy");
  } catch {
    return "—";
  }
};

export default function Records() {
  const records = useRecords((s) => s.records) || [];
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [region, setRegion] = useState<string>("all");

  // Unique regions for the Select (filter out falsy values)
  const regions = useMemo(() => {
    return [...new Set(records.map(r => r.region).filter(Boolean))];
  }, [records]);

  const filtered = useMemo(() => {
    return records.filter(r => {
      if (status !== "all" && r.status !== status) return false;
      if (region !== "all" && r.region !== region) return false;
      if (q) {
        const hay = `${r.id ?? ""} ${r.childFirstName ?? ""} ${r.childLastName ?? ""} ${r.region ?? ""}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [records, q, status, region]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Actes enregistrés</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} acte{filtered.length > 1 ? "s" : ""}</p>
        </div>
        <Button onClick={() => toast.success("Export simulé")} className="bg-gradient-primary">
          <Download className="mr-2 h-4 w-4" /> Exporter
        </Button>
      </div>

      <div className="rounded-2xl bg-card border border-border p-4 shadow-card flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9 h-10" placeholder="Rechercher par ID, nom, lieu…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Statut" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous statuts</SelectItem>
            <SelectItem value="synced">Validé</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
            <SelectItem value="error">Erreur</SelectItem>
            <SelectItem value="rejected">Rejeté</SelectItem>
          </SelectContent>
        </Select>

        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Région" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes régions</SelectItem>
            {regions.length === 0 && <SelectItem value="—">—</SelectItem>}
            {regions.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-2xl bg-card border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-6 py-3 font-semibold">ID</th>
                <th className="text-left px-6 py-3 font-semibold">Nom</th>
                <th className="text-left px-6 py-3 font-semibold">Date</th>
                <th className="text-left px-6 py-3 font-semibold">Lieu</th>
                <th className="text-left px-6 py-3 font-semibold">Agent</th>
                <th className="text-left px-6 py-3 font-semibold">Statut</th>
                <th className="text-right px-6 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-6 text-center text-muted-foreground">Aucun acte trouvé</td>
                </tr>
              )}

              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-border hover:bg-muted/30 transition-smooth">
                  <td className="px-6 py-3.5 font-mono text-xs">{r.id}</td>
                  <td className="px-6 py-3.5 font-medium">{r.childLastName ?? "—"} {r.childFirstName ?? ""}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{formatDateValue(r.birthDate)}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{r.region ?? "—"}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">Agent {r.agentId ?? "—"}</td>
                  <td className="px-6 py-3.5"><Pill s={r.status as RecordStatus} /></td>
                  <td className="px-6 py-3.5 text-right">
                    <Link to={`/admin/records/${r.id}`} className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-primary/10 text-primary transition-smooth">
                      <Eye className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Pill({ s }: { s?: RecordStatus }) {
  const map: any = {
    synced: ["bg-success/15 text-success", "Validé"],
    validated: ["bg-success/15 text-success", "Validé"],
    pending: ["bg-warning/15 text-warning", "En attente"],
    error: ["bg-destructive/15 text-destructive", "Erreur"],
    rejected: ["bg-destructive/15 text-destructive", "Rejeté"],
  };
  const [c, l] = map[s] || ["bg-muted/10 text-muted-foreground", s ?? "Inconnu"];
  return <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${c}`}>{l}</span>;
}
