import Budget from '../models/Budget.js';
import Expense from '../models/Expense.js';
import { ah } from '../utils/helpers.js';

export const setBudget = ah(async (req, res) => {
  const { category, amount, month, year } = req.body;
  if (!category || !amount || !month || !year) {
    return res.status(400).json({ success: false, message: 'Please provide category, amount, month, and year' });
  }

  const filter = { user: req.user._id, category: category.trim(), month: parseInt(month, 10), year: parseInt(year, 10) };
  const budget = await Budget.findOneAndUpdate(
    filter,
    { ...filter, amount: Number(amount) },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(201).json({ success: true, message: 'Budget set successfully', data: budget });
});

export const getBudgets = ah(async (req, res) => {
  const now = new Date();
  const month = req.query.month ? parseInt(req.query.month, 10) : now.getMonth() + 1;
  const year = req.query.year ? parseInt(req.query.year, 10) : now.getFullYear();

  const [budgets, expenseAggs] = await Promise.all([
    Budget.find({ user: req.user._id, month, year }),
    Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: new Date(year, month - 1, 1), $lte: new Date(year, month, 0, 23, 59, 59, 999) } } },
      { $group: { _id: '$category', spent: { $sum: '$amount' } } },
    ]),
  ]);

  const spentMap = Object.fromEntries(expenseAggs.map((i) => [i._id, i.spent]));
  const data = budgets.map((b) => {
    const spent = spentMap[b.category] || 0;
    const percentage = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0;
    return {
      _id: b._id,
      category: b.category,
      amount: b.amount,
      month: b.month,
      year: b.year,
      spent,
      remaining: b.amount - spent,
      percentage,
      status: percentage >= 100 ? 'exceeded' : percentage >= 75 ? 'warning' : 'safe',
      createdAt: b.createdAt,
    };
  });

  const totalBudget = data.reduce((s, b) => s + b.amount, 0);
  const totalSpent = data.reduce((s, b) => s + b.spent, 0);

  res.json({
    success: true,
    data,
    meta: {
      month,
      year,
      totalBudget,
      totalSpent,
      totalRemaining: totalBudget - totalSpent,
      overallPercentage: totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
    },
  });
});

export const updateBudget = ah(async (req, res) => {
  const { amount, category } = req.body;
  const budget = await Budget.findOne({ _id: req.params.id, user: req.user._id });
  if (!budget) return res.status(404).json({ success: false, message: 'Budget not found or unauthorized' });

  if (amount !== undefined) budget.amount = Number(amount);
  if (category !== undefined) budget.category = category.trim();

  res.json({ success: true, message: 'Budget updated successfully', data: await budget.save() });
});

export const deleteBudget = ah(async (req, res) => {
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!budget) return res.status(404).json({ success: false, message: 'Budget not found or unauthorized' });
  res.json({ success: true, message: 'Budget deleted successfully', data: { id: req.params.id } });
});
