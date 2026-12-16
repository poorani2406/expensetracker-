import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, ChevronDown, User, LogOut } from "lucide-react";

export default function Navbar({ user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/65 backdrop-blur-xl border-b border-white/70 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          onClick={() => navigate("/")}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-slate-900">
            Expense
            <span className="bg-gradient-to-r from-indigo-600 to-teal-500 bg-clip-text text-transparent">
              Tracker
            </span>
          </span>
        </div>

        {/* User Dropdown */}
        {user && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-3 p-1.5 pr-3.5 rounded-full bg-white/60 hover:bg-white/90 border border-white/80 shadow-2xs transition cursor-pointer"
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-teal-500 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                  {initial}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800 leading-none">
                  {user.name || "User"}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">{user.email}</p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2.5 w-56 rounded-2xl bg-white/85 backdrop-blur-2xl shadow-xl border border-white p-1.5 z-50">
                <div className="px-3.5 py-2.5 border-b border-slate-200/60 sm:hidden">
                  <p className="text-sm font-bold text-slate-800">{user.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/profile");
                  }}
                  className="w-full px-3.5 py-2 rounded-xl text-left text-sm font-medium text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700 flex items-center gap-2.5 transition cursor-pointer"
                >
                  <User className="w-4 h-4 text-indigo-500" />
                  My Profile
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full px-3.5 py-2 rounded-xl text-left text-sm font-medium text-rose-600 hover:bg-rose-50/80 flex items-center gap-2.5 transition cursor-pointer mt-0.5"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}