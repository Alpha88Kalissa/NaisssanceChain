import { useRecords } from "@/store/records";
import { Button } from "@/components/ui/button";
import { Cloud, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Sync() {
  const { records, online, setOnline, syncAll } = useRecords();
  const [syncing, setSyncing] = useState(false);
  const total = records.length;
  const synced = records.filter(r => r.status === "synced" || r.status === "validated").length;
  const pending = records.filter(r => r.status === "pending").length;
  const errors = records.filter(r => r.status === "error").length;

  const doSync = () => {
    if (!online) { toast.error("Vous êtes hors ligne"); return; }
    setSyncing(true);
    syncAll().then(() => {
      setSyncing(false);
      toast.success("Synchronisation terminée");
    }).catch(() => {
      setSyncing(false);
      toast.error("Erreur de synchronisation");
    });
  };

  return (
    <div className="px-5 pt-5 space-y-5 animate-fade-in">
      <h1 className="text-xl font-bold">Synchronisation</h1>

      <div className="flex flex-col items-center text-center py-8">
        <div className="relative">
          {syncing && <div className="absolute inset-0 rounded-full bg-primary/30 animate-pulse-ring" />}
          <div className={`relative h-32 w-32 rounded-full bg-gradient-primary flex items-center justify-center shadow-elevated ${syncing ? "animate-spin" : ""}`}>
            <Cloud className="h-14 w-14 text-white" />
          </div>
        </div>
        <h2 className="text-lg font-bold mt-4">{syncing ? "Synchronisation en cours…" : "Prêt à synchroniser"}</h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-xs">{syncing ? "Veuillez patienter…" : "Envoyez vos enregistrements en attente vers le serveur."}</p>
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card grid grid-cols-4 text-center">
        <Cell value={total} label="Total" />
        <Cell value={synced} label="Sync" tone="success" />
        <Cell value={pending} label="Attente" tone="warning" />
        <Cell value={errors} label="Erreurs" tone="danger" />
      </div>

      <div className={`w-full rounded-2xl border p-4 flex items-center justify-between transition-smooth ${online ? "bg-success/10 border-success/30" : "bg-warning/10 border-warning/30"}`}>
        <div className="flex items-center gap-3">
          {online ? <Wifi className="h-5 w-5 text-success" /> : <WifiOff className="h-5 w-5 text-warning" />}
          <div className="text-left">
            <div className="font-semibold text-sm">{online ? "Vous êtes en ligne" : "Vous êtes hors ligne"}</div>
            <div className="text-xs text-muted-foreground">{online ? "Les données seront synchronisées automatiquement" : "Les données seront synchronisées dès le retour en ligne"}</div>
          </div>
        </div>
      </div>

      <Button onClick={doSync} disabled={syncing || !online} className="w-full h-12 bg-gradient-primary hover:opacity-90 shadow-elevated">
        <RefreshCw className={`mr-2 h-4 w-4 ${syncing ? "animate-spin" : ""}`} /> Synchroniser maintenant
      </Button>
    </div>
  );
}

function Cell({ value, label, tone }: { value: number; label: string; tone?: string }) {
  const c = tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : tone === "danger" ? "text-destructive" : "text-foreground";
  return (
    <div>
      <div className={`text-2xl font-extrabold ${c}`}>{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}