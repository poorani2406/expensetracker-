import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "./components/Layout";
import Login from "./components/Login";
import Signup from "./components/Signup";
import DashboardPage from "./pages/DashboardPage";
import Income from "./pages/Income";
import Expense from "./pages/Expense";
import Profile from "./pages/Profile";

export const API_BASE = import.meta.env.VITE_API_URL || "/api";

const ProtectedRoute = ({ user, children }) => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const clearAuth = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    setUser(null);
  };

  const persistAuth = (userData, token, remember = false) => {
    const storage = remember ? localStorage : sessionStorage;
    if (token) storage.setItem("token", token);
    if (userData) storage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const updateUserData = (updatedUser) => {
    setUser(updatedUser);
    if (localStorage.getItem("token")) {
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } else if (sessionStorage.getItem("token")) {
      sessionStorage.setItem("user", JSON.stringify(updatedUser));
    }
  };

  const handleLogin = (userData, token, remember = false) => {
    persistAuth(userData, token, remember);
    navigate("/");
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
  };

  useEffect(() => {
    const bootstrapAuth = async () => {
      const localToken = localStorage.getItem("token");
      const sessionToken = sessionStorage.getItem("token");
      const token = localToken || sessionToken;
      const storedUser =
        localStorage.getItem("user") || sessionStorage.getItem("user");

      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          clearAuth();
        }
      }

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(`${API_BASE}/user/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.user) {
          persistAuth(res.data.user, token, Boolean(localToken));
        }
      } catch {
        clearAuth();
      } finally {
        setLoading(false);
      }
    };

    bootstrapAuth();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={handleLogin} />} />
      <Route path="/signup" element={<Signup onSignup={handleLogin} />} />

      <Route
        element={
          <ProtectedRoute user={user}>
            <Layout user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/income" element={<Income />} />
        <Route path="/expense" element={<Expense />} />
        <Route
          path="/profile"
          element={
            <Profile
              user={user}
              onUpdateProfile={updateUserData}
              onLogout={handleLogout}
            />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
    </Routes>
  );
}