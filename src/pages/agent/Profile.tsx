import { useAuth } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { ChevronRight, Lock, Settings, Info, LogOut, ShieldCheck, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { auth, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "@/lib/firebase";

export default function Profile() {
  const { name, email, phone, region, logout } = useAuth();
  const nav = useNavigate();
  const [pwdOpen, setPwdOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");

  return (
    <div className="px-5 pt-5 space-y-5 animate-fade-in">
      <h1 className="text-xl font-bold">Mon profil</h1>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-gradient-primary text-white flex items-center justify-center">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <div className="flex-1">
          <div className="font-bold">{name ?? "Agent GN-08"}</div>
          <div className="text-xs text-muted-foreground">Agent d'enregistrement</div>
          <div className="inline-flex items-center gap-1.5 mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-success/15 text-success">● Actif</div>
        </div>
      </div>

      <div className="rounded-2xl bg-card border border-border p-5 shadow-card space-y-3">
        <h3 className="font-bold text-sm">Informations personnelles</h3>
        <Row label="Email" value={email ?? "agent@naissancechain.gov.gn"} />
        <Row label="Téléphone" value={phone ?? "—"} />
        <Row label="Zone" value={region ?? "—"} />
      </div>

      <div className="rounded-2xl bg-card border border-border shadow-card overflow-hidden">
        <Action icon={Lock} label="Changer le mot de passe" onClick={() => setPwdOpen(true)} />
        <Action icon={Settings} label="Paramètres de l'application" onClick={() => setSettingsOpen(true)} />
        <Action icon={Info} label="À propos" onClick={() => setAboutOpen(true)} />
      </div>

      <Button variant="outline" className="w-full h-12 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => logout().then(() => nav("/"))}>
        <LogOut className="mr-2 h-4 w-4" /> Se déconnecter
      </Button>

      <Dialog open={pwdOpen} onOpenChange={setPwdOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Changer le mot de passe</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <Input type="password" placeholder="Ancien mot de passe" value={oldPwd} onChange={e => setOldPwd(e.target.value)} />
            <Input type="password" placeholder="Nouveau mot de passe" value={newPwd} onChange={e => setNewPwd(e.target.value)} />
            <Button className="w-full bg-gradient-primary" onClick={async () => {
              try {
                const user = auth.currentUser;
                if (!user || !user.email) throw new Error("Non connecté");
                const cred = EmailAuthProvider.credential(user.email, oldPwd);
                await reauthenticateWithCredential(user, cred);
                await updatePassword(user, newPwd);
                toast.success("Mot de passe mis à jour");
                setPwdOpen(false); setOldPwd(""); setNewPwd("");
              } catch (e: any) {
                toast.error(e.message || "Erreur");
              }
            }}>Confirmer</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Paramètres</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span>Langue</span><span className="font-medium">Français</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span>Notifications push</span><span className="font-medium text-success">Activées</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <span>Synchronisation auto</span><span className="font-medium text-success">Activée</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span>Version</span><span className="font-medium">1.0.0</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={aboutOpen} onOpenChange={setAboutOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>À propos</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground text-lg">NaissanceChain v1.0.0</p>
            <p>Système de gestion et de vérification des actes de naissance pour la République de Guinée.</p>
            <p>Développé dans le cadre du Hackathon 2026 par le Groupe GN-08.</p>
            <p>Mode offline-first pour les agents terrain, portail web pour les administrations.</p>
            <div className="pt-2 border-t border-border">
              <p className="text-xs">© 2026 NaissanceChain. Tous droits réservés.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value }: any) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
function Action({ icon: Icon, label, onClick }: any) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-smooth border-b border-border last:border-b-0">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="flex-1 text-left text-sm font-medium">{label}</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}