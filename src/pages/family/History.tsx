import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { useFamilies } from "@/store/families";
import { Activity, Download, Eye, Link as LinkIcon, Search, ShieldCheck } from "lucide-react";
import { format } from "date-fns/format";
import { safeDate } from "@/lib/dateUtils";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const icons: Record<string, any> = { link: LinkIcon, download: Download, verify: ShieldCheck, view: Eye, sync: Activity };

export default function FamilyHistory() {
  const activities = useFamilies((s) => s.activities);
  const [q, setQ] = useState("");
  const filtered = activities.filter((a) => !q || `${a.title} ${a.detail} ${a.recordId}`.toLowerCase().includes(q.toLowerCase()));
  const chart = useMemo(() => ["Liaison", "PDF", "Vérif", "Vue"].map((label, i) => ({ label, value: filtered.filter((a) => a.type === ["link", "download", "verify", "view"][i]).length })), [filtered]);

  return (
    <div className="px-5 pt-5 space-y-5 animate-fade-in">
      <div><h1 className="text-xl font-bold">Historique</h1><p className="text-sm text-muted-foreground">Consultations, téléchargements et blockchain</p></div>
      <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input className="pl-9 h-11" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="rounded-2xl bg-card border border-border p-5 shadow-card"><h3 className="font-bold mb-3">Graphique d’activité</h3><ResponsiveContainer width="100%" height={150}><BarChart data={chart}><XAxis dataKey="label" fontSize={10} stroke="hsl(var(--muted-foreground))" /><YAxis fontSize={10} stroke="hsl(var(--muted-foreground))" width={24} /><Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} /><Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
      <div className="rounded-2xl bg-card border border-border shadow-card overflow-hidden">
        {filtered.length === 0 && <div className="p-10 text-center text-muted-foreground">Aucune activité enregistrée</div>}
        {filtered.map((a) => { const Icon = icons[a.type] || Activity; return <div key={a.id} className="flex gap-3 p-4 border-b border-border last:border-b-0"><div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><Icon className="h-5 w-5" /></div><div className="flex-1"><div className="font-semibold text-sm">{a.title}</div><div className="text-xs text-muted-foreground">{a.detail}</div><div className="text-[10px] text-muted-foreground mt-1">{format(safeDate(a.createdAt), "dd/MM/yyyy HH:mm")}</div></div></div>; })}
      </div>
    </div>
  );
}