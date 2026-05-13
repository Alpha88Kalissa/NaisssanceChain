import { Outlet, NavLink, Navigate, useNavigate } from "react-router-dom";
import { Bell, FileText, History, Home, LogOut, QrCode, ShieldCheck, Users } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "@/store/auth";
import { useFamilies } from "@/store/families";

export default function FamilyLayout() {
  const { role, uid, name, phone, logout } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (!uid) return;
    const unsub = useFamilies.getState().loadFamily(uid, phone);
    return unsub;
  }, [uid, phone]);

  if (role !== "family") return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-muted/30 flex justify-center">
      <div className="w-full max-w-md bg-background min-h-screen relative shadow-elevated md:my-6 md:rounded-[2.5rem] md:overflow-hidden md:min-h-[calc(100vh-3rem)] flex flex-col">
        <header className="bg-gradient-hero text-primary-foreground px-5 pt-6 pb-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-primary-foreground/75">Espace Famille</div>
              <div className="mt-1 inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full bg-success/20 text-primary-foreground">
                <ShieldCheck className="h-3 w-3" /> Identité sécurisée
              </div>
            </div>
            <button onClick={() => logout().then(() => nav("/"))} className="h-10 w-10 rounded-xl bg-primary-foreground/10 flex items-center justify-center hover:bg-primary-foreground/20 transition-smooth">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-28">
          <Outlet />
        </main>

        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-card/95 backdrop-blur-xl border-t border-border px-2 pt-2 pb-3 grid grid-cols-6 z-50 md:rounded-b-[2.5rem]">
          <Tab to="/family" icon={Home} label="Accueil" end />
          <Tab to="/family/children" icon={Users} label="Enfants" />
          <Tab to="/family/scan" icon={QrCode} label="Scan" />
          <Tab to="/family/notifications" icon={Bell} label="Alertes" />
          <Tab to="/family/history" icon={History} label="Historique" />
          <Tab to="/family/children" icon={FileText} label="Actes" />
        </nav>
      </div>
    </div>
  );
}

function Tab({ to, icon: Icon, label, end }: any) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => `flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-lg transition-smooth ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
      <Icon className="h-5 w-5" />
      <span className="text-[9px] font-medium">{label}</span>
    </NavLink>
  );
}