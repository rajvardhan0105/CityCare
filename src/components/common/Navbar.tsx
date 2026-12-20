import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { logoutUser } from "@/services/authService";
import { assetUrl } from "@/utils/helpers";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { firebaseUser, role } = useAuth();
  const navigate = useNavigate();

  const dashboardHref = role === "admin" ? "/admin/dashboard" : "/citizen/dashboard";
  const handleLogout = async () => {
    await logoutUser();
    setMobileOpen(false);
    navigate("/login");
  };
  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${isActive ? "text-primary" : "text-slate-600 hover:text-slate-900"}`;

  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={assetUrl("logo.svg")} alt="CityCare Logo" className="h-9 w-9" />
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">CityCare</span>
            <span className="hidden text-[11px] font-medium text-sky-700 sm:block">Smart Civic Portal</span>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          <NavLink to="/explore" className={navLinkClass}>Live Map</NavLink>
          <NavLink to="/track" className={navLinkClass}>Track ID</NavLink>
          <NavLink to="/about" className={navLinkClass}>About</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {firebaseUser ? (
            <>
              <Button variant="outline" size="sm" onClick={() => navigate(dashboardHref)}>
                <ShieldCheck className="h-4 w-4 text-primary" />Dashboard
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>Sign Out</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/login")}>Sign In</Button>
              <Button size="sm" onClick={() => navigate("/register")}>Report an Issue</Button>
            </>
          )}
        </div>
        <button type="button" className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden" onClick={() => setMobileOpen((prev) => !prev)} aria-label="Toggle navigation menu">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {mobileOpen && (
        <div className="border-t bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>Home</NavLink>
            <NavLink to="/explore" className={navLinkClass} onClick={() => setMobileOpen(false)}>Live Map</NavLink>
            <NavLink to="/track" className={navLinkClass} onClick={() => setMobileOpen(false)}>Track ID</NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={() => setMobileOpen(false)}>About</NavLink>
            <NavLink to="/contact" className={navLinkClass} onClick={() => setMobileOpen(false)}>Contact</NavLink>
            <div className="mt-2 flex flex-col gap-2 border-t pt-3">
              {firebaseUser ? (
                <>
                  <Button size="sm" onClick={() => { setMobileOpen(false); navigate(dashboardHref); }}>Open Dashboard</Button>
                  <Button variant="outline" size="sm" onClick={handleLogout}>Sign Out</Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" onClick={() => { setMobileOpen(false); navigate("/login"); }}>Sign In</Button>
                  <Button size="sm" onClick={() => { setMobileOpen(false); navigate("/register"); }}>Create Citizen Account</Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
