import Expense from '../models/Expense.js';
import { ah, SORT_MAP, buildDateFilter } from '../utils/helpers.js';

export const createExpense = ah(async (req, res) => {
  const { title, amount, category, date, paymentMethod, description } = req.body;
  if (!title || !amount || !category) {
    return res.status(400).json({ success: false, message: 'Please provide title, amount, and category' });
  }

  const expense = await Expense.create({
    user: req.user._id,
    title: title.trim(),
    amount: Number(amount),
    category: category.trim(),
    date: date ? new Date(date) : new Date(),
    paymentMethod: paymentMethod || 'Cash',
    description: description?.trim() || '',
  });
  res.status(201).json({ success: true, message: 'Expense created successfully', data: expense });
});

export const getExpenses = ah(async (req, res) => {
  const { search, category, paymentMethod, startDate, endDate, sortBy = 'date_desc', page = 1, limit = 10 } = req.query;
  const query = { user: req.user._id };

  if (search?.trim()) {
    const regex = { $regex: search.trim(), $options: 'i' };
    query.$or = [{ title: regex }, { description: regex }];
  }
  if (category && category !== 'All') query.category = category;
  if (paymentMethod && paymentMethod !== 'All') query.paymentMethod = paymentMethod;
  const dateFilter = buildDateFilter(startDate, endDate);
  if (dateFilter) query.date = dateFilter;

  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, parseInt(limit, 10) || 10);

  const [total, expenses, totalAgg] = await Promise.all([
    Expense.countDocuments(query),
    Expense.find(query).sort(SORT_MAP[sortBy] || { date: -1 }).skip((pageNumber - 1) * pageSize).limit(pageSize),
    Expense.aggregate([{ $match: query }, { $group: { _id: null, totalAmount: { $sum: '$amount' } } }]),
  ]);

  res.json({
    success: true,
    data: expenses,
    pagination: { total, page: pageNumber, pages: Math.ceil(total / pageSize) || 1, limit: pageSize },
    summary: { totalAmount: totalAgg[0]?.totalAmount || 0 },
  });
});

export const getExpenseById = ah(async (req, res) => {
  const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
  if (!expense) return res.status(404).json({ success: false, message: 'Expense not found or unauthorized' });
  res.json({ success: true, data: expense });
});

export const updateExpense = ah(async (req, res) => {
  const { title, amount, category, date, paymentMethod, description } = req.body;
  const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
  if (!expense) return res.status(404).json({ success: false, message: 'Expense not found or unauthorized' });

  if (title !== undefined) expense.title = title.trim();
  if (amount !== undefined) expense.amount = Number(amount);
  if (category !== undefined) expense.category = category.trim();
  if (date !== undefined) expense.date = new Date(date);
  if (paymentMethod !== undefined) expense.paymentMethod = paymentMethod;
  if (description !== undefined) expense.description = description.trim();

  res.json({ success: true, message: 'Expense updated successfully', data: await expense.save() });
});

export const deleteExpense = ah(async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!expense) return res.status(404).json({ success: false, message: 'Expense not found or unauthorized' });
  res.json({ success: true, message: 'Expense deleted successfully', data: { id: req.params.id } });
});
