import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Save } from "lucide-react";
import { useRecords } from "@/store/records";
import { REGIONS_GUINEE, PROFESSIONS } from "@/lib/guinea";
import { toast } from "sonner";
import { updateDoc, doc, db } from "@/lib/firebase";

export default function EditRecord() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const rec = useRecords((s) => s.findById(id));
  const [f, setF] = useState({
    childLastName: "", childFirstName: "", birthDate: "", birthTime: "", sex: "" as "M"|"F"|"",
    region: "", locality: "",
    fLast: "", fFirst: "", fAge: "", fProf: "", fPhone: "",
    mLast: "", mFirst: "", mAge: "", mProf: "", mPhone: "",
  });

  useEffect(() => {
    if (rec) {
      setF({
        childLastName: rec.childLastName, childFirstName: rec.childFirstName,
        birthDate: rec.birthDate, birthTime: rec.birthTime || "", sex: rec.sex,
        region: rec.region, locality: rec.locality || "",
        fLast: rec.father.lastName, fFirst: rec.father.firstName, fAge: rec.father.age,
        fProf: rec.father.profession, fPhone: rec.father.phone || "",
        mLast: rec.mother.lastName, mFirst: rec.mother.firstName, mAge: rec.mother.age,
        mProf: rec.mother.profession, mPhone: rec.mother.phone || "",
      });
    }
  }, [rec]);

  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));

  if (!rec) return <div className="p-6">Enregistrement introuvable. <Link className="text-primary" to="/agent/list">Retour</Link></div>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.childLastName || !f.childFirstName || !f.birthDate || !f.sex || !f.region) {
      toast.error("Veuillez remplir les champs obligatoires"); return;
    }
    const updated = {
      childLastName: f.childLastName, childFirstName: f.childFirstName,
      birthDate: f.birthDate, birthTime: f.birthTime, sex: f.sex,
      region: f.region, locality: f.locality,
      father: { lastName: f.fLast, firstName: f.fFirst, age: f.fAge, profession: f.fProf, phone: f.fPhone },
      mother: { lastName: f.mLast, firstName: f.mFirst, age: f.mAge, profession: f.mProf, phone: f.mPhone },
    };
    // Update local state
    useRecords.setState({
      records: useRecords.getState().records.map(r => r.id === id ? { ...r, ...updated } : r)
    });
    // Update Firestore
    try {
      await updateDoc(doc(db, "records", id), updated);
    } catch (e) {
      console.warn("Firestore update failed, saved locally", e);
    }
    toast.success("Enregistrement modifié");
    nav(`/agent/record/${id}`);
  };

  return (
    <div className="px-5 pt-5 pb-6 space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => nav(-1)} className="h-9 w-9 rounded-full bg-card border border-border flex items-center justify-center hover:bg-muted transition-smooth"><ArrowLeft className="h-4 w-4" /></button>
        <h1 className="text-xl font-bold">Modifier l'enregistrement</h1>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <Section title="Informations sur l'enfant">
          <Field label="Nom *" v={f.childLastName} onC={(v: string) => set("childLastName", v)} />
          <Field label="Prénom *" v={f.childFirstName} onC={(v: string) => set("childFirstName", v)} />
          <Field label="Date de naissance *" type="date" v={f.birthDate} onC={(v: string) => set("birthDate", v)} />
          <Field label="Heure" type="time" v={f.birthTime} onC={(v: string) => set("birthTime", v)} />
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
          <SelectField label="Région *" value={f.region} onC={(v: string) => set("region", v)} options={REGIONS_GUINEE} />
          <Field label="Lieu précis" v={f.locality} onC={(v: string) => set("locality", v)} />
        </Section>

        <Section title="Père">
          <Field label="Nom" v={f.fLast} onC={(v: string) => set("fLast", v)} />
          <Field label="Prénom" v={f.fFirst} onC={(v: string) => set("fFirst", v)} />
          <Field label="Âge" type="number" v={f.fAge} onC={(v: string) => set("fAge", v)} />
          <SelectField label="Profession" value={f.fProf} onC={(v: string) => set("fProf", v)} options={PROFESSIONS} />
          <Field label="Téléphone" v={f.fPhone} onC={(v: string) => set("fPhone", v)} />
        </Section>

        <Section title="Mère">
          <Field label="Nom" v={f.mLast} onC={(v: string) => set("mLast", v)} />
          <Field label="Prénom" v={f.mFirst} onC={(v: string) => set("mFirst", v)} />
          <Field label="Âge" type="number" v={f.mAge} onC={(v: string) => set("mAge", v)} />
          <SelectField label="Profession" value={f.mProf} onC={(v: string) => set("mProf", v)} options={PROFESSIONS} />
          <Field label="Téléphone" v={f.mPhone} onC={(v: string) => set("mPhone", v)} />
        </Section>

        <Button type="submit" className="w-full h-12 bg-gradient-primary hover:opacity-90 shadow-elevated font-semibold">
          <Save className="mr-2 h-4 w-4" /> Enregistrer les modifications
        </Button>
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