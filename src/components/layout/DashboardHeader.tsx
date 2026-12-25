import { ArrowLeftRight, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isLocalDemoMode } from "@/config/app.config";
import { useAuth } from "@/hooks/useAuth";
import { demoQuickLogin } from "@/services/authService";

export function DashboardHeader({ title, onOpenMobileMenu }: { title: string; onOpenMobileMenu: () => void }) {
  const { profile, firebaseUser, role } = useAuth();
  const navigate = useNavigate();
  const displayName = profile?.name || firebaseUser?.displayName || "CityCare User";
  const localMode = isLocalDemoMode();

  const handleSwitchDemoRole = async () => {
    const targetRole = role === "admin" ? "citizen" : "admin";
    const { profile: nextProfile } = await demoQuickLogin(targetRole);
    toast.success(`Switched to ${targetRole === "admin" ? "Admin" : "Citizen"} Demo (${nextProfile.name}).`);
    navigate(targetRole === "admin" ? "/admin/dashboard" : "/citizen/dashboard");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4 sm:px-6 print:hidden">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onOpenMobileMenu} className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        {localMode && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleSwitchDemoRole()}
            className="hidden sm:inline-flex"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-primary" />
            Switch to {role === "admin" ? "Citizen" : "Admin"}
          </Button>
        )}
        <Badge variant="outline" className="hidden border-sky-200 bg-sky-50 text-[11px] font-medium text-sky-800 md:inline-flex">
          {localMode ? "Instant Demo Mode" : "Firebase Cloud"}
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
