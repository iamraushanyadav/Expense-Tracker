import Expense from '../models/Expense.js';
import Income from '../models/Income.js';
import { ah } from '../utils/helpers.js';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const sumTotal = (Model, match) =>
  Model.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]);

const getDateRange = (period, startDate, endDate) => {
  const now = new Date();
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  if (period === 'today') return { start: new Date(now.getFullYear(), now.getMonth(), now.getDate()), end };
  if (period === 'this_week') {
    const diff = now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1);
    return { start: new Date(now.getFullYear(), now.getMonth(), diff), end };
  }
  if (period === 'this_month') {
    return { start: new Date(now.getFullYear(), now.getMonth(), 1), end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999) };
  }
  if (period === 'this_year') {
    return { start: new Date(now.getFullYear(), 0, 1), end: new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999) };
  }
  if (period === 'custom' && startDate) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    if (endDate) {
      const customEnd = new Date(endDate);
      customEnd.setHours(23, 59, 59, 999);
      return { start, end: customEnd };
    }
    return { start, end };
  }
  return { start: new Date(0), end };
};

const getMatch = (userId, period, startDate, endDate) => {
  const match = { user: userId };
  if (period !== 'all' || startDate) {
    const { start, end } = getDateRange(period, startDate, endDate);
    match.date = { $gte: start, $lte: end };
  }
  return match;
};

export const getSummary = ah(async (req, res) => {
  const { period = 'all', startDate, endDate } = req.query;
  const match = getMatch(req.user._id, period, startDate, endDate);

  const [incomeAgg, expenseAgg, topCatAgg, largestExpense] = await Promise.all([
    sumTotal(Income, match),
    sumTotal(Expense, match),
    Expense.aggregate([{ $match: match }, { $group: { _id: '$category', total: { $sum: '$amount' } } }, { $sort: { total: -1 } }, { $limit: 1 }]),
    Expense.findOne(match).sort({ amount: -1 }),
  ]);

  const totalIncome = incomeAgg[0]?.total || 0;
  const totalExpenses = expenseAgg[0]?.total || 0;
  const incomeCount = incomeAgg[0]?.count || 0;
  const expenseCount = expenseAgg[0]?.count || 0;
  const totalBalance = totalIncome - totalExpenses;

  res.json({
    success: true,
    data: {
      totalBalance,
      totalIncome,
      totalExpenses,
      savings: Math.max(0, totalBalance),
      savingsRate: totalIncome > 0 ? Math.max(0, Math.round((totalBalance / totalIncome) * 100)) : 0,
      totalTransactions: expenseCount + incomeCount,
      expenseCount,
      incomeCount,
      highestSpendingCategory: topCatAgg[0] ? { category: topCatAgg[0]._id, amount: topCatAgg[0].total } : { category: 'None', amount: 0 },
      largestExpense: largestExpense ? { title: largestExpense.title, amount: largestExpense.amount, date: largestExpense.date } : null,
    },
  });
});

export const getMonthlyAnalytics = ah(async (req, res) => {
  const endDate = new Date();
  const startDate = new Date(endDate.getFullYear(), endDate.getMonth() - 11, 1);
  const groupMonthly = (Model) =>
    Model.aggregate([
      { $match: { user: req.user._id, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' } }, total: { $sum: '$amount' } } },
    ]);

  const [expAgg, incAgg] = await Promise.all([groupMonthly(Expense), groupMonthly(Income)]);
  const toMap = (arr) => Object.fromEntries(arr.map((x) => [`${x._id.year}-${x._id.month}`, x.total]));
  const expMap = toMap(expAgg);
  const incMap = toMap(incAgg);

  const data = [];
  for (let d = new Date(startDate); d <= endDate; d.setMonth(d.getMonth() + 1)) {
    const year = d.getFullYear();
    const monthNum = d.getMonth() + 1;
    const key = `${year}-${monthNum}`;
    const income = incMap[key] || 0;
    const expense = expMap[key] || 0;
    const net = income - expense;
    data.push({ month: `${MONTH_NAMES[monthNum - 1]} ${year}`, year, monthNum, income, expense, savings: Math.max(0, net), net });
  }

  res.json({ success: true, data });
});

export const getCategoryAnalytics = ah(async (req, res) => {
  const { period = 'this_month', startDate, endDate } = req.query;
  const match = getMatch(req.user._id, period, startDate, endDate);

  const breakdown = await Expense.aggregate([
    { $match: match },
    { $group: { _id: '$category', totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { totalAmount: -1 } },
  ]);

  const totalExpense = breakdown.reduce((s, i) => s + i.totalAmount, 0);
  res.json({
    success: true,
    data: breakdown.map((i) => ({
      category: i._id,
      amount: i.totalAmount,
      count: i.count,
      percentage: totalExpense > 0 ? Math.round((i.totalAmount / totalExpense) * 100) : 0,
    })),
    totalExpense,
  });
});

export const getInsights = ah(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

  const [thisExp, lastExp, thisInc, topCats] = await Promise.all([
    sumTotal(Expense, { user: userId, date: { $gte: thisMonthStart } }),
    sumTotal(Expense, { user: userId, date: { $gte: lastMonthStart, $lte: lastMonthEnd } }),
    sumTotal(Income, { user: userId, date: { $gte: thisMonthStart } }),
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: thisMonthStart } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
      { $limit: 1 },
    ]),
  ]);

  const currentSpent = thisExp[0]?.total || 0;
  const prevSpent = lastExp[0]?.total || 0;
  const currentIncome = thisInc[0]?.total || 0;
  const insights = [];

  if (currentIncome > 0) {
    if (currentSpent > currentIncome) {
      insights.push({
        type: 'danger',
        title: 'Spending Exceeds Income',
        message: `You have spent more this month than your total recorded earnings by ${(currentSpent - currentIncome).toLocaleString()}.`,
      });
    } else if (currentSpent / currentIncome > 0.8) {
      insights.push({
        type: 'warning',
        title: 'High Spending Ratio',
        message: `You have utilized ${Math.round((currentSpent / currentIncome) * 100)}% of your monthly income.`,
      });
    } else {
      insights.push({
        type: 'success',
        title: 'Healthy Savings Rate',
        message: `You have saved ${Math.round(((currentIncome - currentSpent) / currentIncome) * 100)}% of your income this month.`,
      });
    }
  }

  if (topCats.length > 0) {
    const top = topCats[0];
    insights.push({
      type: 'info',
      title: `Top Spending in ${top._id}`,
      message: `${top._id} accounts for ${currentSpent > 0 ? Math.round((top.total / currentSpent) * 100) : 0}% (${top.total.toLocaleString()}) of your total expenses this month.`,
    });
  }

  res.json({
    success: true,
    data: {
      dailyAverage: now.getDate() > 0 ? Math.round(currentSpent / now.getDate()) : 0,
      spendingTrendPercentage: prevSpent > 0 ? Math.round(((currentSpent - prevSpent) / prevSpent) * 100) : 0,
      currentSpent,
      prevSpent,
      currentIncome,
      transactionCount: thisExp[0]?.count || 0,
      insights,
    },
  });
});
