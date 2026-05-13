import { useState } from "react";
import { useRecords, RecordStatus } from "@/store/records";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Download, Eye, Trash2 } from "lucide-react";
import { format } from "date-fns/format";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { safeDate } from "@/lib/dateUtils";

export default function Records() {
  const records = useRecords((s) => s.records);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [region, setRegion] = useState<string>("all");

  const filtered = records.filter(r => {
    if (status !== "all" && r.status !== status) return false;
    if (region !== "all" && r.region !== region) return false;
    if (q && !`${r.id} ${r.childFirstName} ${r.childLastName} ${r.region}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Actes enregistrés</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} acte{filtered.length > 1 ? "s" : ""}</p>
        </div>
        <Button onClick={() => toast.success("Export simulé")} className="bg-gradient-primary"><Download className="mr-2 h-4 w-4" /> Exporter</Button>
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
          </SelectContent>
        </Select>
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Région" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes régions</SelectItem>
            {[...new Set(records.map(r => r.region).filter(Boolean))].map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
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
              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-border hover:bg-muted/30 transition-smooth">
                  <td className="px-6 py-3.5 font-mono text-xs">{r.id}</td>
                  <td className="px-6 py-3.5 font-medium">{r.childLastName} {r.childFirstName}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{r.birthDate ? format(safeDate(r.birthDate), "dd/MM/yyyy") : "—"}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{r.region}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">Agent {r.agentId}</td>
                  <td className="px-6 py-3.5"><Pill s={r.status} /></td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                    <Link to={`/admin/records/${r.id}`} className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-primary/10 text-primary transition-smooth"><Eye className="h-4 w-4" /></Link>
                    <button onClick={() => { if (confirm("Supprimer cet acte ?")) { useRecords.getState().remove(r.id); toast.success("Acte supprimé"); } }} className="inline-flex items-center justify-center h-8 w-8 rounded-lg hover:bg-destructive/10 text-destructive transition-smooth"><Trash2 className="h-4 w-4" /></button>
                    </div>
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

function Pill({ s }: { s: RecordStatus }) {
  const map: any = {
    synced: ["bg-success/15 text-success", "Validé"],
    validated: ["bg-success/15 text-success", "Validé"],
    pending: ["bg-warning/15 text-warning", "En attente"],
    error: ["bg-destructive/15 text-destructive", "Erreur"],
    rejected: ["bg-destructive/15 text-destructive", "Rejeté"],
  };
  const [c, l] = map[s] ?? ["bg-muted text-muted-foreground", "Inconnu"];
  return <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${c}`}>{l}</span>;
}