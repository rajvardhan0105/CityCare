import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { BarChart3, Building2, ClipboardList, LayoutDashboard, MapPin, Settings, UserCog, Users } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { Sidebar, type SidebarNavItem } from "@/components/layout/Sidebar";
import { logoutUser } from "@/services/authService";

const adminNavItems: SidebarNavItem[] = [
  { label: "Dashboard", to: "/admin/dashboard", icon: LayoutDashboard, end: true },
  { label: "All Complaints", to: "/admin/complaints", icon: ClipboardList },
  { label: "Assign Issues", to: "/admin/assign", icon: UserCog },
  { label: "Live Issue Map", to: "/admin/map", icon: MapPin },
  { label: "Departments", to: "/admin/departments", icon: Building2 },
  { label: "Manage Users", to: "/admin/users", icon: Users },
  { label: "Analytics", to: "/admin/analytics", icon: BarChart3 },
  { label: "Settings", to: "/admin/settings", icon: Settings },
];

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar items={adminNavItems} portalLabel="Municipal Admin" mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} onLogout={() => void handleLogout()} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader title="Administration Console" onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8"><div className="mx-auto max-w-7xl"><Outlet /></div></main>
      </div>
    </div>
  );
}
