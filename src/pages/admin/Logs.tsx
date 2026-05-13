import { useEffect } from "react";
import { useLogs } from "@/store/logs";
import { format } from "date-fns/format";
import { safeDate } from "@/lib/dateUtils";
import { Shield, FileText, CheckCircle2, XCircle, RefreshCw, LogIn, Trash2, Pencil, Info } from "lucide-react";

const typeIcons: Record<string, any> = {
  create: FileText,
  validate: CheckCircle2,
  reject: XCircle,
  sync: RefreshCw,
  login: LogIn,
  delete: Trash2,
  edit: Pencil,
  info: Info,
};

const typeColors: Record<string, string> = {
  create: "bg-blue-500/10 text-blue-500",
  validate: "bg-emerald-500/10 text-emerald-500",
  reject: "bg-red-500/10 text-red-500",
  sync: "bg-teal-500/10 text-teal-500",
  login: "bg-violet-500/10 text-violet-500",
  delete: "bg-rose-500/10 text-rose-500",
  edit: "bg-amber-500/10 text-amber-500",
  info: "bg-gray-500/10 text-gray-500",
};

export default function Logs() {
  const { logs, loadFromFirestore } = useLogs();

  useEffect(() => {
    const unsub = loadFromFirestore();
    return unsub;
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" /> Historique des actions
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{logs.length} action{logs.length > 1 ? "s" : ""} enregistrée{logs.length > 1 ? "s" : ""}</p>
      </div>

      <div className="rounded-2xl bg-card border border-border shadow-card overflow-hidden">
        <div className="divide-y divide-border">
          {logs.length === 0 && (
            <div className="px-6 py-12 text-center text-muted-foreground">Aucune action enregistrée</div>
          )}
          {logs.map((log) => {
            const Icon = typeIcons[log.type] || Info;
            const colorClass = typeColors[log.type] || typeColors.info;
            return (
              <div key={log.id} className="flex items-start gap-4 px-6 py-4 hover:bg-muted/30 transition-smooth">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm">{log.action}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{log.detail}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Par <span className="font-medium text-foreground">{log.userName}</span> • {format(safeDate(log.createdAt), "dd/MM/yyyy HH:mm")}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}