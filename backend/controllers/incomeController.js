import incomeModel from "../models/incomeModel.js";
import * as XLSX from "xlsx";
import { getDateRange } from "../utils/dateFilter.js";

export async function addIncome(req, res) {
  const userId = req.user._id;
  const { description, amount, category, date } = req.body;

  if (!description || !amount || !category || !date) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  try {
    const newIncome = new incomeModel({
      userId,
      description,
      amount: Number(amount),
      category,
      date: new Date(date),
    });

    await newIncome.save();
    return res.status(201).json({ success: true, message: "Income added successfully", data: newIncome });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function getAllIncome(req, res) {
  try {
    const income = await incomeModel.find({ userId: req.user._id }).sort({ date: -1 });
    return res.json({ success: true, income });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function updateIncome(req, res) {
  const { id } = req.params;
  const { description, amount } = req.body;

  try {
    const updatedIncome = await incomeModel.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { description, amount: Number(amount) },
      { new: true }
    );

    if (!updatedIncome) {
      return res.status(404).json({ success: false, message: "Income not found" });
    }

    return res.json({ success: true, message: "Income updated successfully", data: updatedIncome });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function deleteIncome(req, res) {
  try {
    const income = await incomeModel.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!income) {
      return res.status(404).json({ success: false, message: "Income not found" });
    }
    return res.json({ success: true, message: "Income deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function downloadIncomeExcel(req, res) {
  try {
    const income = await incomeModel.find({ userId: req.user._id }).sort({ date: -1 });
    const plainData = income.map((inc) => ({
      Description: inc.description,
      Amount: inc.amount,
      Category: inc.category,
      Date: new Date(inc.date).toLocaleDateString(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(plainData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Income");

    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    res.setHeader("Content-Disposition", "attachment; filename=income_details.xlsx");
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return res.send(buffer);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

export async function getIncomeOverview(req, res) {
  try {
    const range = req.query.range || "monthly";
    const { start, end } = getDateRange(range);

    const income = await incomeModel
      .find({ userId: req.user._id, date: { $gte: start, $lte: end } })
      .sort({ date: -1 });

    const totalIncome = income.reduce((sum, item) => sum + item.amount, 0);
    const averageIncome = income.length > 0 ? totalIncome / income.length : 0;
    const recentTransactions = income.slice(0, 5);

    return res.json({
      success: true,
      data: {
        totalIncome,
        averageIncome,
        numberOfTransactions: income.length,
        recentTransactions,
        range,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}