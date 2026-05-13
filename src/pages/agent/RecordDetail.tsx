import { useParams, Link, useNavigate } from "react-router-dom";
import { useRecords } from "@/store/records";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Download, Share2, Printer } from "lucide-react";
import { format } from "date-fns/format";
import { toast } from "sonner";
import { downloadPDF } from "@/lib/pdf";
import { safeDate } from "@/lib/dateUtils";
import { buildQRPayload, verifyRecordIntegrity, shortHash } from "@/lib/blockchain";
import { ShieldCheck, ShieldAlert } from "lucide-react";

export default function AgentRecordDetail() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const rec = useRecords((s) => s.findById(id));

  if (!rec) return <div className="p-6">Enregistrement introuvable. <Link className="text-primary" to="/agent/list">Retour</Link></div>;
  const integ = verifyRecordIntegrity(rec);

  const share = async () => {
    const data = { title: "Acte de naissance", text: `${rec.childFirstName} ${rec.childLastName} — ${rec.id}`, url: window.location.href };
    if ((navigator as any).share) await (navigator as any).share(data); else { navigator.clipboard.writeText(rec.id); toast.success("ID copié dans le presse-papier"); }
  };

  return (
    <div className="px-5 pt-5 pb-6 space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => nav(-1)} className="h-9 w-9 rounded-full bg-card border border-border flex items-center justify-center"><ArrowLeft className="h-4 w-4" /></button>
        <h1 className="text-xl font-bold">Détails de l'acte</h1>
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card text-center space-y-3">
        <div className="font-mono text-xs text-muted-foreground">{rec.id}</div>
        <div className="text-lg font-bold">{rec.childLastName} {rec.childFirstName}</div>
        <div className="flex justify-center py-2">
          <div className="bg-white p-3 rounded-2xl border border-border"><QRCodeSVG value={buildQRPayload(rec)} size={140} fgColor="#0F7B6C" /></div>
        </div>
        <div className={`mx-auto inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full ${integ.valid ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
          {integ.valid ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
          {integ.valid ? "Blockchain vérifiée" : "Intégrité compromise"} • {shortHash(rec.blockchainHash)}
        </div>
        <div className={`inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full ${rec.status === "pending" ? "bg-warning/15 text-warning" : rec.status === "error" ? "bg-destructive/15 text-destructive" : "bg-success/15 text-success"}`}>
          {rec.status === "pending" ? "🕐 En attente" : rec.status === "error" ? "🔴 Erreur" : "✅ Synchronisé"}
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card space-y-3">
        <h3 className="font-bold text-sm">Enfant</h3>
        <Row label="Sexe" value={rec.sex === "M" ? "Garçon" : "Fille"} />
        <Row label="Date de naissance" value={rec.birthDate ? format(safeDate(rec.birthDate), "dd/MM/yyyy") : "—"} />
        <Row label="Heure" value={rec.birthTime || "—"} />
        <Row label="Région" value={rec.region} />
        <Row label="Localité" value={rec.locality || "—"} />
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card space-y-3">
        <h3 className="font-bold text-sm">Parents</h3>
        <Row label="Père" value={`${rec.father.firstName} ${rec.father.lastName}`} />
        <Row label="Mère" value={`${rec.mother.firstName} ${rec.mother.lastName}`} />
      </div>

      <div className="space-y-2">
        <Button className="w-full h-11 bg-gradient-primary" onClick={() => { downloadPDF(rec); toast.success("PDF téléchargé"); }}><Download className="mr-2 h-4 w-4" /> Télécharger PDF</Button>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-11" onClick={share}><Share2 className="mr-2 h-4 w-4" /> Partager</Button>
          <Button variant="outline" className="h-11" onClick={() => nav("/agent/list")}><ArrowLeft className="mr-2 h-4 w-4" /> Retour</Button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}