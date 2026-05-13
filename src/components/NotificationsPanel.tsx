import { useNotifications, Notification } from "@/store/notifications";
import { Bell, Check, Info, AlertTriangle, XCircle, CheckCircle2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { safeDate } from "@/lib/dateUtils";

const iconMap = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
};
const colorMap = {
  info: "text-primary bg-primary/10",
  success: "text-success bg-success/10",
  warning: "text-warning bg-warning/10",
  error: "text-destructive bg-destructive/10",
};

export function NotificationsPanel({ variant = "dark" }: { variant?: "dark" | "light" }) {
  const { notifications, markRead, markAllRead, unreadCount } = useNotifications();
  const unread = unreadCount();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className={`h-10 w-10 rounded-full flex items-center justify-center relative transition-smooth ${variant === "light" ? "bg-white/10 hover:bg-white/20" : "hover:bg-muted"}`}>
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-destructive text-[10px] text-white font-bold flex items-center justify-center">{unread}</span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <SheetTitle>Notifications</SheetTitle>
            {unread > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllRead} className="text-xs">
                <Check className="mr-1 h-3 w-3" /> Tout marquer lu
              </Button>
            )}
          </div>
        </SheetHeader>
        <div className="mt-4 space-y-2 max-h-[calc(100vh-120px)] overflow-y-auto">
          {notifications.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">Aucune notification</p>}
          {notifications.map((n) => <NotifItem key={n.id} n={n} onRead={() => markRead(n.id)} />)}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function NotifItem({ n, onRead }: { n: Notification; onRead: () => void }) {
  const Icon = iconMap[n.type];
  return (
    <button onClick={onRead} className={`w-full text-left rounded-xl p-3 flex gap-3 transition-smooth ${n.read ? "opacity-60" : "bg-muted/50"}`}>
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0 ${colorMap[n.type]}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm truncate">{n.title}</span>
          {!n.read && <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
        <p className="text-[10px] text-muted-foreground mt-1">
          {formatDistanceToNow(safeDate(n.createdAt), { addSuffix: true, locale: fr })}
        </p>
      </div>
    </button>
  );
}