import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Truck, Users, User, Map, Radio,
  LogOut, Bus, ChevronLeft, Menu, X, Zap,
} from "lucide-react";
import { useState } from "react";
import { logout } from "../lib/auth";

const NAV = [
  { to: "/",         label: "Dashboard",  icon: LayoutDashboard, desc: "Overview" },
  { to: "/vehicles", label: "Vehicles",   icon: Truck,           desc: "Fleet" },
  { to: "/drivers",  label: "Drivers",    icon: User,            desc: "Chauffeurs" },
  { to: "/mates",    label: "Mates",      icon: Users,           desc: "Conducteurs" },
  { to: "/queues",   label: "Queues",     icon: Bus,             desc: "Files d'attente" },
  { to: "/zones",    label: "Zones",      icon: Map,             desc: "Couverture" },
  { to: "/live",     label: "Live",       icon: Radio,           desc: "En direct" },
];

export default function Layout() {
  const nav = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); nav("/login"); };

  const SidebarContent = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex flex-col h-full bg-surface border-r border-border transition-all duration-200 ${mobile ? "w-64" : collapsed ? "w-[64px]" : "w-52"}`}>
      {/* Brand */}
      <div className={`flex items-center gap-3 px-4 h-14 border-b border-border flex-shrink-0 ${collapsed && !mobile ? "justify-center" : ""}`}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-ember to-ember-light flex items-center justify-center flex-shrink-0 shadow-card-ember">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {(!collapsed || mobile) && (
          <div>
            <p className="text-xs font-bold text-ink leading-none">TrotroLive</p>
            <p className="text-[10px] text-muted">Station Master</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, label, icon: Icon, desc }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={() => mobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-all duration-150 cursor-pointer
              ${isActive ? "bg-ember-100/80 text-ember font-medium" : "text-muted hover:text-ink hover:bg-subtle/80"}
              ${collapsed && !mobile ? "justify-center" : ""}`
            }
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {(!collapsed || mobile) && (
              <div className="min-w-0">
                <p className="text-[13px] font-medium leading-none">{label}</p>
                <p className="text-[9px] opacity-50 mt-0.5">{desc}</p>
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-2 py-3 border-t border-border">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted hover:text-danger hover:bg-danger-bg transition-all ${collapsed && !mobile ? "justify-center" : ""}`}
        >
          <LogOut className="w-4 h-4" />
          {(!collapsed || mobile) && <span>Déconnexion</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-base">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0 relative">
        <SidebarContent />
        <button
          onClick={() => setCollapsed(c => !c)}
          className="absolute -right-3 top-[22px] w-6 h-6 rounded-full bg-surface border border-border text-muted flex items-center justify-center shadow-panel z-10"
        >
          <ChevronLeft className={`w-3 h-3 transition-transform duration-200 ${collapsed ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden" onClick={() => setMobileOpen(false)} />
          <div className="fixed left-0 top-0 h-full z-50 md:hidden shadow-panel">
            <SidebarContent mobile />
          </div>
        </>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-4 h-14 border-b border-border bg-surface flex-shrink-0">
          <button onClick={() => setMobileOpen(o => !o)} className="md:hidden text-muted">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-success-bg text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-dot" />
              <span className="font-medium text-success hidden sm:inline">En ligne</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-ember to-ember-light flex items-center justify-center">
              <span className="text-2xs font-bold text-white">SM</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
