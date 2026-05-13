import { useParams, Link, useNavigate } from "react-router-dom";
import { useRecords } from "@/store/records";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, ArrowLeft, Download, Share2, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { downloadPDF } from "@/lib/pdf";
import { buildQRPayload, shortHash } from "@/lib/blockchain";
import { safeDate } from "@/lib/dateUtils";

export default function Success() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const rec = useRecords((s) => s.findById(id));

  if (!rec) return <div className="p-6">Enregistrement introuvable. <Link className="text-primary" to="/agent">Retour</Link></div>;

  const share = async () => {
    const data = { title: "Acte de naissance", text: `${rec.childFirstName} ${rec.childLastName} — ${rec.id}`, url: window.location.href };
    if ((navigator as any).share) await (navigator as any).share(data); else { navigator.clipboard.writeText(rec.id); toast.success("ID copié"); }
  };

  return (
    <div className="px-5 pt-5 space-y-5 animate-fade-in">
      <button onClick={() => nav("/agent")} className="h-9 w-9 rounded-full bg-card border border-border flex items-center justify-center"><ArrowLeft className="h-4 w-4" /></button>

      <div className="flex flex-col items-center text-center space-y-3 pt-4">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-success/30 animate-pulse-ring" />
          <div className="relative h-20 w-20 rounded-full bg-success flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-white" />
          </div>
        </div>
        <h1 className="text-2xl font-extrabold">Enregistrement réussi !</h1>
        <p className="text-muted-foreground text-sm max-w-xs">L'acte de naissance a été enregistré avec succès.</p>
      </div>

      <div className="rounded-2xl bg-card border border-border p-6 shadow-card text-center space-y-4 animate-scale-in">
        <div className="font-bold text-lg">Acte de naissance</div>
        <div className="text-sm text-muted-foreground">ID : <span className="font-mono text-foreground">{rec.id}</span></div>
        <div className="text-xs text-muted-foreground">{format(safeDate(rec.createdAt), "dd/MM/yyyy - HH:mm")}</div>
        <div className="flex justify-center py-2">
          <div className="bg-white p-4 rounded-2xl border border-border">
            <QRCodeSVG value={buildQRPayload(rec)} size={180} fgColor="#0F7B6C" />
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full bg-success/15 text-success">
          <ShieldCheck className="h-3 w-3" /> Blockchain : {shortHash(rec.blockchainHash)}
        </div>
        <div className={`inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full ${rec.status === "pending" ? "bg-warning/15 text-warning" : "bg-success/15 text-success"}`}>
          {rec.status === "pending" ? "🕐 En attente de sync" : "✅ Synchronisé"}
        </div>
      </div>

      <div className="space-y-2">
        <Button className="w-full h-12 bg-gradient-primary" onClick={() => nav(`/agent/list`)}>Voir l'acte</Button>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" className="h-11" onClick={() => { downloadPDF(rec); toast.success("PDF téléchargé"); }}><Download className="mr-2 h-4 w-4" /> PDF</Button>
          <Button variant="outline" className="h-11" onClick={share}><Share2 className="mr-2 h-4 w-4" /> Partager</Button>
        </div>
        <Button variant="ghost" className="w-full" onClick={() => nav("/agent")}>Retour à l'accueil</Button>
      </div>
    </div>
  );
}