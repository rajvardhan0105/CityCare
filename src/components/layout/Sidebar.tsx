import { NavLink, Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { LogOut, X } from "lucide-react";
import { assetUrl, cn } from "@/utils/helpers";

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export function Sidebar({
  items,
  portalLabel,
  mobileOpen,
  onCloseMobile,
  onLogout,
}: {
  items: SidebarNavItem[];
  portalLabel: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}) {
  const renderNav = () => (
    <div className="flex h-full flex-col justify-between bg-slate-900 text-slate-200">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link to="/" className="flex items-center gap-2.5" onClick={onCloseMobile}>
            <img src={assetUrl("logo.svg")} alt="CityCare" className="h-8 w-8" />
            <div><p className="text-base font-bold text-white">CityCare</p><p className="text-[11px] font-medium text-sky-400">{portalLabel}</p></div>
          </Link>
          <button type="button" className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden" onClick={onCloseMobile} aria-label="Close sidebar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="space-y-1 p-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onCloseMobile}
                className={({ isActive }) => cn("flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors", isActive ? "bg-primary text-white shadow-sm" : "text-slate-300 hover:bg-slate-800 hover:text-white")}
              >
                <Icon className="h-4 w-4 shrink-0" /><span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
      <div className="border-t border-slate-800 p-3">
        <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-rose-950/70 hover:text-rose-200">
          <LogOut className="h-4 w-4" /><span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block print:hidden">{renderNav()}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden print:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={onCloseMobile} />
          <aside className="relative z-10 w-64">{renderNav()}</aside>
        </div>
      )}
    </>
  );
}
