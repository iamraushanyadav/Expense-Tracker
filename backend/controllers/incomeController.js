import Income from '../models/Income.js';
import { ah, SORT_MAP, buildDateFilter } from '../utils/helpers.js';

export const createIncome = ah(async (req, res) => {
  const { source, amount, date, description } = req.body;
  if (!source || !amount) {
    return res.status(400).json({ success: false, message: 'Please provide source and amount' });
  }

  const income = await Income.create({
    user: req.user._id,
    source: source.trim(),
    amount: Number(amount),
    date: date ? new Date(date) : new Date(),
    description: description?.trim() || '',
  });
  res.status(201).json({ success: true, message: 'Income record created successfully', data: income });
});

export const getIncomes = ah(async (req, res) => {
  const { search, source, startDate, endDate, sortBy = 'date_desc', page = 1, limit = 10 } = req.query;
  const query = { user: req.user._id };

  if (search?.trim()) {
    const regex = { $regex: search.trim(), $options: 'i' };
    query.$or = [{ source: regex }, { description: regex }];
  }
  if (source && source !== 'All') query.source = source;
  const dateFilter = buildDateFilter(startDate, endDate);
  if (dateFilter) query.date = dateFilter;

  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, parseInt(limit, 10) || 10);

  const [total, incomes, totalAgg] = await Promise.all([
    Income.countDocuments(query),
    Income.find(query).sort(SORT_MAP[sortBy] || { date: -1 }).skip((pageNumber - 1) * pageSize).limit(pageSize),
    Income.aggregate([{ $match: query }, { $group: { _id: null, totalAmount: { $sum: '$amount' } } }]),
  ]);

  res.json({
    success: true,
    data: incomes,
    pagination: { total, page: pageNumber, pages: Math.ceil(total / pageSize) || 1, limit: pageSize },
    summary: { totalAmount: totalAgg[0]?.totalAmount || 0 },
  });
});

export const getIncomeById = ah(async (req, res) => {
  const income = await Income.findOne({ _id: req.params.id, user: req.user._id });
  if (!income) return res.status(404).json({ success: false, message: 'Income record not found or unauthorized' });
  res.json({ success: true, data: income });
});

export const updateIncome = ah(async (req, res) => {
  const { source, amount, date, description } = req.body;
  const income = await Income.findOne({ _id: req.params.id, user: req.user._id });
  if (!income) return res.status(404).json({ success: false, message: 'Income record not found or unauthorized' });

  if (source !== undefined) income.source = source.trim();
  if (amount !== undefined) income.amount = Number(amount);
  if (date !== undefined) income.date = new Date(date);
  if (description !== undefined) income.description = description.trim();

  res.json({ success: true, message: 'Income record updated successfully', data: await income.save() });
});

export const deleteIncome = ah(async (req, res) => {
  const income = await Income.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!income) return res.status(404).json({ success: false, message: 'Income record not found or unauthorized' });
  res.json({ success: true, message: 'Income record deleted successfully', data: { id: req.params.id } });
});
