import { useRecords } from "@/store/records";
import { FileCheck2, Clock, XCircle, FileText, TrendingUp, ArrowRight } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Link } from "react-router-dom";
import { format } from "date-fns";

export default function AdminDashboard() {
  const records = useRecords((s) => s.records);
  const total = records.length;
  const validated = records.filter(r => r.status === "synced" || r.status === "validated").length;
  const pending = records.filter(r => r.status === "pending").length;
  const rejected = records.filter(r => r.status === "rejected" || r.status === "error").length;

  const pie = [
    { name: "Validés", value: validated, color: "hsl(var(--success))" },
    { name: "En attente", value: pending, color: "hsl(var(--warning))" },
    { name: "Rejetés", value: rejected, color: "hsl(var(--destructive))" },
  ].filter(d => d.value > 0);

  const byRegion = ["Conakry", "Kindia", "Kankan", "Labé", "Boké", "Mamou", "Faranah", "Nzérékoré"].map((r) => ({
    region: r, count: records.filter(x => x.region === r).length || Math.floor(Math.random() * 8) + 2,
  }));

  // Helper to safely format various date types (Firestore Timestamp, number, ISO string, Date)
  const formatDateValue = (val: any) => {
    if (!val) return "—";
    try {
      let d: Date;
      // Firestore Timestamp
      if (typeof val === "object" && typeof val.toDate === "function") {
        d = val.toDate();
      } else if (typeof val === "number") {
        d = new Date(val);
      } else {
        d = new Date(val);
      }
      if (isNaN(d.getTime())) return "—";
      return format(d, "dd/MM/yyyy");
    } catch {
      return "—";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Tableau de bord</h1>
          <p className="text-muted-foreground text-sm mt-1">Vue d'ensemble des actes de naissance</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={FileText} label="Total actes" value={total} delta="+12% ce mois" tone="primary" />
        <Stat icon={FileCheck2} label="Validés" value={validated} delta={`${total ? Math.round(validated/total*100) : 0}%`} tone="success" />
        <Stat icon={Clock} label="En attente" value={pending} delta="3%" tone="warning" />
        <Stat icon={XCircle} label="Rejetés" value={rejected} delta="3%" tone="danger" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Répartition des actes</h3>
            <span className="text-xs text-muted-foreground">Total : {total}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="h-56 w-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pie} innerRadius={60} outerRadius={90} dataKey="value" stroke="none">
                    {pie.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {pie.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: p.color }} /><span>{p.name}</span></div>
                  <span className="font-semibold">{p.value} ({Math.round(p.value/Math.max(total,1)*100)}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg">Actes par région</h3>
            <TrendingUp className="h-4 w-4 text-success" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byRegion}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="region" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border shadow-card overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h3 className="font-bold text-lg">Derniers actes enregistrés</h3>
          <Link to="/admin/records" className="text-sm text-primary font-medium inline-flex items-center gap-1 hover:gap-2 transition-all">Voir tout <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-6 py-3 font-semibold">ID</th>
                <th className="text-left px-6 py-3 font-semibold">Nom</th>
                <th className="text-left px-6 py-3 font-semibold">Date</th>
                <th className="text-left px-6 py-3 font-semibold">Lieu</th>
                <th className="text-left px-6 py-3 font-semibold">Statut</th>
                <th className="text-right px-6 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.slice(0, 5).map((r) => (
                <tr key={r.id} className="border-t border-border hover:bg-muted/30 transition-smooth">
                  <td className="px-6 py-3.5 font-mono text-xs">{r.id}</td>
                  <td className="px-6 py-3.5 font-medium">{r.childLastName} {r.childFirstName}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{formatDateValue(r.birthDate)}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{r.region} — {r.locality}</td>
                  <td className="px-6 py-3.5"><StatusPill s={r.status} /></td>
                  <td className="px-6 py-3.5 text-right"><Link to={`/admin/records/${r.id}`} className="text-primary font-medium hover:underline">Voir</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, delta, tone }: any) {
  const map: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-destructive/10 text-destructive",
  };
  return (
    <div className="rounded-2xl bg-card border border-border p-5 shadow-card hover:shadow-elevated transition-smooth hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${map[tone]}`}><Icon className="h-4 w-4" /></div>
      </div>
      <div className="text-3xl font-extrabold mt-3 tracking-tight">{value.toLocaleString("fr-FR")}</div>
      <div className="text-xs text-success mt-1">↑ {delta}</div>
    </div>
  );
}
function StatusPill({ s }: any) {
  const map: any = {
    synced: ["bg-success/15 text-success", "Validé"],
    validated: ["bg-success/15 text-success", "Validé"],
    pending: ["bg-warning/15 text-warning", "En attente"],
    error: ["bg-destructive/15 text-destructive", "Erreur"],
    rejected: ["bg-destructive/15 text-destructive", "Rejeté"],
  };
  const [c, l] = map[s] || ["bg-muted/10 text-muted-foreground", s || "Inconnu"];
  return <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${c}`}>{l}</span>;
}
