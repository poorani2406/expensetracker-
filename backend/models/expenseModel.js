import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    description: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    category: { type: String, required: true },
    date: { type: Date, default: Date.now },
    type: { type: String, default: "expense" },
  },
  { timestamps: true }
);

const expenseModel = mongoose.models.expense || mongoose.model("expense", expenseSchema);
export default expenseModel;