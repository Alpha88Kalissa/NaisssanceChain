import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Cloud, CloudOff } from "lucide-react";
import { useRecords } from "@/store/records";
import { useAuth } from "@/store/auth";
import { REGIONS_GUINEE, PROFESSIONS } from "@/lib/guinea";
import { toast } from "sonner";

export default function NewRecord() {
  const nav = useNavigate();
  const { add, online } = useRecords();
  const [geoPos, setGeoPos] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setGeoPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.warn("Geolocation denied"),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  }, []);

  const [f, setF] = useState({
    childLastName: "", childFirstName: "", birthDate: "", birthTime: "", sex: "" as "M"|"F"|"",
    region: "", locality: "",
    fLast: "", fFirst: "", fAge: "", fProf: "", fPhone: "",
    mLast: "", mFirst: "", mAge: "", mProf: "", mPhone: "",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: React.FormEvent, offline = false) => {
    e.preventDefault();
    if (!f.childLastName || !f.childFirstName || !f.birthDate || !f.sex || !f.region) {
      toast.error("Veuillez remplir les champs obligatoires"); return;
    }
    const agentId = useAuth.getState().uid || "unknown";
    add({
      childLastName: f.childLastName, childFirstName: f.childFirstName,
      birthDate: f.birthDate, birthTime: f.birthTime, sex: f.sex as "M"|"F",
      region: f.region, locality: f.locality,
      father: { lastName: f.fLast, firstName: f.fFirst, age: f.fAge, profession: f.fProf, phone: f.fPhone },
      mother: { lastName: f.mLast, firstName: f.mFirst, age: f.mAge, profession: f.mProf, phone: f.mPhone },
      status: offline ? "pending" : (online ? "synced" : "pending"),
      latitude: geoPos?.lat,
      longitude: geoPos?.lng,
      geoAddress: geoPos ? `${f.region}, ${f.locality || ""}` : undefined,
    }, agentId).then(rec => {
      setF({ childLastName: "", childFirstName: "", birthDate: "", birthTime: "", sex: "" as any, region: "", locality: "", fLast: "", fFirst: "", fAge: "", fProf: "", fPhone: "", mLast: "", mFirst: "", mAge: "", mProf: "", mPhone: "" });
      toast.success("Enregistrement créé");
      nav(`/agent/success/${rec.id}`);
    }).catch(() => toast.error("Erreur lors de l'enregistrement"));
  };

  return (
    <div className="px-5 pt-5 pb-6 space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link to="/agent" className="h-9 w-9 rounded-full bg-card border border-border flex items-center justify-center hover:bg-muted transition-smooth"><ArrowLeft className="h-4 w-4" /></Link>
        <h1 className="text-xl font-bold">Nouvel enregistrement</h1>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <Section title="Informations sur l'enfant">
          <Field label="Nom *" v={f.childLastName} onC={(v) => set("childLastName", v)} placeholder="Entrez le nom" />
          <Field label="Prénom *" v={f.childFirstName} onC={(v) => set("childFirstName", v)} placeholder="Entrez le prénom" />
          <Field label="Date de naissance *" type="date" v={f.birthDate} onC={(v) => set("birthDate", v)} />
          <Field label="Heure" type="time" v={f.birthTime} onC={(v) => set("birthTime", v)} />
          <div>
            <Label>Sexe *</Label>
            <div className="grid grid-cols-2 gap-2 mt-1.5">
              {(["M","F"] as const).map((s) => (
                <button type="button" key={s} onClick={() => set("sex", s)} className={`h-11 rounded-xl border font-medium transition-smooth ${f.sex === s ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:bg-muted"}`}>
                  {s === "M" ? "Garçon" : "Fille"}
                </button>
              ))}
            </div>
          </div>
          <SelectField label="Région *" value={f.region} onC={(v) => set("region", v)} options={REGIONS_GUINEE} />
          <Field label="Lieu précis" v={f.locality} onC={(v) => set("locality", v)} placeholder="Quartier, village…" />
        </Section>

        <Section title="Père">
          <Field label="Nom" v={f.fLast} onC={(v) => set("fLast", v)} />
          <Field label="Prénom" v={f.fFirst} onC={(v) => set("fFirst", v)} />
          <Field label="Âge" type="number" v={f.fAge} onC={(v) => set("fAge", v)} />
          <SelectField label="Profession" value={f.fProf} onC={(v) => set("fProf", v)} options={PROFESSIONS} />
          <Field label="Téléphone" v={f.fPhone} onC={(v) => set("fPhone", v)} placeholder="+224…" />
        </Section>

        <Section title="Mère">
          <Field label="Nom" v={f.mLast} onC={(v) => set("mLast", v)} />
          <Field label="Prénom" v={f.mFirst} onC={(v) => set("mFirst", v)} />
          <Field label="Âge" type="number" v={f.mAge} onC={(v) => set("mAge", v)} />
          <SelectField label="Profession" value={f.mProf} onC={(v) => set("mProf", v)} options={PROFESSIONS} />
          <Field label="Téléphone" v={f.mPhone} onC={(v) => set("mPhone", v)} placeholder="+224…" />
        </Section>

        <div className="space-y-2 pt-2">
          <Button type="submit" className="w-full h-12 bg-gradient-primary hover:opacity-90 shadow-elevated font-semibold">
            <Cloud className="mr-2 h-4 w-4" /> Enregistrer
          </Button>
          <Button type="button" variant="outline" onClick={(e) => submit(e as any, true)} className="w-full h-11">
            <CloudOff className="mr-2 h-4 w-4" /> Enregistrer hors ligne
          </Button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="rounded-2xl bg-card border border-border p-5 shadow-card space-y-4">
      <h3 className="font-bold text-foreground">{title}</h3>
      {children}
    </div>
  );
}
function Field({ label, v, onC, type = "text", placeholder }: any) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input type={type} value={v} onChange={(e) => onC(e.target.value)} placeholder={placeholder} className="h-11" />
    </div>
  );
}
function SelectField({ label, value, onC, options }: any) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onC}>
        <SelectTrigger className="h-11"><SelectValue placeholder="Sélectionner…" /></SelectTrigger>
        <SelectContent>{options.map((o: string) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}