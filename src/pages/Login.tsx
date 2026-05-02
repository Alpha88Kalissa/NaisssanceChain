import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/store/auth";
import { Eye, EyeOff, ShieldCheck, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import motherChildImg from "@/assets/mother-child.jpg";

export default function Login() {
  const nav = useNavigate();
  const login = useAuth((s) => s.login);
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !pwd) { toast.error("Veuillez remplir tous les champs"); return; }
    setLoading(true);
    try {
      await login(email, pwd);
      const role = useAuth.getState().role;
      toast.success(`Bienvenue ${role === "admin" ? "Admin" : "Agent"}`);
      nav(role === "admin" ? "/admin" : "/agent");
    } catch (e: any) {
      setLoading(false);
      const msg = e?.code === "auth/invalid-credential" ? "Email ou mot de passe incorrect"
        : e?.code === "auth/user-not-found" ? "Utilisateur non trouvé"
        : e?.message || "Erreur de connexion";
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left brand */}
      <div className="relative hidden md:flex flex-col justify-between p-10 text-white bg-gradient-hero overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: `url(${motherChildImg})`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/85 via-primary/70 to-primary/50" />
        <Link to="/" className="relative inline-flex items-center gap-2 text-sm text-white/70 hover:text-white transition-smooth w-fit">
          <ArrowLeft className="h-4 w-4" /> Retour à l'accueil
        </Link>
        <div className="relative space-y-6 animate-fade-in-up">
          <Logo variant="light" size="lg" />
          <p className="text-white/80 max-w-sm">Système sécurisé de gestion et de vérification des actes de naissance.</p>
        </div>
        <div className="relative flex items-center gap-3 text-white/70 text-sm">
          <ShieldCheck className="h-5 w-5" /> Accès réservé aux utilisateurs autorisés
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 md:p-10 bg-background">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          <div className="md:hidden flex justify-between items-center">
            <Logo />
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-smooth">← Accueil</Link>
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-foreground">Connexion</h1>
            <p className="text-muted-foreground mt-1">Accédez à votre espace NaissanceChain</p>
          </div>
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email ou identifiant</Label>
              <Input id="email" type="text" placeholder="agent@naissancechain.gov.gn" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pwd">Mot de passe</Label>
              <div className="relative">
                <Input id="pwd" type={show ? "text" : "password"} placeholder="••••••••" value={pwd} onChange={(e) => setPwd(e.target.value)} className="h-12 pr-10" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground"><input type="checkbox" className="rounded" /> Se souvenir de moi</label>
              <a className="text-primary font-medium hover:underline" href="#">Mot de passe oublié ?</a>
            </div>
            <Button type="submit" disabled={loading} className="w-full h-12 bg-gradient-primary hover:opacity-90 shadow-elevated text-base font-semibold transition-smooth">
              {loading ? "Connexion..." : "Se connecter"}
            </Button>
          </form>
          <div className="rounded-xl bg-muted/60 border border-border p-4 text-xs text-muted-foreground">
            <div className="font-semibold text-foreground mb-1">Connexion :</div>
            Utilisez les identifiants fournis par votre administrateur.<br />
            L'accès est basé sur votre rôle (admin ou agent) configuré dans le système.
          </div>
        </div>
      </div>
    </div>
  );
}