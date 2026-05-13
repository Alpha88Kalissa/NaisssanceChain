import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, CheckCircle2, QrCode, ShieldCheck } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useFamilies } from "@/store/families";
import { toast } from "sonner";

export default function FamilyScan() {
  const uid = useAuth((s) => s.uid);
  const linkChildByQR = useFamilies((s) => s.linkChildByQR);
  const children = useFamilies((s) => s.children);
  const [raw, setRaw] = useState("");
  const [scanning, setScanning] = useState(false);
  const [linked, setLinked] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setScanning(true);
    } catch { toast.error("Impossible d'accéder à la caméra"); }
  };
  const stopCamera = () => { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; setScanning(false); };
  const link = async (value = raw) => {
    if (!uid || !value.trim()) return;
    try { const rec = await linkChildByQR(uid, value.trim()); setLinked(`${rec.childFirstName} ${rec.childLastName}`); toast.success("Enfant lié avec succès"); }
    catch (e: any) { toast.error(e?.message || "QR code invalide"); }
  };
  useEffect(() => () => stopCamera(), []);

  return (
    <div className="px-5 pt-5 space-y-5 animate-fade-in">
      <div><h1 className="text-xl font-bold">Lier un enfant</h1><p className="text-sm text-muted-foreground">Scanner le QR code présent sur l’acte</p></div>
      <div className="rounded-2xl bg-card border border-border p-5 shadow-card space-y-4">
        {scanning ? <div className="aspect-square rounded-2xl overflow-hidden bg-foreground relative"><video ref={videoRef} className="w-full h-full object-cover" playsInline muted /><div className="absolute inset-8 rounded-2xl border-2 border-primary-glow shadow-glow animate-pulse" /></div> : <div className="aspect-square rounded-2xl bg-primary/5 border-2 border-dashed border-primary/30 flex flex-col items-center justify-center gap-3 text-center"><QrCode className="h-16 w-16 text-primary" /><div className="font-bold">Scanner QR</div><div className="text-xs text-muted-foreground max-w-[220px]">Caméra + saisie manuelle pour garantir la liaison même si le scan optique est indisponible.</div></div>}
        <Button className="w-full h-11 bg-gradient-primary" onClick={scanning ? stopCamera : startCamera}><Camera className="mr-2 h-4 w-4" /> {scanning ? "Arrêter la caméra" : "Activer la caméra"}</Button>
      </div>
      <div className="rounded-2xl bg-card border border-border p-5 shadow-card space-y-3">
        <Input className="h-11 font-mono" placeholder="NC-2026-000123|hash" value={raw} onChange={(e) => setRaw(e.target.value)} />
        <Button variant="outline" className="w-full h-11" onClick={() => link()}><ShieldCheck className="mr-2 h-4 w-4" /> Vérifier et lier</Button>
        {children[0] && <Button variant="ghost" className="w-full h-10" onClick={() => link(`${children[0].id}|${children[0].blockchainHash || ""}`)}>Tester avec un enfant existant</Button>}
      </div>
      {linked && <div className="rounded-2xl bg-success/10 border border-success/30 p-5 text-center shadow-glow"><CheckCircle2 className="h-10 w-10 mx-auto text-success mb-2" /><div className="font-bold text-success">{linked} est lié à votre compte</div></div>}
    </div>
  );
}