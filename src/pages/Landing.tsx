import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { ArrowRight, ShieldCheck, Wifi, QrCode, FileCheck2, Heart, GraduationCap, Stethoscope, AlertTriangle, Users, BadgeCheck, Sparkles, Play, ChevronLeft, ChevronRight } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import f1 from "@/assets/feature-1.jpg";
import f2 from "@/assets/feature-2.jpg";
import f3 from "@/assets/feature-3.jpg";
import { QRCodeSVG } from "qrcode.react";

const slides = [
  { img: f1, title: "Enregistrement terrain", text: "L'agent enregistre la naissance dans son village, même sans réseau." },
  { img: f2, title: "QR code unique sécurisé", text: "Chaque acte génère un QR code infalsifiable, vérifiable partout." },
  { img: f3, title: "Vérification administrative", text: "Les administrations valident et consultent les actes en temps réel." },
];

export default function Landing() {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* NAV */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#probleme" className="hover:text-foreground transition-smooth">Problème</a>
            <a href="#solution" className="hover:text-foreground transition-smooth">Solution</a>
            <a href="#demo" className="hover:text-foreground transition-smooth">Démo</a>
            <a href="#impact" className="hover:text-foreground transition-smooth">Impact</a>
          </nav>
          <Button asChild size="sm" className="bg-gradient-primary hover:opacity-90 shadow-elevated transition-smooth">
            <Link to="/login">Se connecter <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-[0.97]" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `url(${heroImg})`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/60 to-transparent" />
        <div className="container relative grid lg:grid-cols-2 gap-12 items-center py-20 md:py-32">
          <div className="text-white space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur px-4 py-1.5 text-xs font-semibold ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5" /> Hackathon 2026 — Groupe GN-08
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.05] tracking-tight">
              Chaque naissance <span className="block text-primary-glow">compte.</span>
            </h1>
            <p className="text-lg md:text-xl text-white/85 max-w-xl">
              1,8 million d'enfants invisibles en Guinée. Avec NaissanceChain, nous transformons chaque naissance en identité légale, sécurisée et vérifiable.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold shadow-elevated h-12 px-7 transition-smooth hover:scale-105">
                <Link to="/login"><ShieldCheck className="mr-2 h-5 w-5" /> Découvrir</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white backdrop-blur h-12 px-7 transition-smooth">
                <a href="#demo"><Play className="mr-2 h-5 w-5" /> Voir la démo</a>
              </Button>
            </div>
            <div className="flex flex-wrap gap-6 pt-6 text-sm text-white/80">
              <div className="flex items-center gap-2"><Wifi className="h-4 w-4 text-primary-glow" /> Mode offline</div>
              <div className="flex items-center gap-2"><QrCode className="h-4 w-4 text-primary-glow" /> QR sécurisé</div>
              <div className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-primary-glow" /> Infalsifiable</div>
            </div>
          </div>

          {/* SLIDER */}
          <div className="relative animate-scale-in">
            <div className="relative rounded-3xl overflow-hidden shadow-elevated ring-1 ring-white/20 bg-white">
              {slides.map((s, i) => (
                <div key={i} className={`transition-opacity duration-700 ${i === slide ? "opacity-100" : "opacity-0 absolute inset-0"}`}>
                  <img src={s.img} alt={s.title} className="w-full h-[420px] object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white">
                    <div className="text-xs font-semibold uppercase tracking-widest text-primary-glow mb-1">Étape {i + 1}/3</div>
                    <h3 className="text-2xl font-bold">{s.title}</h3>
                    <p className="text-white/80 text-sm mt-1">{s.text}</p>
                  </div>
                </div>
              ))}
              <button onClick={() => setSlide((slide - 1 + slides.length) % slides.length)} className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-card transition-smooth">
                <ChevronLeft className="h-5 w-5 text-primary" />
              </button>
              <button onClick={() => setSlide((slide + 1) % slides.length)} className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-card transition-smooth">
                <ChevronRight className="h-5 w-5 text-primary" />
              </button>
              <div className="absolute top-4 right-4 flex gap-1.5">
                {slides.map((_, i) => (
                  <button key={i} onClick={() => setSlide(i)} className={`h-1.5 rounded-full transition-all ${i === slide ? "w-8 bg-primary-glow" : "w-1.5 bg-white/60"}`} />
                ))}
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 hidden md:flex bg-white rounded-2xl shadow-elevated p-4 items-center gap-3 animate-float">
              <div className="h-12 w-12 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold">+1</div>
              <div>
                <div className="text-xs text-muted-foreground">Acte enregistré</div>
                <div className="text-sm font-semibold text-foreground">Conakry • à l'instant</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section id="probleme" className="py-24 bg-background">
        <div className="container">
          <SectionHeader eyebrow="Le problème" title="Des millions d'enfants restent invisibles" />
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <StatCard value="58%" label="des naissances enregistrées en Guinée" tone="warn" />
            <StatCard value="< 40%" label="taux d'enregistrement en zone rurale" tone="warn" />
            <StatCard value="1,8M" label="d'enfants non enregistrés" tone="danger" />
          </div>
          <div className="mt-12 grid md:grid-cols-3 gap-4">
            {[
              { i: GraduationCap, t: "Pas d'école", d: "Sans acte, l'inscription scolaire est refusée." },
              { i: Stethoscope, t: "Pas de soins", d: "L'accès aux services de santé est compromis." },
              { i: Heart, t: "Pas d'identité légale", d: "Aucun droit civique reconnu à vie." },
            ].map((c, i) => (
              <div key={i} className="rounded-2xl bg-card p-6 shadow-card border border-border hover:shadow-elevated transition-smooth hover:-translate-y-1" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="h-12 w-12 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mb-4">
                  <c.i className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{c.t}</h3>
                <p className="text-sm text-muted-foreground mt-1">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOLUTION */}
      <section id="solution" className="py-24 bg-gradient-subtle">
        <div className="container">
          <SectionHeader eyebrow="Notre solution" title="Une chaîne d'enregistrement moderne" />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
            {[
              { i: Users, t: "Application agent", d: "Outil mobile pour les agents terrain." },
              { i: Heart, t: "Espace famille", d: "Les parents consultent les actes et suivent les statuts." },
              { i: Wifi, t: "Mode offline", d: "Fonctionne sans internet, synchro auto." },
              { i: QrCode, t: "QR code unique", d: "Identité numérique infalsifiable." },
            ].map((c, i) => (
              <div key={i} className="group rounded-2xl bg-card p-6 shadow-card border border-border hover:shadow-elevated transition-smooth hover:-translate-y-1">
                <div className="h-12 w-12 rounded-xl bg-gradient-primary text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-smooth">
                  <c.i className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{c.t}</h3>
                <p className="text-sm text-muted-foreground mt-1">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEMO */}
      <section id="demo" className="py-24 bg-background">
        <div className="container">
          <SectionHeader eyebrow="Scénario de démo" title="Du terrain à la vérification, en 4 étapes" />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
            {[
              { n: "01", t: "Enregistrement offline", d: "L'agent saisit la naissance dans le village, sans réseau." },
              { n: "02", t: "Synchronisation", d: "Dès la connexion retrouvée, la donnée est envoyée sur le serveur." },
              { n: "03", t: "QR code généré", d: "Un identifiant unique et un QR code sont créés pour l'enfant." },
              { n: "04", t: "Vérification admin", d: "L'administration vérifie l'acte d'un simple scan." },
            ].map((s, i) => (
              <div key={i} className="relative rounded-2xl bg-card p-6 shadow-card border border-border hover:shadow-elevated transition-smooth hover:-translate-y-1">
                <div className="text-5xl font-extrabold gradient-text mb-3">{s.n}</div>
                <h3 className="text-lg font-bold text-foreground">{s.t}</h3>
                <p className="text-sm text-muted-foreground mt-1">{s.d}</p>
              </div>
            ))}
          </div>

          {/* QR live */}
          <div className="mt-16 rounded-3xl bg-gradient-hero p-10 md:p-14 text-white grid md:grid-cols-2 gap-10 items-center shadow-elevated overflow-hidden relative">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur px-3 py-1 text-xs font-semibold ring-1 ring-white/20">
                <BadgeCheck className="h-3.5 w-3.5" /> Démo interactive
              </div>
              <h3 className="text-3xl md:text-4xl font-extrabold">Un QR code = une identité prouvée.</h3>
              <p className="text-white/85">Chaque acte généré dans NaissanceChain produit un QR code unique vérifiable par n'importe quelle administration.</p>
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 mt-2 transition-smooth hover:scale-105">
                <Link to="/login">Essayer la démo <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="flex justify-center">
              <div className="bg-white p-6 rounded-3xl shadow-elevated animate-float">
                <QRCodeSVG value="NC-2026-000128" size={200} fgColor="#0F7B6C" />
                <div className="text-center text-foreground font-mono text-sm mt-3">NC-2026-000128</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section id="impact" className="py-24 bg-gradient-subtle">
        <div className="container">
          <SectionHeader eyebrow="Impact" title="Chaque naissance = un enfant visible" />
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {[
              { i: GraduationCap, t: "Accès à l'éducation", d: "Inscription scolaire facilitée pour chaque enfant." },
              { i: Stethoscope, t: "Accès aux soins", d: "Couverture santé garantie dès la naissance." },
              { i: ShieldCheck, t: "Contribution aux ODD", d: "Cible 16.9 : identité légale pour tous d'ici 2030." },
            ].map((c, i) => (
              <div key={i} className="rounded-2xl bg-card p-6 shadow-card border border-border hover:shadow-elevated transition-smooth">
                <div className="h-12 w-12 rounded-xl bg-success/10 text-success flex items-center justify-center mb-4">
                  <c.i className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{c.t}</h3>
                <p className="text-sm text-muted-foreground mt-1">{c.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-2xl bg-card p-8 border border-border shadow-card">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-foreground">Sécurisé et infalsifiable</h4>
                <p className="text-sm text-muted-foreground mt-1">Les données sont chiffrées et chaque acte est vérifiable via QR code. Personne ne peut modifier ou supprimer un enregistrement validé.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-background">
        <div className="container">
          <div className="rounded-3xl bg-gradient-primary p-10 md:p-16 text-center text-white shadow-elevated">
            <h2 className="text-4xl md:text-5xl font-extrabold">Donnons une identité à chaque enfant.</h2>
            <p className="mt-4 text-white/85 max-w-2xl mx-auto">Rejoignez NaissanceChain et participez à la révolution de l'état civil en Guinée.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 shadow-elevated h-12 px-7 hover:scale-105 transition-smooth">
                <Link to="/login">Accès agent / famille / admin <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border bg-card">
        <div className="container py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-sm text-muted-foreground">© 2026 NaissanceChain — Hackathon 2026 • Groupe GN-08</p>
        </div>
      </footer>
    </div>
  );
}

function SectionHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="max-w-2xl">
      <div className="text-xs font-bold uppercase tracking-widest text-primary mb-3">{eyebrow}</div>
      <h2 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">{title}</h2>
    </div>
  );
}

function StatCard({ value, label, tone }: { value: string; label: string; tone: "warn" | "danger" }) {
  const colors = tone === "danger" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning";
  return (
    <div className="rounded-2xl bg-card p-8 shadow-card border border-border">
      <div className={`inline-flex h-10 w-10 rounded-xl items-center justify-center mb-4 ${colors}`}>
        <AlertTriangle className="h-5 w-5" />
      </div>
      <div className="text-5xl font-extrabold text-foreground tracking-tight">{value}</div>
      <div className="text-sm text-muted-foreground mt-2">{label}</div>
    </div>
  );
}