import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useRecords } from "@/store/records";
import { QrCode, Search, CheckCircle2, XCircle, Camera, Download, ArrowRight, ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { db, doc, getDoc as fbGetDoc, setDoc, serverTimestamp } from "@/lib/firebase";
import type { BirthRecord } from "@/store/records";
import { downloadPDF } from "@/lib/pdf";
import { toast } from "sonner";
import { useEffect, useRef } from "react";
import { buildQRPayload, parseQRPayload, verifyRecordIntegrity, shortHash } from "@/lib/blockchain";
import { safeDate } from "@/lib/dateUtils";

export default function Verify() {
  const findById = useRecords((s) => s.findById);
  const records = useRecords((s) => s.records);
  const [id, setId] = useState("");
  const [result, setResult] = useState<BirthRecord | null>(null);
  const [integrity, setIntegrity] = useState<{ valid: boolean; expected: string; actual?: string } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [searched, setSearched] = useState(false);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const finalize = (rec: BirthRecord, scannedHash?: string) => {
    const integ = verifyRecordIntegrity(rec);
    // If a hash was scanned in the QR, also compare with it
    const valid = integ.valid && (!scannedHash || scannedHash === rec.blockchainHash);
    setResult(rec);
    setIntegrity({ valid, expected: integ.expected, actual: rec.blockchainHash });
    // audit log
    const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
    setDoc(doc(db, "audit_logs", logId), {
      action: "record.verify",
      recordId: rec.id,
      status: valid ? "verified" : "compromised",
      details: valid ? "Intégrité blockchain valide" : "Hash recalculé différent",
      timestamp: serverTimestamp(),
    }).catch(console.warn);
    if (valid) toast.success("Acte vérifié — Intégrité blockchain valide");
    else toast.error("⚠ Intégrité compromise");
  };

  const verify = (raw?: string) => {
    const trimmed = (raw ?? id).trim();
    if (!trimmed) return;
    setSearched(true);
    setResult(null);
    setIntegrity(null);
    setVerifying(true);
    const { id: rid, hash } = parseQRPayload(trimmed);
    const local = findById(rid);
    if (local) { setTimeout(() => { finalize(local, hash); setVerifying(false); }, 600); return; }
    fbGetDoc(doc(db, "records", rid)).then(snap => {
      if (snap.exists()) finalize({ ...snap.data(), id: snap.id } as BirthRecord, hash);
    }).catch(console.warn).finally(() => setVerifying(false));
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setScanning(true);
      toast.info("Caméra activée — Scannez un QR code d'acte");
    } catch {
      toast.error("Impossible d'accéder à la caméra");
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  useEffect(() => { return () => { streamRef.current?.getTracks().forEach(t => t.stop()); }; }, []);

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Vérification d'acte</h1>
        <p className="text-muted-foreground text-sm mt-1">Scannez un QR code ou saisissez l'ID d'un acte</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-card border border-border p-6 shadow-card">
          <Tabs defaultValue="scan">
            <TabsList className="grid grid-cols-2 mb-5">
              <TabsTrigger value="scan"><QrCode className="h-4 w-4 mr-2" /> Scanner QR</TabsTrigger>
              <TabsTrigger value="id"><Search className="h-4 w-4 mr-2" /> Saisir ID</TabsTrigger>
            </TabsList>
            <TabsContent value="scan">
              {scanning ? (
                <div className="space-y-3">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-black relative">
                    <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-2/3 h-2/3 border-2 border-white/50 rounded-2xl" />
                    </div>
                  </div>
                  <Button variant="outline" className="w-full" onClick={stopCamera}>Arrêter la caméra</Button>
                  <p className="text-xs text-muted-foreground text-center">Astuce : Saisissez l'ID manuellement via l'onglet "Saisir ID"</p>
                </div>
              ) : (
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 border-2 border-dashed border-primary/30 flex flex-col items-center justify-center gap-4 text-center p-8">
                  <div className="h-20 w-20 rounded-2xl bg-card border border-border flex items-center justify-center"><QrCode className="h-10 w-10 text-muted-foreground" /></div>
                  <p className="text-sm text-muted-foreground">Placez le QR code dans le cadre pour le scanner</p>
                  <Button variant="outline" onClick={startCamera}><Camera className="mr-2 h-4 w-4" /> Activer la caméra</Button>
                  <p className="text-xs text-muted-foreground">— OU —</p>
                  <Button variant="ghost" size="sm" onClick={() => { const r = records[0]; setId(r.id); setResult(r); setSearched(true); }}>
                    Tester avec un acte
                  </Button>
                  {records.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={() => verify(buildQRPayload(records[0]))}>
                      Tester vérification blockchain
                    </Button>
                  )}
                </div>
              )}
            </TabsContent>
            <TabsContent value="id">
              <div className="space-y-4">
                <Input className="h-12 font-mono" placeholder="Ex : NC-2026-000123 ou NC-…|hash" value={id} onChange={(e) => setId(e.target.value)} />
                <Button onClick={() => verify()} className="w-full h-12 bg-gradient-primary">
                  <ShieldCheck className="mr-2 h-4 w-4" /> Vérifier la blockchain
                </Button>
                <div className="text-xs text-muted-foreground">Suggestions : {records.slice(0,2).map(r => (
                  <button key={r.id} onClick={() => setId(r.id)} className="font-mono text-primary hover:underline mr-2">{r.id}</button>
                ))}</div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <div className="rounded-2xl bg-card border border-border p-6 shadow-card animate-fade-in">
          <h3 className="font-bold text-lg mb-4">Résultat de la vérification</h3>
          {!searched && <div className="text-sm text-muted-foreground py-12 text-center">Aucune recherche pour le moment</div>}
          {verifying && (
            <div className="py-12 flex flex-col items-center gap-3 animate-pulse">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
              <div className="text-sm font-medium">Vérification Blockchain…</div>
              <div className="text-xs text-muted-foreground">Recalcul du hash SHA-256 et comparaison</div>
            </div>
          )}
          {searched && !verifying && !result && (
            <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-5 text-center space-y-2">
              <XCircle className="h-12 w-12 text-destructive mx-auto" />
              <div className="font-bold text-destructive">Acte introuvable</div>
              <div className="text-xs text-muted-foreground">Cet identifiant ne correspond à aucun acte enregistré</div>
            </div>
          )}
          {searched && !verifying && result && (
            <div className="space-y-4 animate-scale-in">
              {integrity?.valid ? (
                <div className="rounded-xl bg-gradient-to-br from-success/15 to-success/5 border border-success/30 p-4 space-y-2 shadow-glow">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-6 w-6 text-success" />
                    <div className="font-bold text-success">🔒 Blockchain Vérifiée</div>
                  </div>
                  <div className="text-xs text-success/80">✅ Acte authentique • 🛡 Intégrité protégée</div>
                </div>
              ) : (
                <div className="rounded-xl bg-destructive/10 border border-destructive/30 p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-6 w-6 text-destructive" />
                    <div className="font-bold text-destructive">⚠ Intégrité compromise</div>
                  </div>
                  <div className="text-xs text-destructive/80">Possible falsification détectée — le hash ne correspond pas.</div>
                </div>
              )}
              <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <span className="text-muted-foreground">ID</span><span className="font-mono">{result.id}</span>
                <span className="text-muted-foreground">Nom</span><span className="font-medium">{result.childLastName} {result.childFirstName}</span>
                <span className="text-muted-foreground">Date</span><span>{result.birthDate ? format(safeDate(result.birthDate), "dd/MM/yyyy") : "—"}</span>
                <span className="text-muted-foreground">Lieu</span><span>{result.region} — {result.locality}</span>
                <span className="text-muted-foreground">Parents</span><span>{result.father.firstName} {result.father.lastName} / {result.mother.firstName} {result.mother.lastName}</span>
                <span className="text-muted-foreground">Hash</span><span className="font-mono text-xs">{shortHash(result.blockchainHash)}</span>
                {result.blockchainTimestamp && <><span className="text-muted-foreground">Horodatage</span><span className="text-xs">{format(safeDate(result.blockchainTimestamp), "dd/MM/yyyy HH:mm")}</span></>}
              </div>
              <div className="flex justify-center py-2">
                <div className="bg-white p-3 rounded-xl border border-border"><QRCodeSVG value={buildQRPayload(result)} size={120} fgColor="#0F7B6C" /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => { downloadPDF(result); toast.success("PDF téléchargé"); }}><Download className="mr-2 h-4 w-4" /> PDF</Button>
                <Button asChild className="bg-gradient-primary"><Link to={`/admin/records/${result.id}`}>Détails <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}