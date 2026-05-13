import { useEffect, useState } from "react";
import { useAgents } from "@/store/agents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { UserPlus, Search, ToggleLeft, ToggleRight, Trash2, Pencil, Eye } from "lucide-react";
import { REGIONS_GUINEE } from "@/lib/guinea";
import { db } from "@/lib/firebase";
import { format } from "date-fns/format";
import { toast } from "sonner";
import { safeDate } from "@/lib/dateUtils";

export default function Agents() {
  const { agents, add, remove, toggle } = useAgents();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", email: "", phone: "", region: "", password: "" });
  const [fLocality, setFLocality] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editAgent, setEditAgent] = useState<any>(null);
  const [editF, setEditF] = useState({ name: "", phone: "", region: "", locality: "" });

  const handleEdit = (a: any) => {
    setEditAgent(a);
    setEditF({ name: a.name, phone: a.phone, region: a.region, locality: a.locality || "" });
    setEditOpen(true);
  };

  const saveEdit = async () => {
    if (!editAgent) return;
    try {
      const { updateDoc, doc } = await import("@/lib/firebase");
      await updateDoc(doc(db, "users", editAgent.id), { name: editF.name, phone: editF.phone, region: editF.region, locality: editF.locality });
      toast.success("Agent modifié avec succès");
      setEditOpen(false);
    } catch (e: any) {
      toast.error(e.message || "Erreur");
    }
  };

  const filtered = agents.filter(a =>
    !q || `${a.name} ${a.email} ${a.region}`.toLowerCase().includes(q.toLowerCase())
  );

  const handleAdd = () => {
    if (!f.name || !f.email || !f.password || !f.region) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }
    add({ name: f.name, email: f.email, phone: f.phone, region: f.region, locality: fLocality, status: "active", password: f.password })
      .then(() => {
        toast.success(`Agent ${f.name} ajouté avec succès`);
        setF({ name: "", email: "", phone: "", region: "", password: "" });
        setFLocality("");
        setOpen(false);
      })
      .catch((e: any) => toast.error(e.message || "Erreur lors de la création"));
  };

  useEffect(() => {
    const unsub = useAgents.getState().loadFromFirestore();
    return unsub;
  }, []);

  return (
    <><div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Gestion des agents</h1>
          <p className="text-muted-foreground text-sm mt-1">{agents.length} agent{agents.length > 1 ? "s" : ""} enregistré{agents.length > 1 ? "s" : ""}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary"><UserPlus className="mr-2 h-4 w-4" /> Ajouter un agent</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Nouvel agent</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-1.5"><Label>Nom complet *</Label><Input value={f.name} onChange={e => setF({...f, name: e.target.value})} placeholder="Ex: Agent GN-15" /></div>
              <div className="space-y-1.5"><Label>Email *</Label><Input type="email" value={f.email} onChange={e => setF({...f, email: e.target.value})} placeholder="agent@naissancechain.gov.gn" /></div>
              <div className="space-y-1.5"><Label>Mot de passe *</Label><Input type="password" value={f.password} onChange={e => setF({...f, password: e.target.value})} placeholder="••••••••" /></div>
              <div className="space-y-1.5"><Label>Téléphone</Label><Input value={f.phone} onChange={e => setF({...f, phone: e.target.value})} placeholder="+224..." /></div>
              <div className="space-y-1.5">
                <Label>Région *</Label>
                <Select value={f.region} onValueChange={v => setF({...f, region: v})}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner..." /></SelectTrigger>
                  <SelectContent>{REGIONS_GUINEE.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Lieu spécifique</Label><Input value={fLocality} onChange={e => setFLocality(e.target.value)} placeholder="Quartier, village..." /></div>
              <Button onClick={handleAdd} className="w-full bg-gradient-primary">Enregistrer l'agent</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-2xl bg-card border border-border p-4 shadow-card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9 h-10" placeholder="Rechercher un agent..." value={q} onChange={e => setQ(e.target.value)} />
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-6 py-3 font-semibold">ID</th>
                <th className="text-left px-6 py-3 font-semibold">Nom</th>
                <th className="text-left px-6 py-3 font-semibold">Email</th>
                <th className="text-left px-6 py-3 font-semibold">Téléphone</th>
                <th className="text-left px-6 py-3 font-semibold">Région</th>
                <th className="text-left px-6 py-3 font-semibold">Lieu</th>
                <th className="text-left px-6 py-3 font-semibold">Statut</th>
                <th className="text-left px-6 py-3 font-semibold">Créé le</th>
                <th className="text-right px-6 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id} className="border-t border-border hover:bg-muted/30 transition-smooth">
                  <td className="px-6 py-3.5 font-mono text-xs">{a.id}</td>
                  <td className="px-6 py-3.5 font-medium">{a.name}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{a.email}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{a.phone}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{a.region}</td>
                  <td className="px-6 py-3.5 text-muted-foreground">{a.locality || "—"}</td>
                  <td className="px-6 py-3.5">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${a.status === "active" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                      {a.status === "active" ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-muted-foreground">{format(safeDate(a.createdAt), "dd/MM/yyyy")}</td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                    <button onClick={() => handleEdit(a)} className="h-8 w-8 rounded-lg hover:bg-primary/10 flex items-center justify-center transition-smooth" title="Éditer">
                      <Pencil className="h-4 w-4 text-primary" />
                    </button>
                    <button onClick={() => { toggle(a.id); toast.success("Statut mis à jour"); }} className="h-8 w-8 rounded-lg hover:bg-muted flex items-center justify-center transition-smooth">
                      {a.status === "active" ? <ToggleRight className="h-4 w-4 text-success" /> : <ToggleLeft className="h-4 w-4 text-muted-foreground" />}
                    </button>
                    <button onClick={() => { if (confirm("Supprimer cet agent ?")) { remove(a.id); toast.success("Agent supprimé"); } }} className="h-8 w-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center transition-smooth">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-6 py-12 text-center text-muted-foreground">Aucun agent trouvé</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Modifier l'agent</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-1.5"><Label>Nom complet</Label><Input value={editF.name} onChange={e => setEditF({...editF, name: e.target.value})} /></div>
            <div className="space-y-1.5"><Label>Téléphone</Label><Input value={editF.phone} onChange={e => setEditF({...editF, phone: e.target.value})} /></div>
            <div className="space-y-1.5"><Label>Lieu spécifique</Label><Input value={editF.locality} onChange={e => setEditF({...editF, locality: e.target.value})} /></div>
            <div className="space-y-1.5">
              <Label>Région</Label>
              <Select value={editF.region} onValueChange={v => setEditF({...editF, region: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{REGIONS_GUINEE.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <Button onClick={saveEdit} className="w-full bg-gradient-primary">Enregistrer les modifications</Button>
          </div>
        </DialogContent>
    </Dialog>
    </>
  );
}