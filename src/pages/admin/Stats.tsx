import { useRecords } from "@/store/records";
import { useAgents } from "@/store/agents";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { safeDate } from "@/lib/dateUtils";

export default function Stats() {
  const records = useRecords((s) => s.records);
  const agents = useAgents((s) => s.agents);
  const total = records.length;
  const validated = records.filter(r => r.status === "synced" || r.status === "validated").length;
  const pending = records.filter(r => r.status === "pending").length;
  const rejected = records.filter(r => r.status === "rejected" || r.status === "error").length;

  const monthly = ["Jan","Fév","Mar","Avr","Mai","Juin","Juil","Août","Sept","Oct","Nov","Déc"].map((m, i) => ({
    month: m, count: records.filter(r => {
      const d = safeDate(r.createdAt);
      return d.getMonth() === i;
    }).length,
  }));

  const boys = records.filter(r => r.sex === "M").length;
  const girls = records.filter(r => r.sex === "F").length;
  const sexPie = [
    { name: "Garçons", value: boys, color: "#3B82F6" },
    { name: "Filles", value: girls, color: "#EC4899" },
  ].filter(d => d.value > 0);

  const regionRanking = ["Conakry","Kindia","Kankan","Labé","Boké","Mamou","Faranah","Nzérékoré"]
    .map(r => ({ region: r, count: records.filter(x => x.region === r).length }))
    .sort((a, b) => b.count - a.count);

  const pie = [
    { name: "Validés", value: validated, color: "hsl(var(--success))" },
    { name: "En attente", value: pending, color: "hsl(var(--warning))" },
    { name: "Rejetés", value: rejected, color: "hsl(var(--destructive))" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Statistiques</h1>
        <p className="text-muted-foreground text-sm mt-1">Vue analytique nationale</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Big label="Total actes" value={total} delta="+15% vs année dernière" tone="text-foreground" />
        <Big label="Validés" value={validated} delta="93.3%" tone="text-success" />
        <Big label="En attente" value={pending} delta="4.2%" tone="text-warning" />
        <Big label="Rejetés" value={rejected} delta="2.5%" tone="text-destructive" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Big label="Garçons" value={boys} delta={`${total ? Math.round(boys/total*100) : 0}%`} tone="text-blue-500" />
        <Big label="Filles" value={girls} delta={`${total ? Math.round(girls/total*100) : 0}%`} tone="text-pink-500" />
        <Big label="Agents actifs" value={agents.filter(a => a.status === "active").length} delta={`${agents.length} total`} tone="text-purple-500" />
        <Big label="Régions couvertes" value={regionRanking.filter(r => r.count > 0).length} delta="/8 régions" tone="text-teal-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
          <h3 className="font-bold text-lg mb-4">Évolution mensuelle des actes</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
          <h3 className="font-bold text-lg mb-4">Répartition par statut</h3>
          <div className="flex items-center gap-6">
            <div className="h-64 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pie} innerRadius={70} outerRadius={100} dataKey="value" stroke="none">
                    {pie.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 flex-1">
              {pie.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: p.color }} /><span>{p.name}</span></div>
                  <span className="font-semibold">{p.value.toLocaleString("fr-FR")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
          <h3 className="font-bold text-lg mb-4">Répartition par sexe</h3>
          <div className="flex items-center gap-6">
            <div className="h-64 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sexPie} innerRadius={70} outerRadius={100} dataKey="value" stroke="none">
                    {sexPie.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 flex-1">
              {sexPie.map((p) => (
                <div key={p.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: p.color }} /><span>{p.name}</span></div>
                  <span className="font-semibold">{p.value.toLocaleString("fr-FR")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
          <h3 className="font-bold text-lg mb-4">🏆 Régions les plus actives</h3>
          <div className="space-y-3">
            {regionRanking.slice(0, 5).map((r, i) => (
              <div key={r.region} className="flex items-center gap-3">
                <span className="text-lg font-bold text-muted-foreground w-6">#{i+1}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1"><span className="font-medium">{r.region}</span><span className="text-muted-foreground">{r.count} actes</span></div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full" style={{ width: `${total ? (r.count/total*100) : 0}%` }} /></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
        <h3 className="font-bold text-lg mb-4">Tendance annuelle (12 derniers mois)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid hsl(var(--border))" }} />
              <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ fill: "hsl(var(--primary))", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Big({ label, value, delta, tone }: any) {
  return (
    <div className="rounded-2xl bg-card border border-border p-5 shadow-card">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className={`text-3xl font-extrabold mt-2 tracking-tight ${tone}`}>{value.toLocaleString("fr-FR")}</div>
      <div className="text-xs text-muted-foreground mt-1">{delta}</div>
    </div>
  );
}