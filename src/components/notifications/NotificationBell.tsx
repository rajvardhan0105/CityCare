import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";
import { NotificationList } from "@/components/notifications/NotificationList";
import { useNotifications } from "@/hooks/useNotifications";

export function NotificationBell() {
  const { unreadCount } = useNotifications();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button type="button" onClick={() => setOpen((prev) => !prev)} aria-label="Toggle notifications" className="relative flex h-10 w-10 items-center justify-center rounded-full border bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border bg-white shadow-xl sm:w-96">
          <NotificationList compact onItemClick={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}
