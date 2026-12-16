import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    description: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    category: { type: String, required: true },
    date: { type: Date, default: Date.now },
    type: { type: String, default: "income" },
  },
  { timestamps: true }
);

const incomeModel = mongoose.models.income || mongoose.model("income", incomeSchema);
export default incomeModel;