import { Outlet, NavLink, useNavigate, Navigate } from "react-router-dom";
import { Home, FileText, Plus, RefreshCw, User, Wifi, WifiOff } from "lucide-react";
import { useAuth } from "@/store/auth";
import { useRecords } from "@/store/records";
import { useEffect } from "react";
import { NotificationsPanel } from "@/components/NotificationsPanel";
import { useNotifications } from "@/store/notifications";

export default function AgentLayout() {
  const { role, name, uid, logout } = useAuth();
  const { online, setOnline, syncAll } = useRecords();
  const nav = useNavigate();

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => { setOnline(true); syncAll(); };
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, [setOnline, syncAll]);

  useEffect(() => {
    if (!uid) return;
    const unsub = useRecords.getState().loadFromFirestore(uid);
    return unsub;
  }, [uid]);

  useEffect(() => {
    const unsub = useNotifications.getState().loadFromFirestore();
    return unsub;
  }, []);

  if (role !== "agent") return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-muted/30 flex justify-center">
      {/* Phone frame */}
      <div className="w-full max-w-md bg-background min-h-screen relative shadow-elevated md:my-6 md:rounded-[2.5rem] md:overflow-hidden md:min-h-[calc(100vh-3rem)] flex flex-col">
        {/* Top bar */}
        <div className="bg-gradient-hero text-white px-5 pt-6 pb-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-white/70">Bonjour 👋</div>
              <div className="font-bold text-lg">{name ?? "Agent GN-08"}</div>
              <div className={`mt-1 inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full ${online ? "bg-success/20 text-white" : "bg-warning/30 text-white"}`}>
                {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                {online ? "En ligne" : "Hors ligne"}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <NotificationsPanel variant="light" />
              <button onClick={() => { logout().then(() => nav("/")); }} className="text-xs text-white/80 hover:text-white">Quitter</button>
            </div>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto pb-28">
          <Outlet />
        </main>

        {/* Bottom nav */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-card/95 backdrop-blur-xl border-t border-border px-2 pt-2 pb-3 flex items-center justify-around z-50 md:rounded-b-[2.5rem]">
          <Tab to="/agent" icon={Home} label="Accueil" end />
          <Tab to="/agent/list" icon={FileText} label="Liste" />
          <NavLink to="/agent/new" className="-mt-8 h-16 w-16 rounded-full bg-gradient-primary text-white flex items-center justify-center shadow-elevated hover:scale-105 transition-smooth">
            <Plus className="h-7 w-7" />
          </NavLink>
          <Tab to="/agent/sync" icon={RefreshCw} label="Sync" />
          <Tab to="/agent/profile" icon={User} label="Profil" />
        </nav>
      </div>
    </div>
  );
}

function Tab({ to, icon: Icon, label, end }: any) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-smooth ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
      <Icon className="h-5 w-5" />
      <span className="text-[10px] font-medium">{label}</span>
    </NavLink>
  );
}