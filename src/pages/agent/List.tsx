import { useState } from "react";
import { useRecords, RecordStatus } from "@/store/records";
import { Input } from "@/components/ui/input";
import { Search, ChevronRight, Pencil } from "lucide-react";
import { format } from "date-fns/format";
import { Link } from "react-router-dom";
import { safeDate } from "@/lib/dateUtils";

const tabs: { k: "all" | RecordStatus; label: string }[] = [
  { k: "all", label: "Tous" },
  { k: "synced", label: "En ligne" },
  { k: "pending", label: "En attente" },
  { k: "error", label: "Erreur" },
];

export default function List() {
  const records = useRecords((s) => s.records);
  const [tab, setTab] = useState<"all"|RecordStatus>("all");
  const [q, setQ] = useState("");

  const filtered = records.filter(r => {
    if (tab !== "all" && r.status !== tab && !(tab === "synced" && r.status === "validated")) return false;
    if (q && !`${r.childFirstName} ${r.childLastName} ${r.id}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="px-5 pt-5 space-y-4 animate-fade-in">
      <h1 className="text-xl font-bold">Enregistrements</h1>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input className="pl-9 h-11" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)} className={`px-3.5 h-9 rounded-full text-sm font-medium whitespace-nowrap transition-smooth ${tab === t.k ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {filtered.length === 0 && <div className="text-center text-muted-foreground py-12 text-sm">Aucun enregistrement</div>}
        {filtered.map((r) => (
          <Link key={r.id} to={`/agent/record/${r.id}`} className="block rounded-2xl bg-card border border-border p-4 shadow-card hover:shadow-elevated transition-smooth">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-gradient-primary text-white flex items-center justify-center font-bold">
                {r.childFirstName[0]}{r.childLastName[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-mono text-[11px] text-muted-foreground">{r.id}</div>
                <div className="font-semibold truncate">{r.childLastName} {r.childFirstName}</div>
                <div className="text-xs text-muted-foreground">{r.birthDate ? format(safeDate(r.birthDate), "dd/MM/yyyy") : "—"} • {r.region}</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusBadge status={r.status} />
                <div className="flex items-center gap-1">
                  <Link to={`/agent/edit/${r.id}`} onClick={(e) => e.stopPropagation()} className="h-7 w-7 rounded-lg hover:bg-primary/10 flex items-center justify-center"><Pencil className="h-3.5 w-3.5 text-primary" /></Link>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: RecordStatus }) {
  const map: Record<RecordStatus, { c: string; l: string }> = {
    synced: { c: "bg-success/15 text-success", l: "🟢 Sync" },
    validated: { c: "bg-success/15 text-success", l: "✓ Validé" },
    pending: { c: "bg-warning/15 text-warning", l: "🟡 En attente" },
    error: { c: "bg-destructive/15 text-destructive", l: "🔴 Erreur" },
    rejected: { c: "bg-destructive/15 text-destructive", l: "✕ Rejeté" },
  };
  const m = map[status];
  return <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${m.c}`}>{m.l}</span>;
}