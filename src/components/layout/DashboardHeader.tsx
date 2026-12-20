import { Menu } from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { isLocalDemoMode } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";

export function DashboardHeader({ title, onOpenMobileMenu }: { title: string; onOpenMobileMenu: () => void }) {
  const { profile, firebaseUser, role } = useAuth();
  const displayName = profile?.name || firebaseUser?.displayName || "CityCare User";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4 sm:px-6 print:hidden">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onOpenMobileMenu} className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="hidden border-sky-200 bg-sky-50 text-[11px] font-medium text-sky-800 md:inline-flex">
          {isLocalDemoMode() ? "Instant Demo Mode" : "Firebase Cloud"}
        </Badge>
        <NotificationBell />
        <div className="flex items-center gap-2.5 border-l pl-3">
          <Avatar src={profile?.profileImage} name={displayName} className="h-9 w-9" />
          <div className="hidden text-left sm:block">
            <p className="text-sm font-medium leading-tight text-slate-900">{displayName}</p>
            <Badge variant="outline" className="mt-0.5 px-1.5 py-0 text-[10px] capitalize">{role ?? "citizen"}</Badge>
          </div>
        </div>
      </div>
    </header>
  );
}
