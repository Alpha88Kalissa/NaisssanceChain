import { useRecords } from "@/store/records";
import { Cloud, CloudOff, CheckCircle2, AlertCircle, ArrowRight, Baby, Activity, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
import { format } from "date-fns/format";
import { safeDate } from "@/lib/dateUtils";

export default function AgentDashboard() {
  const records = useRecords((s) => s.records);
  const synced = records.filter(r => r.status === "synced" || r.status === "validated").length;
  const pending = records.filter(r => r.status === "pending").length;
  const errors = records.filter(r => r.status === "error").length;
  const total = records.length;

  const pieData = [
    { name: "Synchronisés", value: synced, color: "hsl(var(--success))" },
    { name: "En attente", value: pending, color: "hsl(var(--warning))" },
    { name: "Erreurs", value: errors, color: "hsl(var(--destructive))" },
  ].filter(d => d.value > 0);

  const lineData = ["06", "07", "08", "09", "10", "11", "12"].map((d, i) => ({
    day: `${d} Avr`, count: [12, 18, 15, 22, 28, 25, total][i],
  }));

  return (
    <div className="px-5 pt-5 space-y-5 animate-fade-in">
      <div className="text-xs text-muted-foreground">{format(new Date(), "dd/MM/yyyy")}</div>

      <div className="grid grid-cols-2 gap-3">
        <StatTile value={total} label="Enregistrés" sub="ce mois" tone="primary" icon={Baby} gradient="from-blue-500 to-indigo-600" />
        <StatTile value={pending} label="En attente" sub="de sync" tone="warning" icon={CloudOff} gradient="from-amber-400 to-orange-500" />
        <StatTile value={`${total ? Math.round(synced / total * 100) : 0}%`} label="Sync réussie" sub="" tone="success" icon={CheckCircle2} gradient="from-emerald-500 to-teal-600" />
        <StatTile value={errors} label="En erreur" sub="de sync" tone="danger" icon={AlertCircle} gradient="from-red-500 to-rose-600" />
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold">Aperçu des enregistrements</h3>
          <span className="text-xs text-muted-foreground">Ce mois</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="h-32 w-32 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={38} outerRadius={58} dataKey="value" stroke="none">
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-2xl font-extrabold">{total}</div>
              <div className="text-[10px] text-muted-foreground">Total</div>
            </div>
          </div>
          <div className="flex-1 space-y-2 text-sm">
            <Legend color="hsl(var(--success))" label="Synchronisés" value={synced} />
            <Legend color="hsl(var(--warning))" label="En attente" value={pending} />
            <Legend color="hsl(var(--destructive))" label="Erreurs" value={errors} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card">
        <h3 className="font-bold mb-3">Évolution</h3>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} width={20} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} />
              <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ fill: "hsl(var(--primary))", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <Link to="/agent/new" className="block rounded-2xl bg-gradient-primary text-white p-5 shadow-elevated hover:scale-[1.02] transition-smooth">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-lg">Nouvel enregistrement</div>
            <div className="text-sm text-white/80">Enregistrer une nouvelle naissance</div>
          </div>
          <ArrowRight className="h-6 w-6" />
        </div>
      </Link>
    </div>
  );
}

function StatTile({ value, label, sub, tone, icon: Icon, gradient }: any) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4 shadow-card">
      <div className={`h-9 w-9 rounded-xl flex items-center justify-center mb-2 bg-gradient-to-br ${gradient} text-white shadow-md`}>
        <Icon className="h-4 w-4 text-white" />
      </div>
      <div className="text-2xl font-extrabold tracking-tight">{value}</div>
      <div className="text-xs text-muted-foreground">{label} {sub && <span className="block">{sub}</span>}</div>
    </div>
  );
}

function Legend({ color, label, value }: any) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} /><span className="text-muted-foreground">{label}</span></div>
      <span className="font-semibold">{value}</span>
    </div>
  );
}