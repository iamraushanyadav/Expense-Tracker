export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const SORT_MAP = {
  date_asc: { date: 1 },
  date_desc: { date: -1 },
  amount_asc: { amount: 1 },
  amount_desc: { amount: -1 },
};

export const buildDateFilter = (startDate, endDate) => {
  if (!startDate && !endDate) return null;
  const range = {};
  if (startDate) range.$gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return range;
};

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
