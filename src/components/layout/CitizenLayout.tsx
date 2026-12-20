import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { FilePlus2, History, LayoutDashboard, ListChecks, SearchCheck, UserCircle } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Sidebar, type SidebarNavItem } from "@/components/layout/Sidebar";
import { logoutUser } from "@/services/authService";

const citizenNavItems: SidebarNavItem[] = [
  { label: "Dashboard", to: "/citizen/dashboard", icon: LayoutDashboard, end: true },
  { label: "Report Issue", to: "/citizen/add-complaint", icon: FilePlus2 },
  { label: "My Complaints", to: "/citizen/complaints", icon: ListChecks },
  { label: "Track Complaint", to: "/citizen/track", icon: SearchCheck },
  { label: "Status History", to: "/citizen/history", icon: History },
  { label: "My Profile", to: "/citizen/profile", icon: UserCircle },
];

export function CitizenLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar items={citizenNavItems} portalLabel="Citizen Portal" mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} onLogout={() => void handleLogout()} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader title="Citizen Workspace" onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8"><div className="mx-auto max-w-7xl"><Outlet /></div></main>
      </div>
    </div>
  );
}
