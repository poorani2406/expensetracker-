import { useState, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import {
  Plus,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  PiggyBank,
  PieChart as PieChartIcon,
  Clock,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import { API_BASE } from "../App";
import AddTransactionModal from "../components/AddTransactionModal";

const CHART_COLORS = ["#4f46e5", "#0d9488", "#f97316", "#ec4899", "#eab308", "#06b6d4"];

export default function DashboardPage() {
  const { refreshTransactions } = useOutletContext();
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [overview, setOverview] = useState({
    monthlyIncome: 0,
    monthlyExpense: 0,
    savings: 0,
    savingRate: 0,
    recentTransactions: [],
    spendByCategory: {},
    expenseDistribution: [],
  });

  const [newTransaction, setNewTransaction] = useState({
    description: "",
    amount: "",
    type: "expense",
    category: "Food",
    date: new Date().toISOString().split("T")[0],
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };

  const fetchDashboardOverview = useCallback(async () => {
    try {
      const res = await axios.get(`${API_BASE}/dashboard`, {
        headers: getAuthHeaders(),
      });
      if (res.data?.success) {
        setOverview(res.data.data);
      }
    } catch (error) {
      console.error("Dashboard overview fetch failed:", error);
    }
  }, []);

  useEffect(() => {
    fetchDashboardOverview();
  }, [fetchDashboardOverview]);

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!newTransaction.description || !newTransaction.amount) return;

    setSubmitting(true);
    try {
      const endpoint =
        newTransaction.type === "income" ? "/income/add" : "/expense/add";

      await axios.post(
        `${API_BASE}${endpoint}`,
        {
          description: newTransaction.description,
          amount: parseFloat(newTransaction.amount),
          category: newTransaction.category,
          date: new Date(newTransaction.date).toISOString(),
        },
        { headers: getAuthHeaders() }
      );

      await Promise.all([fetchDashboardOverview(), refreshTransactions()]);
      setNewTransaction({
        description: "",
        amount: "",
        type: "expense",
        category: "Food",
        date: new Date().toISOString().split("T")[0],
      });
      setShowModal(false);
    } catch (error) {
      console.error("Failed to add transaction:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Finance Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Your real-time cash flow, savings, and spending breakdown
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-700 hover:to-teal-600 text-white text-sm font-bold rounded-2xl shadow-lg shadow-indigo-500/25 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </button>
      </div>

      {/* Glass Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Net Balance
            </span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            ${overview.savings.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">Current monthly net</p>
        </div>

        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Monthly Income
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            ${overview.monthlyIncome.toLocaleString()}
          </p>
          <p className="text-xs text-emerald-600 font-semibold mt-1">Inflows this month</p>
        </div>

        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Monthly Expense
            </span>
            <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <ArrowDownRight className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            ${overview.monthlyExpense.toLocaleString()}
          </p>
          <p className="text-xs text-orange-600 font-semibold mt-1">Outflows this month</p>
        </div>

        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Saving Rate
            </span>
            <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
              <PiggyBank className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            {overview.savingRate}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {overview.savingRate >= 20 ? "Strong savings pace" : "Below 20% target"}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expense Distribution Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
              <PieChartIcon className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Expense Distribution</h2>
          </div>

          {overview.expenseDistribution.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={overview.expenseDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {overview.expenseDistribution.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => `$${value.toLocaleString()}`}
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.9)",
                      backdropFilter: "blur(12px)",
                      borderRadius: "16px",
                      border: "1px solid #fff",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">
              No expense data recorded for this month yet.
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto max-h-72 pr-1">
            {overview.recentTransactions.length > 0 ? (
              overview.recentTransactions.map((tx) => (
                <div
                  key={tx._id}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white/60 hover:bg-white/90 border border-white/80 transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">
                      {tx.description}
                    </p>
                    <p className="text-xs text-slate-500">
                      {tx.category} • {new Date(tx.date).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-extrabold shrink-0 ml-3 ${
                      tx.type === "income" ? "text-emerald-600" : "text-orange-600"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}${tx.amount.toLocaleString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400 text-center py-12">
                No recent transactions.
              </p>
            )}
          </div>
        </div>
      </div>

      <AddTransactionModal
        showModal={showModal}
        setShowModal={setShowModal}
        newTransaction={newTransaction}
        setNewTransaction={setNewTransaction}
        onSubmit={handleAddTransaction}
        loading={submitting}
      />
    </div>
  );
}