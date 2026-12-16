import { useState, useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import {
  Plus,
  Download,
  TrendingUp,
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
const INCOME_CATEGORIES = ["All", "Salary", "Freelance", "Investments", "Business", "Other"];

export default function Income() {
  const { transactions, timeFrame, setTimeFrame, refreshTransactions } = useOutletContext();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [newIncome, setNewIncome] = useState({
    description: "",
    amount: "",
    type: "income",
    category: "Salary",
    date: new Date().toISOString().split("T")[0],
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  };

  const filteredIncomes = useMemo(() => {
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
      if (tx.type !== "income") return false;
      const txDate = new Date(tx.date);
      const inRange = txDate >= start && txDate <= now;
      const matchesCat =
        selectedCategory === "All" || tx.category === selectedCategory;
      return inRange && matchesCat;
    });
  }, [transactions, timeFrame, selectedCategory]);

  const totalIncome = useMemo(
    () => filteredIncomes.reduce((sum, item) => sum + Number(item.amount), 0),
    [filteredIncomes]
  );

  const averageIncome =
    filteredIncomes.length > 0 ? totalIncome / filteredIncomes.length : 0;

  const chartData = useMemo(() => {
    const grouped = {};
    [...filteredIncomes].reverse().forEach((item) => {
      const label = new Date(item.date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      });
      grouped[label] = (grouped[label] || 0) + Number(item.amount);
    });
    return Object.entries(grouped).map(([date, amount]) => ({ date, amount }));
  }, [filteredIncomes]);

  const handleAddIncome = async (e) => {
    e.preventDefault();
    if (!newIncome.description || !newIncome.amount) return;

    setSubmitting(true);
    try {
      await axios.post(
        `${API_BASE}/income/add`,
        {
          description: newIncome.description,
          amount: parseFloat(newIncome.amount),
          category: newIncome.category,
          date: new Date(newIncome.date).toISOString(),
        },
        { headers: getAuthHeaders() }
      );
      await refreshTransactions();
      setNewIncome({
        description: "",
        amount: "",
        type: "income",
        category: "Salary",
        date: new Date().toISOString().split("T")[0],
      });
      setShowModal(false);
    } catch (error) {
      console.error("Error adding income:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateIncome = async (id, updatedFields) => {
    await axios.put(`${API_BASE}/income/update/${id}`, updatedFields, {
      headers: getAuthHeaders(),
    });
    await refreshTransactions();
  };

  const handleDeleteIncome = async (id) => {
    try {
      await axios.delete(`${API_BASE}/income/delete/${id}`, {
        headers: getAuthHeaders(),
      });
      await refreshTransactions();
    } catch (error) {
      console.error("Error deleting income:", error);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const res = await axios.get(`${API_BASE}/income/downloadexcel`, {
        headers: getAuthHeaders(),
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "income_details.xlsx");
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
            Income Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track earnings, analyze trends, and export reports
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
                    ? "bg-gradient-to-r from-indigo-600 to-teal-500 text-white shadow-sm"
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
            <Download className="w-4 h-4 text-teal-600" />
            {exporting ? "Exporting..." : "Export Excel"}
          </button>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-700 hover:to-teal-600 text-white text-sm font-bold rounded-2xl shadow-lg shadow-indigo-500/25 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Income
          </button>
        </div>
      </div>

      {/* Glass Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Income
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            ${totalIncome.toLocaleString()}
          </p>
          <p className="text-xs text-emerald-600 font-semibold capitalize mt-1">
            {timeFrame} inflows
          </p>
        </div>

        <div className="glass-panel glass-card-hover p-5 rounded-3xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Average Income
            </span>
            <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tracking-tight">
            ${averageIncome.toLocaleString(undefined, { maximumFractionDigits: 2 })}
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
            {filteredIncomes.length}
          </p>
          <p className="text-xs text-slate-500 capitalize mt-1">{timeFrame} entries</p>
        </div>
      </div>

      {/* Glass Bar Chart */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Income Trend</h2>
        </div>

        {chartData.length > 0 ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <defs>
                  <linearGradient id="incomeBarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#0d9488" stopOpacity={0.85} />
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
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, "Income"]}
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    backdropFilter: "blur(12px)",
                    borderRadius: "16px",
                    border: "1px solid #fff",
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill="url(#incomeBarGradient)"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            No income records found for the selected filter.
          </div>
        )}
      </div>

      {/* Transaction List & Category Filter */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">Income Transactions</h2>
          <div className="flex flex-wrap gap-1.5">
            {INCOME_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1 text-xs font-bold rounded-full transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-gradient-to-r from-indigo-600 to-teal-500 text-white shadow-xs"
                    : "bg-white/60 text-slate-600 hover:bg-white border border-white/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredIncomes.length > 0 ? (
            filteredIncomes.map((tx) => (
              <TransactionItem
                key={tx._id}
                transaction={tx}
                type="income"
                onUpdate={handleUpdateIncome}
                onDelete={handleDeleteIncome}
              />
            ))
          ) : (
            <p className="text-sm text-slate-400 text-center py-8">
              No income transactions match your filters.
            </p>
          )}
        </div>
      </div>

      <AddTransactionModal
        showModal={showModal}
        setShowModal={setShowModal}
        newTransaction={newIncome}
        setNewTransaction={setNewIncome}
        onSubmit={handleAddIncome}
        loading={submitting}
      />
    </div>
  );
}