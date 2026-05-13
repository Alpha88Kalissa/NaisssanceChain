import { useRecords } from "@/store/records";
import { FileCheck2, Clock, XCircle, FileText, TrendingUp, ArrowRight, Users, Baby, Activity, ShieldCheck, ShieldAlert, Lock } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Link } from "react-router-dom";
import { format } from "date-fns/format";
import { safeDate } from "@/lib/dateUtils";
import { useAgents } from "@/store/agents";
import { verifyRecordIntegrity } from "@/lib/blockchain";

export default function AdminDashboard() {
  const records = useRecords((s) => s.records);
  const agents = useAgents((s) => s.agents);
  const total = records.length;
  const validated = records.filter(r => r.status === "synced" || r.status === "validated").length;
  const pending = records.filter(r => r.status === "pending").length;
  const rejected = records.filter(r => r.status === "rejected" || r.status === "error").length;
  const boys = records.filter(r => r.sex === "M").length;
  const girls = records.filter(r => r.sex === "F").length;
  const syncRate = total ? Math.round(validated / total * 100) : 0;
  const integrityChecks = records.map(r => verifyRecordIntegrity(r));
  const integrityValid = integrityChecks.filter(i => i.valid).length;
  const integrityFailed = integrityChecks.length - integrityValid;
  const blockchainRate = total ? Math.round(integrityValid / total * 100) : 100;

  const pie = [
    { name: "Validés", value: validated, color: "hsl(var(--success))" },
    { name: "En attente", value: pending, color: "hsl(var(--warning))" },
    { name: "Rejetés", value: rejected, color: "hsl(var(--destructive))" },
  ].filter(d => d.value > 0);

  const sexPie = [
    { name: "Garçons", value: boys, color: "#3B82F6" },
    { name: "Filles", value: girls, color: "#EC4899" },
  ].filter(d => d.value > 0);

  const byRegion = ["Conakry", "Kindia", "Kankan", "Labé", "Boké", "Mamou", "Faranah", "Nzérékoré"].map((r) => ({
    region: r, count: records.filter(x => x.region === r).length,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Tableau de bord</h1>
          <p className="text-muted-foreground text-sm mt-1">Vue d'ensemble des actes de naissance</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={FileText} label="Total actes" value={total} delta="+12% ce mois" tone="primary" gradient="from-blue-500 to-indigo-600" />
        <Stat icon={FileCheck2} label="Validés" value={validated} delta={`${syncRate}%`} tone="success" gradient="from-emerald-500 to-teal-600" />
        <Stat icon={Clock} label="En attente" value={pending} delta={`${total ? Math.round(pending/total*100) : 0}%`} tone="warning" gradient="from-amber-400 to-orange-500" />
        <Stat icon={XCircle} label="Rejetés" value={rejected} delta={`${total ? Math.round(rejected/total*100) : 0}%`} tone="danger" gradient="from-red-500 to-rose-600" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Baby} label="Garçons" value={boys} delta={`${total ? Math.round(boys/total*100) : 0}%`} tone="primary" gradient="from-sky-400 to-blue-500" />
        <Stat icon={Baby} label="Filles" value={girls} delta={`${total ? Math.round(girls/total*100) : 0}%`} tone="danger" gradient="from-pink-400 to-rose-500" />
        <Stat icon={Users} label="Agents actifs" value={agents.filter(a => a.status === "active").length} delta={`${agents.length} total`} tone="success" gradient="from-violet-500 to-purple-600" />
        <Stat icon={ShieldCheck} label="Taux sync" value={`${syncRate}%`} delta="synchronisation" tone="primary" gradient="from-teal-400 to-cyan-500" />
      </div>

      {/* Blockchain Security Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={Lock} label="Actes vérifiés blockchain" value={integrityValid} delta={`${blockchainRate}% intègres`} tone="success" gradient="from-emerald-500 to-green-600" />
        <Stat icon={ShieldCheck} label="Intégrité valide" value={`${blockchainRate}%`} delta="SHA-256" tone="success" gradient="from-teal-500 to-emerald-600" />
        <Stat icon={ShieldAlert} label="Falsifications détectées" value={integrityFailed} delta={integrityFailed === 0 ? "Aucune anomalie" : "À vérifier"} tone="danger" gradient="from-red-500 to-rose-600" />
        <Stat icon={ShieldCheck} label="Sécurité globale" value={integrityFailed === 0 ? "OK" : "Alerte"} delta="blockchain-ready" tone="primary" gradient="from-indigo-500 to-violet-600" />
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
            <h3 className="font-bold text-lg">Répartition par sexe</h3>
          </div>
          <div className="flex items-center gap-6">
            <div className="h-56 w-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sexPie} innerRadius={60} outerRadius={90} dataKey="value" stroke="none">
                    {sexPie.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {sexPie.map((p) => (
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
                  <td className="px-6 py-3.5 text-muted-foreground">{r.birthDate ? format(safeDate(r.birthDate), "dd/MM/yyyy") : "—"}</td>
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

function Stat({ icon: Icon, label, value, delta, tone, gradient }: any) {
  return (
    <div className="rounded-2xl bg-card border border-border p-5 shadow-card hover:shadow-elevated transition-smooth hover:-translate-y-0.5 group">
      <div className="flex items-start justify-between">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${gradient} text-white shadow-md group-hover:scale-110 transition-transform`}><Icon className="h-5 w-5" /></div>
      </div>
      <div className="text-3xl font-extrabold mt-3 tracking-tight">{typeof value === "number" ? value.toLocaleString("fr-FR") : value}</div>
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
  const entry = map[s] || ["bg-muted/15 text-muted-foreground", "Inconnu"];
  const [c, l] = entry;
  return <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${c}`}>{l}</span>;
}