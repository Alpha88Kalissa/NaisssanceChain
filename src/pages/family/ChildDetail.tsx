import { Link, useNavigate, useParams } from "react-router-dom";
import { useFamilies } from "@/store/families";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Download, QrCode, Share2, ShieldAlert, ShieldCheck } from "lucide-react";
import { format } from "date-fns/format";
import { downloadPDF } from "@/lib/pdf";
import { buildQRPayload, shortHash, verifyRecordIntegrity } from "@/lib/blockchain";
import { safeDate } from "@/lib/dateUtils";
import { toast } from "sonner";
import { useAuth } from "@/store/auth";

export default function FamilyChildDetail() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const uid = useAuth((s) => s.uid);
  const addActivity = useFamilies((s) => s.addActivity);
  const rec = useFamilies((s) => s.children.find((r) => r.id === id));

  if (!rec) return <div className="p-5">Acte introuvable. <Link to="/family/children" className="text-primary">Retour</Link></div>;
  const integ = verifyRecordIntegrity(rec);

  const share = async () => {
    const data = { title: "Acte de naissance", text: `${rec.childFirstName} ${rec.childLastName} — ${rec.id}`, url: window.location.href };
    if ((navigator as any).share) await (navigator as any).share(data); else navigator.clipboard.writeText(buildQRPayload(rec));
    if (uid) addActivity(uid, { type: "view", title: "Partage acte", detail: `Acte ${rec.id} partagé`, recordId: rec.id });
    toast.success("Lien de l'acte prêt à partager");
  };

  return (
    <div className="px-5 pt-5 pb-6 space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => nav(-1)} className="h-9 w-9 rounded-full bg-card border border-border flex items-center justify-center"><ArrowLeft className="h-4 w-4" /></button>
        <h1 className="text-xl font-bold">Détails de l'acte</h1>
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card text-center space-y-3">
        <div className="font-mono text-xs text-muted-foreground">{rec.id}</div>
        <div className="text-xl font-extrabold">{rec.childFirstName} {rec.childLastName}</div>
        <div className="flex justify-center"><div className="bg-primary-foreground p-3 rounded-2xl border border-border"><QRCodeSVG value={buildQRPayload(rec)} size={140} fgColor="hsl(var(--primary))" /></div></div>
      </div>

      <Section title="Informations enfant">
        <Row label="Nom" value={rec.childLastName} /><Row label="Prénom" value={rec.childFirstName} />
        <Row label="Sexe" value={rec.sex === "M" ? "Garçon" : "Fille"} /><Row label="Date naissance" value={rec.birthDate ? format(safeDate(rec.birthDate), "dd/MM/yyyy") : "—"} />
        <Row label="Heure" value={rec.birthTime || "—"} /><Row label="Localité" value={`${rec.region} — ${rec.locality || "—"}`} />
      </Section>

      <Section title="Informations parents">
        <Row label="Père" value={`${rec.father.firstName} ${rec.father.lastName}`} /><Row label="Téléphone père" value={rec.father.phone || "—"} />
        <Row label="Mère" value={`${rec.mother.firstName} ${rec.mother.lastName}`} /><Row label="Téléphone mère" value={rec.mother.phone || "—"} />
      </Section>

      <div className={`rounded-2xl border p-5 shadow-card ${integ.valid ? "bg-success/10 border-success/30 shadow-glow" : "bg-destructive/10 border-destructive/30"}`}>
        <div className="flex items-center gap-2 font-bold mb-3">{integ.valid ? <ShieldCheck className="h-5 w-5 text-success" /> : <ShieldAlert className="h-5 w-5 text-destructive" />}{integ.valid ? "Blockchain Vérifiée" : "Intégrité compromise"}</div>
        <Row label="Hash" value={shortHash(rec.blockchainHash)} /><Row label="Algorithme" value="SHA-256" />
        <Row label="Preuve" value={integ.valid ? "Intégrité validée" : "Falsification possible"} />
      </div>

      <div className="space-y-2">
        <Button className="w-full h-11 bg-gradient-primary" onClick={() => { downloadPDF(rec); if (uid) addActivity(uid, { type: "download", title: "Téléchargement PDF", detail: `PDF ${rec.id} téléchargé`, recordId: rec.id }); toast.success("PDF téléchargé"); }}><Download className="mr-2 h-4 w-4" /> Télécharger PDF</Button>
        <div className="grid grid-cols-2 gap-2"><Button variant="outline" className="h-11" onClick={share}><Share2 className="mr-2 h-4 w-4" /> Partager</Button><Button variant="outline" className="h-11" onClick={() => nav("/family/scan")}><QrCode className="mr-2 h-4 w-4" /> Vérifier</Button></div>
      </div>
    </div>
  );
}

function Section({ title, children }: any) { return <div className="rounded-2xl bg-card border border-border p-5 shadow-card space-y-3"><h3 className="font-bold text-sm">{title}</h3>{children}</div>; }
function Row({ label, value }: { label: string; value: string }) { return <div className="flex justify-between gap-4 text-sm"><span className="text-muted-foreground">{label}</span><span className="font-medium text-right break-all">{value}</span></div>; }