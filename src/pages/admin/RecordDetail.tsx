import { useParams, Link, useNavigate } from "react-router-dom";
import { useRecords } from "@/store/records";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Printer, CheckCircle2, XCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { toast } from "sonner";
import { downloadPDF, printPDF } from "@/lib/pdf";

export default function RecordDetail() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const rec = useRecords((s) => s.findById(id));
  const validate = useRecords((s) => s.validate);
  const reject = useRecords((s) => s.reject);

  if (!rec) return <div>Acte introuvable. <Link to="/admin/records" className="text-primary">Retour</Link></div>;

  return (
    <div className="space-y-6 max-w-5xl">
      <button onClick={() => nav(-1)} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-smooth">
        <ArrowLeft className="h-4 w-4" /> Retour à la liste
      </button>

      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Détails de l'acte</h1>
          <p className="text-muted-foreground text-sm mt-1 font-mono">{rec.id}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { reject(rec.id); toast.error("Acte rejeté"); }}><XCircle className="mr-2 h-4 w-4" /> Rejeter</Button>
          <Button className="bg-gradient-primary" onClick={() => { validate(rec.id); toast.success("Acte validé"); }}><CheckCircle2 className="mr-2 h-4 w-4" /> Valider</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Informations sur l'enfant">
            <Field l="ID Acte" v={rec.id} mono />
            <Field l="Sexe" v={rec.sex === "M" ? "Garçon" : "Fille"} />
            <Field l="Nom" v={rec.childLastName} />
            <Field l="Prénom" v={rec.childFirstName} />
            <Field l="Date de naissance" v={format(new Date(rec.birthDate), "dd/MM/yyyy")} />
            <Field l="Heure" v={rec.birthTime || "—"} />
            <Field l="Région" v={rec.region} />
            <Field l="Lieu précis" v={rec.locality || "—"} />
            <Field l="Enregistré par" v={`Agent ${rec.agentId}`} />
            <Field l="Date d'enregistrement" v={format(new Date(rec.createdAt), "dd/MM/yyyy - HH:mm")} />
          </Card>
          <Card title="Informations sur les parents">
            <div className="md:col-span-2 grid md:grid-cols-2 gap-6">
              <Parent label="Père" p={rec.father} />
              <Parent label="Mère" p={rec.mother} />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-card border border-border p-6 shadow-card text-center">
            <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-4">QR Code de l'acte</h3>
            <div className="flex justify-center">
              <div className="bg-white p-4 rounded-2xl border border-border"><QRCodeSVG value={rec.id} size={180} fgColor="#0F7B6C" /></div>
            </div>
            <div className="font-mono text-xs mt-4 text-muted-foreground">{rec.id}</div>
          </div>
          <div className="space-y-2">
            <Button className="w-full h-11" variant="outline" onClick={() => { downloadPDF(rec); toast.success("PDF téléchargé"); }}><Download className="mr-2 h-4 w-4" /> Télécharger (PDF)</Button>
            <Button className="w-full h-11" variant="outline" onClick={() => { printPDF(rec); }}><Printer className="mr-2 h-4 w-4" /> Imprimer</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: any) {
  return (
    <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
      <h3 className="font-bold text-base mb-4">{title}</h3>
      <div className="grid md:grid-cols-2 gap-x-6 gap-y-3">{children}</div>
    </div>
  );
}
function Field({ l, v, mono }: any) {
  return (
    <div className="flex justify-between gap-3 text-sm py-2 border-b border-border last:border-b-0">
      <span className="text-muted-foreground">{l}</span>
      <span className={`font-medium text-right ${mono ? "font-mono text-xs" : ""}`}>{v}</span>
    </div>
  );
}
function Parent({ label, p }: any) {
  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-wider text-primary mb-2">{label}</div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-muted-foreground">Nom</span><span className="font-medium">{p.lastName || "—"}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Prénom</span><span className="font-medium">{p.firstName || "—"}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Âge</span><span className="font-medium">{p.age || "—"}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Profession</span><span className="font-medium">{p.profession || "—"}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">Téléphone</span><span className="font-medium">{p.phone || "—"}</span></div>
      </div>
    </div>
  );
}