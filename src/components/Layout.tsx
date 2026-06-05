import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BusFront, Layers3, LogOut, Map, Radio, Route, Users, User, Zap } from "lucide-react";
import { logout } from "../lib/auth";

const NAV = [
  { to: "/", label: "Control map", icon: Map },
  { to: "/vehicles", label: "Trotros", icon: BusFront },
  { to: "/drivers", label: "Drivers", icon: User },
  { to: "/mates", label: "Mates", icon: Users },
  { to: "/queues", label: "Queues", icon: Route },
  { to: "/zones", label: "Stations", icon: Layers3 },
  { to: "/live", label: "Live", icon: Radio },
];

export default function Layout() {
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/login"); };
  return (
    <div className="flex h-screen overflow-hidden bg-[#f7f7f8] text-[#121212]">
      <aside className="hidden w-[248px] shrink-0 border-r border-black/10 bg-white p-4 md:flex md:flex-col">
        <div className="rounded-[1.5rem] border border-pink-100 bg-pink-50 p-4">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ff4fa3] text-white"><Zap className="h-5 w-5" /></span><div><p className="font-black">TrotroLive</p><p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#ff4fa3]">Station Master</p></div></div>
        </div>
        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-black transition ${isActive ? "bg-[#ff4fa3] text-white shadow-lg shadow-pink-500/20" : "text-black/55 hover:bg-pink-50 hover:text-[#ff4fa3]"}`}>
              <Icon className="h-5 w-5" />{label}
            </NavLink>
          ))}
        </nav>
        <button onClick={handleLogout} className="flex items-center justify-center gap-2 rounded-2xl border border-black/10 bg-[#f5f5f7] px-4 py-3 text-sm font-black text-black/55 hover:text-[#ff4fa3]"><LogOut className="h-4 w-4" /> Sign out</button>
      </aside>
      <main className="flex-1 overflow-y-auto"><Outlet /></main>
    </div>
  );
}
