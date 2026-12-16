import expenseModel from "../models/expenseModel.js";
import * as XLSX from "xlsx";
import { getDateRange } from "../utils/dateFilter.js";

export async function addExpense(req, res) {
  const userId = req.user._id;
  const { description, amount, category, date } = req.body;

  if (!description || !amount || !category || !date) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  try {
    const newExpense = new expenseModel({
      userId,
      description,
      amount: Number(amount),
      category,
      date: new Date(date),
    });

    await newExpense.save();
    return res.status(201).json({ success: true, message: "Expense added successfully", data: newExpense });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function getAllExpense(req, res) {
  try {
    const expense = await expenseModel.find({ userId: req.user._id }).sort({ date: -1 });
    return res.json({ success: true, expense });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function updateExpense(req, res) {
  const { id } = req.params;
  const { description, amount } = req.body;

  try {
    const updatedExpense = await expenseModel.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { description, amount: Number(amount) },
      { new: true }
    );

    if (!updatedExpense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }

    return res.json({ success: true, message: "Expense updated successfully", data: updatedExpense });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function deleteExpense(req, res) {
  try {
    const expense = await expenseModel.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!expense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }
    return res.json({ success: true, message: "Expense deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function downloadExpenseExcel(req, res) {
  try {
    const expense = await expenseModel.find({ userId: req.user._id }).sort({ date: -1 });
    const plainData = expense.map((exp) => ({
      Description: exp.description,
      Amount: exp.amount,
      Category: exp.category,
      Date: new Date(exp.date).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(plainData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Expense");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    res.setHeader("Content-Disposition", "attachment; filename=expense_details.xlsx");
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return res.send(buffer);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function getExpenseOverview(req, res) {
  try {
    const range = req.query.range || "monthly";
    const { start, end } = getDateRange(range);

    const expense = await expenseModel
      .find({ userId: req.user._id, date: { $gte: start, $lte: end } })
      .sort({ date: -1 });

    const totalExpense = expense.reduce((sum, item) => sum + item.amount, 0);
    const averageExpense = expense.length > 0 ? totalExpense / expense.length : 0;
    const recentTransactions = expense.slice(0, 5);

    return res.json({
      success: true,
      data: {
        totalExpense,
        averageExpense,
        numberOfTransactions: expense.length,
        recentTransactions,
        range,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}