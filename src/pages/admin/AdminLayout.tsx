import { Outlet, NavLink, useNavigate, Navigate } from "react-router-dom";
import { LayoutDashboard, ScanLine, FileText, BarChart3, LogOut, Menu, Users, Shield, Blocks } from "lucide-react";
import { useAuth } from "@/store/auth";
import { Logo } from "@/components/Logo";
import { useState, useEffect } from "react";
import { NotificationsPanel } from "@/components/NotificationsPanel";
import { useRecords } from "@/store/records";
import { useNotifications } from "@/store/notifications";
import { useAgents } from "@/store/agents";
import { useLogs } from "@/store/logs";

export default function AdminLayout() {
  const { role, name, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const unsub = useRecords.getState().loadFromFirestore();
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = useNotifications.getState().loadFromFirestore();
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = useAgents.getState().loadFromFirestore();
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = useLogs.getState().loadFromFirestore();
    return unsub;
  }, []);

  if (role !== "admin") return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className={`${open ? "w-64" : "w-20"} bg-gradient-hero text-white flex flex-col transition-all duration-300 sticky top-0 h-screen`}>
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          {open ? <Logo variant="light" /> : <Logo variant="light" withText={false} />}
        </div>
        <nav className="flex-1 p-3 space-y-1">
          <Item to="/admin" icon={LayoutDashboard} label="Tableau de bord" open={open} end />
          <Item to="/admin/verify" icon={ScanLine} label="Vérification d'acte" open={open} />
          <Item to="/admin/blockchain" icon={Blocks} label="Blockchain" open={open} />
          <Item to="/admin/records" icon={FileText} label="Actes enregistrés" open={open} />
          <Item to="/admin/stats" icon={BarChart3} label="Statistiques" open={open} />
          <Item to="/admin/agents" icon={Users} label="Gestion agents" open={open} />
          <Item to="/admin/logs" icon={Shield} label="Historique" open={open} />
        </nav>
        <div className="p-3 border-t border-white/10">
          <button onClick={() => { logout().then(() => nav("/")); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/80 hover:bg-white/10 hover:text-white transition-smooth">
            <LogOut className="h-4 w-4" /> {open && <span className="text-sm font-medium">Se déconnecter</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-card border-b border-border px-6 flex items-center justify-between sticky top-0 z-10">
          <button onClick={() => setOpen(!open)} className="h-10 w-10 rounded-lg hover:bg-muted flex items-center justify-center transition-smooth"><Menu className="h-5 w-5" /></button>
          <div className="flex items-center gap-4">
            <NotificationsPanel />
            <div className="flex items-center gap-3 pl-4 border-l border-border">
              <div className="text-right">
                <div className="text-sm font-semibold">{name ?? "Admin GN-01"}</div>
                <div className="text-[11px] text-muted-foreground">Administrateur</div>
              </div>
              <div className="h-10 w-10 rounded-full bg-gradient-primary text-white flex items-center justify-center font-bold">A</div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8 animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function Item({ to, icon: Icon, label, open, end }: any) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-smooth ${isActive ? "bg-white/15 text-white shadow-glow" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
      <Icon className="h-4 w-4 flex-shrink-0" />
      {open && <span>{label}</span>}
    </NavLink>
  );
}