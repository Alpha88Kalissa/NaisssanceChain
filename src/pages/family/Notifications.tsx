import { useFamilies } from "@/store/families";
import { Bell, CheckCircle2, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { format } from "date-fns/format";
import { safeDate } from "@/lib/dateUtils";

export default function FamilyNotifications() {
  const children = useFamilies((s) => s.children);
  const items = children.flatMap((r) => [
    { id: `${r.id}-valid`, title: r.status === "pending" ? "Demande enregistrée" : "Acte validé", detail: `${r.childFirstName} ${r.childLastName}`, icon: r.status === "pending" ? Bell : CheckCircle2, date: r.createdAt },
    { id: `${r.id}-sync`, title: "Synchronisation", detail: "Données disponibles sur Firebase", icon: RefreshCw, date: r.createdAt },
    { id: `${r.id}-bc`, title: "Blockchain vérifiée", detail: r.blockchainHash ? "Preuve cryptographique active" : "Hash en attente", icon: ShieldCheck, date: r.blockchainTimestamp || r.createdAt },
  ]);
  return <Timeline title="Notifications" empty="Aucune notification famille" items={items} />;
}

function Timeline({ title, empty, items }: any) {
  return (
    <div className="px-5 pt-5 space-y-5 animate-fade-in">
      <div><h1 className="text-xl font-bold">{title}</h1><p className="text-sm text-muted-foreground">Alertes et mises à jour</p></div>
      <div className="rounded-2xl bg-card border border-border shadow-card overflow-hidden">
        {items.length === 0 && <div className="p-10 text-center text-muted-foreground"><Sparkles className="h-10 w-10 mx-auto mb-2" />{empty}</div>}
        {items.map((it: any) => <div key={it.id} className="flex gap-3 p-4 border-b border-border last:border-b-0"><div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><it.icon className="h-5 w-5" /></div><div className="flex-1"><div className="font-semibold text-sm">{it.title}</div><div className="text-xs text-muted-foreground">{it.detail}</div><div className="text-[10px] text-muted-foreground mt-1">{format(safeDate(it.date), "dd/MM/yyyy HH:mm")}</div></div></div>)}
      </div>
    </div>
  );
}