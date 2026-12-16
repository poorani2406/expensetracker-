import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const MENU_ITEMS = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Income", path: "/income", icon: TrendingUp },
  { label: "Expense", path: "/expense", icon: TrendingDown },
  { label: "Profile", path: "/profile", icon: User },
];

export default function Sidebar({ user, isCollapsed, setIsCollapsed, onLogout }) {
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <>
      {/* Desktop Floating Glass Sidebar */}
      <aside
        className={`hidden md:flex flex-col m-4 mr-0 rounded-3xl glass-panel transition-all duration-300 shrink-0 h-[calc(100vh-6rem)] sticky top-20 ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        {/* User Profile Header & Toggle */}
        <div className="flex items-center justify-between p-4 border-b border-white/60">
          {!isCollapsed && (
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white font-bold flex items-center justify-center shrink-0 shadow-sm">
                {initial}
              </div>
              <div className="truncate">
                <p className="text-sm font-bold text-slate-900 truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="p-2 rounded-xl bg-white/60 hover:bg-white text-slate-600 mx-auto shadow-2xs transition cursor-pointer"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1.5">
          {MENU_ITEMS.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-600 to-teal-500 text-white shadow-md shadow-indigo-500/20"
                    : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
                } ${isCollapsed ? "justify-center" : ""}`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-white/60">
          <button
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-rose-600 hover:bg-rose-500/10 transition cursor-pointer ${
              isCollapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Floating Bottom Bar */}
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-30 rounded-2xl bg-white/80 backdrop-blur-xl border border-white shadow-lg flex justify-around py-2">
        {MENU_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1 rounded-xl text-[11px] font-semibold transition ${
                isActive ? "text-indigo-600 bg-indigo-50/80" : "text-slate-500"
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}