import incomeModel from "../models/incomeModel.js";
import expenseModel from "../models/expenseModel.js";

export async function getDashboardOverview(req, res) {
  const userId = req.user._id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  try {
    const [incomes, expenses] = await Promise.all([
      incomeModel.find({ userId, date: { $gte: startOfMonth, $lte: now } }).lean(),
      expenseModel.find({ userId, date: { $gte: startOfMonth, $lte: now } }).lean(),
    ]);

    const monthlyIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
    const monthlyExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
    const savings = monthlyIncome - monthlyExpense;
    const savingRate = monthlyIncome > 0 ? Math.round((savings / monthlyIncome) * 100) : 0;

    // Combine and sort recent transactions
    const recentTransactions = [...incomes, ...expenses]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    // Group expenses by category
    const spendByCategory = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});

    // Format distribution for Recharts PieChart
    const expenseDistribution = Object.entries(spendByCategory).map(([category, amount]) => ({
      name: category,
      value: amount,
      percentage: monthlyExpense > 0 ? Math.round((amount / monthlyExpense) * 100) : 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        monthlyIncome,
        monthlyExpense,
        savings,
        savingRate,
        recentTransactions,
        spendByCategory,
        expenseDistribution,
      },
    });
  } catch (error) {
    console.error("getDashboardOverview error:", error);
    return res.status(500).json({ success: false, message: "Dashboard fetch failed" });
  }
}