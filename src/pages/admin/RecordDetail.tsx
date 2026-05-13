import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useRecords } from "@/store/records";
import { normalizeBirthRecord } from "@/store/records";
import { useAgents } from "@/store/agents";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Printer, CheckCircle2, XCircle, MapPin, User, ShieldCheck, ShieldAlert } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns/format";
import { toast } from "sonner";
import { downloadPDF, printPDF } from "@/lib/pdf";
import { safeDate } from "@/lib/dateUtils";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { buildQRPayload, verifyRecordIntegrity, shortHash } from "@/lib/blockchain";
import { db, doc, getDoc } from "@/lib/firebase";
import type { BirthRecord } from "@/store/records";

export default function RecordDetail() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const recFromStore = useRecords((s) => s.findById(id));
  const [remoteRec, setRemoteRec] = useState<BirthRecord | null>(null);
  const rec = recFromStore || remoteRec;
  const validate = useRecords((s) => s.validate);
  const reject = useRecords((s) => s.reject);
  const agents = useAgents((s) => s.agents);
  const agent = rec ? agents.find(a => a.id === rec.agentId) : null;
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (recFromStore || !id) return;
    getDoc(doc(db, "records", id)).then((snap) => {
      if (snap.exists()) setRemoteRec(normalizeBirthRecord(snap.data(), snap.id));
    }).catch(console.warn);
  }, [id, recFromStore]);

  useEffect(() => {
    if (!rec?.latitude || !rec?.longitude || !mapRef.current) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    const map = L.map(mapRef.current).setView([rec.latitude, rec.longitude], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);
    L.marker([rec.latitude, rec.longitude]).addTo(map)
      .bindPopup(`<b>${rec.region}</b><br/>${rec.locality || ""}`).openPopup();
    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, [rec?.latitude, rec?.longitude]);

  if (!rec) return <div>Acte introuvable. <Link to="/admin/records" className="text-primary">Retour</Link></div>;
  const integ = verifyRecordIntegrity(rec);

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
            <Field l="Date de naissance" v={format(safeDate(rec.birthDate), "dd/MM/yyyy")} />
            <Field l="Heure" v={rec.birthTime || "—"} />
            <Field l="Région" v={rec.region} />
            <Field l="Lieu précis" v={rec.locality || "—"} />
            <Field l="Enregistré par" v={agent ? agent.name : `Agent ${rec.agentId}`} />
            <Field l="Date d'enregistrement" v={format(safeDate(rec.createdAt), "dd/MM/yyyy - HH:mm")} />
          </Card>

          {/* Agent info section */}
          <Card title="👤 Agent enregistreur">
            {agent ? (
              <>
                <Field l="Nom" v={agent.name} />
                <Field l="Email" v={agent.email} />
                <Field l="Téléphone" v={agent.phone || "—"} />
                <Field l="Région affectée" v={agent.region} />
                <Field l="Lieu spécifique" v={agent.locality || "—"} />
              </>
            ) : (
              <div className="col-span-2 text-sm text-muted-foreground">Information agent non disponible (ID: {rec.agentId})</div>
            )}
          </Card>

          {/* Geolocation section */}
          <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
            <h3 className="font-bold text-base mb-4 flex items-center gap-2"><MapPin className="h-5 w-5 text-primary" /> Géolocalisation de l'enregistrement</h3>
            {rec.latitude && rec.longitude ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Latitude</span><span className="font-mono font-medium">{rec.latitude.toFixed(6)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Longitude</span><span className="font-mono font-medium">{rec.longitude.toFixed(6)}</span></div>
                </div>
                <div className="text-sm flex justify-between"><span className="text-muted-foreground">Adresse</span><span className="font-medium">{rec.geoAddress || `${rec.region}, ${rec.locality || ""}`}</span></div>
                <div ref={mapRef} className="h-64 rounded-xl overflow-hidden border border-border" />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Aucune donnée de géolocalisation disponible pour cet enregistrement.</p>
            )}
          </div>

          <Card title="Informations sur les parents">
            <div className="md:col-span-2 grid md:grid-cols-2 gap-6">
              <Parent label="Père" p={rec.father} />
              <Parent label="Mère" p={rec.mother} />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          {/* Blockchain Security Card */}
          <div className={`rounded-2xl border p-5 shadow-card ${integ.valid ? "bg-gradient-to-br from-success/10 to-success/5 border-success/30 shadow-glow" : "bg-destructive/10 border-destructive/30"}`}>
            <div className="flex items-center gap-2 mb-3">
              {integ.valid ? <ShieldCheck className="h-5 w-5 text-success" /> : <ShieldAlert className="h-5 w-5 text-destructive" />}
              <h3 className={`font-bold text-sm ${integ.valid ? "text-success" : "text-destructive"}`}>
                {integ.valid ? "🔒 Blockchain vérifiée" : "⚠ Intégrité compromise"}
              </h3>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between gap-2"><span className="text-muted-foreground">Hash</span><span className="font-mono">{shortHash(rec.blockchainHash)}</span></div>
              <div className="flex justify-between gap-2"><span className="text-muted-foreground">Statut</span><span className="font-semibold">{rec.blockchainStatus || (integ.valid ? "verified" : "compromised")}</span></div>
              {rec.blockchainTimestamp && <div className="flex justify-between gap-2"><span className="text-muted-foreground">Horodatage</span><span>{format(safeDate(rec.blockchainTimestamp), "dd/MM/yyyy HH:mm")}</span></div>}
              <div className="flex justify-between gap-2"><span className="text-muted-foreground">Algorithme</span><span>SHA-256</span></div>
            </div>
          </div>

          <div className="rounded-2xl bg-card border border-border p-6 shadow-card text-center">
            <h3 className="font-bold text-sm text-muted-foreground uppercase tracking-wider mb-4">QR Code de l'acte</h3>
            <div className="flex justify-center">
              <div className="bg-white p-4 rounded-2xl border border-border"><QRCodeSVG value={buildQRPayload(rec)} size={180} fgColor="#0F7B6C" /></div>
            </div>
            <div className="font-mono text-xs mt-4 text-muted-foreground">{rec.id}</div>
            <div className="font-mono text-[10px] mt-1 text-muted-foreground/70">{shortHash(rec.blockchainHash)}</div>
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