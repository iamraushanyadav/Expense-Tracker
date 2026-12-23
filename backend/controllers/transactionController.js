import Expense from '../models/Expense.js';
import Income from '../models/Income.js';
import { ah, buildDateFilter } from '../utils/helpers.js';

const normalize = (items, isExpense, forExport = false) =>
  items.map((item) => ({
    ...(forExport ? { id: item._id.toString() } : { _id: item._id, createdAt: item.createdAt }),
    type: isExpense ? (forExport ? 'Expense' : 'expense') : (forExport ? 'Income' : 'income'),
    title: isExpense ? item.title : item.source,
    amount: item.amount,
    category: isExpense ? item.category : 'Income',
    paymentMethod: isExpense ? item.paymentMethod : 'Direct / Deposit',
    date: forExport ? item.date.toISOString().split('T')[0] : item.date,
    description: item.description || '',
  }));

export const getTransactions = ah(async (req, res) => {
  const { type = 'all', search = '', category = 'All', startDate, endDate, sortBy = 'date_desc', page = 1, limit = 10 } = req.query;
  const expenseQuery = { user: req.user._id };
  const incomeQuery = { user: req.user._id };

  if (search.trim()) {
    const regex = { $regex: search.trim(), $options: 'i' };
    expenseQuery.$or = [{ title: regex }, { description: regex }];
    incomeQuery.$or = [{ source: regex }, { description: regex }];
  }
  if (category && category !== 'All') {
    expenseQuery.category = category;
    incomeQuery.source = category;
  }
  const dateFilter = buildDateFilter(startDate, endDate);
  if (dateFilter) expenseQuery.date = incomeQuery.date = dateFilter;

  const [expenses, incomes] = await Promise.all([
    type === 'all' || type === 'expense' ? Expense.find(expenseQuery) : [],
    type === 'all' || type === 'income' ? Income.find(incomeQuery) : [],
  ]);

  const sortFns = {
    date_asc: (a, b) => new Date(a.date) - new Date(b.date),
    date_desc: (a, b) => new Date(b.date) - new Date(a.date),
    amount_asc: (a, b) => a.amount - b.amount,
    amount_desc: (a, b) => b.amount - a.amount,
  };
  const all = [...normalize(expenses, true), ...normalize(incomes, false)].sort(sortFns[sortBy] || sortFns.date_desc);

  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, parseInt(limit, 10) || 10);
  const totalIncome = incomes.reduce((s, i) => s + i.amount, 0);
  const totalExpense = expenses.reduce((s, e) => s + e.amount, 0);

  res.json({
    success: true,
    data: all.slice((pageNumber - 1) * pageSize, pageNumber * pageSize),
    pagination: { total: all.length, page: pageNumber, pages: Math.ceil(all.length / pageSize) || 1, limit: pageSize },
    summary: { totalIncome, totalExpense, netBalance: totalIncome - totalExpense, totalCount: all.length },
  });
});

export const exportTransactions = ah(async (req, res) => {
  const [expenses, incomes] = await Promise.all([
    Expense.find({ user: req.user._id }).sort({ date: -1 }),
    Income.find({ user: req.user._id }).sort({ date: -1 }),
  ]);

  const data = [...normalize(expenses, true, true), ...normalize(incomes, false, true)].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
  res.json({ success: true, data });
});
