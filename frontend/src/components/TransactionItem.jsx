import { useState } from "react";
import { Pencil, Trash2, Check, X } from "lucide-react";

export default function TransactionItem({
  transaction,
  type = "income",
  onUpdate,
  onDelete,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [description, setDescription] = useState(transaction.description);
  const [amount, setAmount] = useState(transaction.amount);
  const [saving, setSaving] = useState(false);

  const isIncome = type === "income";

  const handleSave = async () => {
    if (!description.trim() || Number(amount) <= 0) return;
    setSaving(true);
    try {
      await onUpdate(transaction._id, {
        description: description.trim(),
        amount: parseFloat(amount),
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDescription(transaction.description);
    setAmount(transaction.amount);
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white/60 hover:bg-white/90 border border-white/80 shadow-2xs transition-all">
      {isEditing ? (
        <div className="flex-1 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl bg-white/90 border border-slate-200/80 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Description"
          />
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full sm:w-32 px-3.5 py-2 rounded-xl bg-white/90 border border-slate-200/80 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Amount"
          />
        </div>
      ) : (
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <p className="text-sm font-bold text-slate-900 truncate">
              {transaction.description}
            </p>
            <span
              className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full ${
                isIncome
                  ? "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20"
                  : "bg-orange-500/10 text-orange-700 border border-orange-500/20"
              }`}
            >
              {transaction.category}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {new Date(transaction.date).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
        {!isEditing && (
          <span
            className={`text-sm font-extrabold tracking-tight ${
              isIncome ? "text-emerald-600" : "text-orange-600"
            }`}
          >
            {isIncome ? "+" : "-"}${Number(transaction.amount).toLocaleString()}
          </span>
        )}

        <div className="flex items-center gap-1.5">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className="p-2 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-500 text-white hover:opacity-90 disabled:opacity-50 shadow-xs cursor-pointer"
                title="Save"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={handleCancel}
                disabled={saving}
                className="p-2 rounded-xl bg-white/80 hover:bg-white text-slate-700 border border-slate-200/80 cursor-pointer"
                title="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 rounded-xl text-slate-500 hover:bg-white hover:text-indigo-600 hover:shadow-2xs transition cursor-pointer"
                title="Edit"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(transaction._id)}
                className="p-2 rounded-xl text-slate-500 hover:bg-white hover:text-rose-600 hover:shadow-2xs transition cursor-pointer"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}