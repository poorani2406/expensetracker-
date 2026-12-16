import { X } from "lucide-react";

const EXPENSE_CATEGORIES = ["Food", "Housing", "Transport", "Shopping", "Entertainment", "Utilities", "Healthcare"];
const INCOME_CATEGORIES = ["Salary", "Freelance", "Investments", "Business", "Other"];

export default function AddTransactionModal({
  showModal,
  setShowModal,
  newTransaction,
  setNewTransaction,
  onSubmit,
  loading,
}) {
  if (!showModal) return null;

  const today = new Date().toISOString().split("T")[0];
  const categories =
    newTransaction.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (type) => {
    setNewTransaction((prev) => ({
      ...prev,
      type,
      category: type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4">
      <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/60">
          <h3 className="text-lg font-extrabold text-slate-900">New Transaction</h3>
          <button
            onClick={() => setShowModal(false)}
            className="p-1.5 rounded-xl bg-slate-100/80 text-slate-500 hover:bg-slate-200/80 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-200/60 rounded-2xl">
            <button
              type="button"
              onClick={() => handleTypeSwitch("expense")}
              className={`py-2 text-sm font-bold rounded-xl transition cursor-pointer ${
                newTransaction.type === "expense"
                  ? "bg-white text-orange-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch("income")}
              className={`py-2 text-sm font-bold rounded-xl transition cursor-pointer ${
                newTransaction.type === "income"
                  ? "bg-white text-teal-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Income
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Description
            </label>
            <input
              type="text"
              required
              value={newTransaction.description}
              onChange={(e) =>
                setNewTransaction((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder={
                newTransaction.type === "income" ? "e.g., Monthly Salary" : "e.g., Groceries"
              }
              className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={newTransaction.amount}
              onChange={(e) =>
                setNewTransaction((prev) => ({ ...prev, amount: e.target.value }))
              }
              placeholder="0.00"
              className="w-full px-4 py-2.5 rounded-2xl bg-white/80 border border-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Category
              </label>
              <select
                value={newTransaction.category}
                onChange={(e) =>
                  setNewTransaction((prev) => ({ ...prev, category: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/80 border border-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Date
              </label>
              <input
                type="date"
                required
                max={today}
                value={newTransaction.date}
                onChange={(e) =>
                  setNewTransaction((prev) => ({ ...prev, date: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/80 border border-slate-200/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-700 hover:to-teal-600 disabled:opacity-60 text-white font-bold rounded-2xl shadow-lg shadow-indigo-500/20 transition cursor-pointer mt-2"
          >
            {loading
              ? "Saving..."
              : `Add ${newTransaction.type === "income" ? "Income" : "Expense"}`}
          </button>
        </form>
      </div>
    </div>
  );
}