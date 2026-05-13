import { Link } from "react-router-dom";
import { useFamilies } from "@/store/families";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns/format";
import { Baby, ShieldCheck } from "lucide-react";
import { buildQRPayload } from "@/lib/blockchain";
import { safeDate } from "@/lib/dateUtils";

export default function FamilyChildren() {
  const children = useFamilies((s) => s.children);

  return (
    <div className="px-5 pt-5 space-y-4 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Mes enfants</h1>
        <p className="text-sm text-muted-foreground">{children.length} acte{children.length > 1 ? "s" : ""} lié{children.length > 1 ? "s" : ""}</p>
      </div>
      {children.length === 0 && (
        <Link to="/family/scan" className="block rounded-2xl bg-card border border-dashed border-primary/40 p-8 text-center shadow-card">
          <Baby className="h-12 w-12 mx-auto text-primary mb-3" />
          <div className="font-bold">Aucun enfant lié</div>
          <div className="text-sm text-muted-foreground mt-1">Scanner un QR code pour ajouter un acte</div>
        </Link>
      )}
      <div className="space-y-3">
        {children.map((r) => (
          <Link key={r.id} to={`/family/children/${r.id}`} className="block rounded-2xl bg-card border border-border p-4 shadow-card hover:shadow-elevated transition-smooth">
            <div className="flex gap-3">
              <div className="h-14 w-14 rounded-2xl bg-gradient-primary text-primary-foreground flex items-center justify-center font-extrabold text-lg">
                {r.childFirstName?.[0] || "N"}{r.childLastName?.[0] || "C"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold truncate">{r.childFirstName} {r.childLastName}</div>
                <div className="text-xs text-muted-foreground">{r.birthDate ? format(safeDate(r.birthDate), "dd/MM/yyyy") : "—"} • {r.region}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-success/15 text-success">{r.status === "pending" ? "En attente" : "Validé"}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary inline-flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Blockchain</span>
                </div>
              </div>
              <div className="bg-primary-foreground p-2 rounded-xl border border-border h-fit"><QRCodeSVG value={buildQRPayload(r)} size={48} fgColor="hsl(var(--primary))" /></div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}