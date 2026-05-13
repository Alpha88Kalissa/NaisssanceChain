import { Link } from "react-router-dom";
import { useFamilies } from "@/store/families";
import { Activity, Baby, CheckCircle2, Clock, QrCode, ShieldCheck, Wifi } from "lucide-react";
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar, BarChart } from "recharts";

export default function FamilyDashboard() {
  const children = useFamilies((s) => s.children);
  const activities = useFamilies((s) => s.activities);
  const validated = children.filter((r) => r.status === "validated" || r.status === "synced").length;
  const pending = children.filter((r) => r.status === "pending").length;
  const blockchainOk = children.filter((r) => r.blockchainStatus !== "compromised" && r.blockchainHash).length;
  const boys = children.filter((r) => r.sex === "M").length;
  const girls = children.filter((r) => r.sex === "F").length;

  const monthly = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin"].map((m, i) => ({ month: m, actes: i < 5 ? Math.max(1, Math.round((children.length + i) / 2)) : children.length }));
  const statusData = [
    { name: "Validés", value: validated, color: "hsl(var(--success))" },
    { name: "En attente", value: pending, color: "hsl(var(--warning))" },
    { name: "Sécurisés", value: blockchainOk, color: "hsl(var(--primary))" },
  ].filter((d) => d.value > 0);
  const sexData = [
    { name: "Garçons", value: boys, color: "hsl(var(--primary))" },
    { name: "Filles", value: girls, color: "hsl(var(--success))" },
  ].filter((d) => d.value > 0);

  return (
    <div className="px-5 pt-5 space-y-5 animate-fade-in">
      <div className="rounded-2xl bg-gradient-primary text-primary-foreground p-5 shadow-elevated">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-primary-foreground/80">Identité civile numérique</div>
            <h1 className="text-2xl font-extrabold">Tableau de bord Famille</h1>
          </div>
          <ShieldCheck className="h-9 w-9" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat icon={Baby} value={children.length} label="Enfants liés" />
        <Stat icon={CheckCircle2} value={validated} label="Actes validés" />
        <Stat icon={Clock} value={pending} label="En attente" />
        <Stat icon={ShieldCheck} value={`${children.length ? Math.round((blockchainOk / children.length) * 100) : 0}%`} label="Blockchain" />
      </div>

      <Link to="/family/scan" className="block rounded-2xl bg-card border border-border p-4 shadow-card hover:shadow-elevated transition-smooth">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><QrCode className="h-5 w-5" /></div>
            <div>
              <div className="font-bold">Lier un enfant</div>
              <div className="text-xs text-muted-foreground">Scanner le QR code de l’acte</div>
            </div>
          </div>
          <div className="text-primary font-bold">→</div>
        </div>
      </Link>

      <ChartCard title="Évolution mensuelle des actes">
        <ResponsiveContainer width="100%" height={190}>
          <AreaChart data={monthly}>
            <XAxis dataKey="month" fontSize={10} stroke="hsl(var(--muted-foreground))" />
            <YAxis fontSize={10} stroke="hsl(var(--muted-foreground))" width={24} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} />
            <Area type="monotone" dataKey="actes" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.18)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid grid-cols-1 gap-4">
        <Donut title="Statut des actes" data={statusData} center={children.length} />
        <Donut title="Répartition garçons/filles" data={sexData} center={children.length} />
      </div>

      <ChartCard title="Blockchain Security Analytics">
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={[{ label: "Intégrité", value: children.length ? Math.round((blockchainOk / children.length) * 100) : 0 }, { label: "Sync", value: 100 }, { label: "QR", value: children.length ? 100 : 0 }]}>
            <XAxis dataKey="label" fontSize={10} stroke="hsl(var(--muted-foreground))" />
            <YAxis fontSize={10} stroke="hsl(var(--muted-foreground))" width={24} />
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} />
            <Bar dataKey="value" fill="hsl(var(--success))" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold">Activité récente</h3>
          <Activity className="h-4 w-4 text-primary" />
        </div>
        <div className="space-y-3">
          {activities.slice(0, 3).map((a) => <div key={a.id} className="text-sm"><div className="font-medium">{a.title}</div><div className="text-xs text-muted-foreground">{a.detail}</div></div>)}
          {activities.length === 0 && <div className="text-sm text-muted-foreground">Aucune activité récente</div>}
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, value, label }: any) {
  return <div className="rounded-2xl bg-card border border-border p-4 shadow-card"><Icon className="h-5 w-5 text-primary mb-2" /><div className="text-2xl font-extrabold">{value}</div><div className="text-xs text-muted-foreground">{label}</div></div>;
}

function ChartCard({ title, children }: any) {
  return <div className="rounded-2xl bg-card border border-border p-5 shadow-card"><h3 className="font-bold mb-3">{title}</h3>{children}</div>;
}

function Donut({ title, data, center }: any) {
  return (
    <div className="rounded-2xl bg-card border border-border p-5 shadow-card">
      <h3 className="font-bold mb-3">{title}</h3>
      <div className="flex items-center gap-4">
        <div className="h-32 w-32 relative">
          <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.length ? data : [{ value: 1, color: "hsl(var(--muted))" }]} innerRadius={38} outerRadius={58} dataKey="value" stroke="none">{(data.length ? data : [{ color: "hsl(var(--muted))" }]).map((d: any, i: number) => <Cell key={i} fill={d.color} />)}</Pie></PieChart></ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center"><div className="text-2xl font-extrabold">{center}</div><div className="text-[10px] text-muted-foreground">Total</div></div>
        </div>
        <div className="flex-1 space-y-2 text-sm">{data.map((d: any) => <div key={d.name} className="flex items-center justify-between"><span className="flex items-center gap-2 text-muted-foreground"><i className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />{d.name}</span><b>{d.value}</b></div>)}</div>
      </div>
    </div>
  );
}