import { useState, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import {
  Plus,
  Download,
  TrendingDown,
  DollarSign,
  Hash,
  BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { API_BASE } from "../App";
import AddTransactionModal from "../components/AddTransactionModal";
import TransactionItem from "../components/TransactionItem";

const TIME_FRAMES = ["daily", "weekly", "monthly", "yearly"];
const EXPENSE_CATEGORIES = [
  "All",
  "Food",
  "Housing",
  "Transport",
  "Shopping",
  "Entertainment",
  "Utilities",
  "Healthcare",
];

export default function Expense() {
  const { transactions, timeFrame, setTimeFrame, refreshTransactions } = useOutletContext();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [newExpense, setNewExpense] = useState({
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

  const filteredExpenses = useMemo(() => {
    const now = new Date();
    const start = new Date();

    if (timeFrame === "daily") start.setHours(0, 0, 0, 0);
    else if (timeFrame === "weekly") {
      start.setDate(now.getDate() - 7);
      start.setHours(0, 0, 0, 0);
    } else if (timeFrame === "monthly") {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
    } else if (timeFrame === "yearly") {
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
    }

    return transactions.filter((tx) => {
      if (tx.type !== "expense") return false;
      const txDate = new Date(tx.date);
      const inRange = txDate >= start && txDate <= now;
      const matchesCat =
        selectedCategory === "All" || tx.category === selectedCategory;
      return inRange && matchesCat;
    });
  }, [transactions, timeFrame, selectedCategory]);

  const totalExpense = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + Number(item.amount), 0),
    [filteredExpenses]
  );

  const averageExpense =
    filteredExpenses.length > 0 ? totalExpense / filteredExpenses.length : 0;

  const chartData = useMemo(() => {
    const grouped = {};
    [...filteredExpenses].reverse().forEach((item) => {
      const label = new Date(item.date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      });
      grouped[label] = (grouped[label] || 0) + Number(item.amount);
    });
    return Object.entries(grouped).map(([date, amount]) => ({ date, amount }));
  }, [filteredExpenses]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!newExpense.description || !newExpense.amount) return;

    setSubmitting(true);
    try {
      await axios.post(
        `${API_BASE}/expense/add`,
        {
          description: newExpense.description,
          amount: parseFloat(newExpense.amount),
          category: newExpense.category,
          date: new Date(newExpense.date).toISOString(),
        },
        { headers: getAuthHeaders() }
      );
      await refreshTransactions();
      setNewExpense({
        description: "",
        amount: "",
        type: "expense",
        category: "Food",
        date: new Date().toISOString().split("T")[0],
      });
      setShowModal(false);
    } catch (error) {
      console.error("Error adding expense:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateExpense = async (id, updatedFields) => {
    await axios.put(`${API_BASE}/expense/update/${id}`, updatedFields, {
      headers: getAuthHeaders(),
    });
    await refreshTransactions();
  };

  const handleDeleteExpense = async (id) => {
    try {
      await axios.delete(`${API_BASE}/expense/delete/${id}`, {
        headers: getAuthHeaders(),
      });
      await refreshTransactions();
    } catch (error) {
      console.error("Error deleting expense:", error);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const res = await axios.get(`${API_BASE}/expense/downloadexcel`, {
        headers: getAuthHeaders(),
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "expense_details.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Excel export failed:", error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Expense Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor spending habits, filter categories, and export data
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Glass Timeframe Selector */}
          <div className="inline-flex p-1 rounded-2xl bg-white/65 backdrop-blur-md border border-white/80 shadow-2xs">
            {TIME_FRAMES.map((frame) => (
              <button
                key={frame}
                onClick={() => setTimeFrame(frame)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-xl capitalize transition cursor-pointer ${
                  timeFrame === frame
                    ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {frame}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportExcel}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/75 hover:bg-white text-slate-800 border border-white shadow-2xs text-sm font-bold transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-orange-600" />
            {exporting ? "Exporting..." : "Export Excel"}
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-sm font-bold rounded-2xl shadow-lg shadow-orange-500/25 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Glass Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Expense
            </span>
            <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            ${totalExpense.toLocaleString()}
          </p>
          <p className="text-xs text-orange-600 font-semibold capitalize mt-1">
            {timeFrame} outflows
          </p>
        </div>

        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Average Expense
            </span>
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            ${averageExpense.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-slate-500 mt-1">Per transaction</p>
        </div>

        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Transactions
            </span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
              <Hash className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            {filteredExpenses.length}
          </p>
          <p className="text-xs text-slate-500 capitalize mt-1">{timeFrame} entries</p>
        </div>
      </div>

      {/* Glass Bar Chart */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Spending Trend</h2>
        </div>

        {chartData.length > 0 ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <defs>
                  <linearGradient id="expenseBarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#e11d48" stopOpacity={0.85} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(148, 163, 184, 0.25)"
                />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, "Expense"]}
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    backdropFilter: "blur(12px)",
                    borderRadius: "16px",
                    border: "1px solid #fff",
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill="url(#expenseBarGradient)"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            No expense records found for the selected filter.
          </div>
        )}
      </div>

      {/* Transaction List & Category Filter */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">Expense Transactions</h2>
          <div className="flex flex-wrap gap-1.5">
            {EXPENSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1 text-xs font-bold rounded-full transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-xs"
                    : "bg-white/60 text-slate-600 hover:bg-white border border-white/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredExpenses.length > 0 ? (
            filteredExpenses.map((tx) => (
              <TransactionItem
                key={tx._id}
                transaction={tx}
                type="expense"
                onUpdate={handleUpdateExpense}
                onDelete={handleDeleteExpense}
              />
            ))
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">
              No expense transactions match your filters.
            </p>
          )}
        </div>
      </div>

      <AddTransactionModal
        showModal={showModal}
        setShowModal={setShowModal}
        newTransaction={newExpense}
        setNewTransaction={setNewExpense}
        onSubmit={handleAddExpense}
        loading={submitting}
      />
    </div>
  );
}