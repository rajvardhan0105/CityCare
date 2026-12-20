import { Bell, CheckCheck, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import { formatRelativeTime } from "@/utils/formatDate";
import { cn } from "@/utils/helpers";

export function NotificationList({ onItemClick, compact = false }: { onItemClick?: () => void; compact?: boolean }) {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { role } = useAuth();
  const navigate = useNavigate();
  const displayed = compact ? notifications.slice(0, 8) : notifications;

  const handleOpen = async (notificationId: string, complaintId: string, isRead: boolean) => {
    if (!isRead) await markAsRead(notificationId);
    onItemClick?.();
    if (complaintId) {
      navigate(role === "admin" ? `/admin/complaints/${complaintId}` : `/citizen/track?id=${encodeURIComponent(complaintId)}`);
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" /><span className="text-sm font-semibold">Notifications</span>
          {unreadCount > 0 && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{unreadCount} new</span>}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => void markAllAsRead()}>
            <CheckCheck className="mr-1 h-3.5 w-3.5" />Mark all read
          </Button>
        )}
      </div>
      {displayed.length === 0 ? (
        <div className="px-4 py-8 text-center text-sm text-muted-foreground">You have no notifications right now.</div>
      ) : (
        <ul className="max-h-80 divide-y overflow-y-auto">
          {displayed.map((n) => (
            <li key={n.notificationId}>
              <button
                type="button"
                onClick={() => void handleOpen(n.notificationId, n.complaintId, n.isRead)}
                className={cn("flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60", !n.isRead && "bg-sky-50/70")}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />}
                    <p className="text-sm font-medium text-slate-900">{n.title}</p>
                  </div>
                  <p className="text-xs text-slate-600">{n.message}</p>
                  <p className="text-[11px] text-muted-foreground">{formatRelativeTime(n.createdAt)}</p>
                </div>
                {n.complaintId && <ExternalLink className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
