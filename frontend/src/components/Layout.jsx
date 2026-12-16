import { useState, useEffect, useCallback } from "react";
import { Outlet } from "react-router-dom";
import axios from "axios";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { API_BASE } from "../App";

export default function Layout({ user, onLogout }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [timeFrame, setTimeFrame] = useState("monthly");
  const [loading, setLoading] = useState(false);

  const getToken = () =>
    localStorage.getItem("token") || sessionStorage.getItem("token");

  const fetchTransactions = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [incomeRes, expenseRes] = await Promise.all([
        axios.get(`${API_BASE}/income/get`, { headers }),
        axios.get(`${API_BASE}/expense/get`, { headers }),
      ]);

      const incomes = (incomeRes.data?.income || []).map((item) => ({
        ...item,
        type: "income",
      }));
      const expenses = (expenseRes.data?.expense || []).map((item) => ({
        ...item,
        type: "expense",
      }));

      const combined = [...incomes, ...expenses].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );
      setTransactions(combined);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Ambient Decorative Gradient Orbs */}
      <div className="pointer-events-none fixed -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-400/20 blur-3xl" />
      <div className="pointer-events-none fixed top-1/3 -right-32 w-96 h-96 rounded-full bg-teal-400/20 blur-3xl" />

      <Navbar user={user} onLogout={onLogout} />
      <div className="flex flex-1 max-w-7xl w-full mx-auto">
        <Sidebar
          user={user}
          isCollapsed={sidebarCollapsed}
          setIsCollapsed={setSidebarCollapsed}
          onLogout={onLogout}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 w-full min-w-0">
          <Outlet
            context={{
              transactions,
              timeFrame,
              setTimeFrame,
              loading,
              refreshTransactions: fetchTransactions,
            }}
          />
        </main>
      </div>
    </div>
  );
}