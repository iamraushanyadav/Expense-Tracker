export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const YEARS = [2024, 2025, 2026, 2027, 2028];

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Other'];

export const INCOME_SOURCES = ['Salary', 'Freelancing', 'Business', 'Investment', 'Dividends', 'Gift', 'Rental', 'Other'];

export const formatDate = (dateString, { short, monthYear } = {}) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '-';
  if (short) return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (monthYear) return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const CATEGORY_COLORS = {
  food: '#ef4444',
  shopping: '#f59e0b',
  transportation: '#3b82f6',
  bills: '#8b5cf6',
  entertainment: '#ec4899',
  healthcare: '#10b981',
  education: '#06b6d4',
  travel: '#f97316',
  salary: '#10b981',
  freelance: '#6366f1',
  business: '#8b5cf6',
  investment: '#06b6d4',
  other: '#6b7280',
};

export const getCategoryColor = (name) =>
  CATEGORY_COLORS[(name || '').toLowerCase().trim()] || '#6366f1';
