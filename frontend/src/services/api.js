import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  try {
    const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch { /* ignore malformed storage */ }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    if (err.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register')) {
      localStorage.removeItem('userInfo');
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(err);
  }
);

const get = (url, params) => api.get(url, params ? { params } : undefined).then((r) => r.data);
const post = (url, data) => api.post(url, data).then((r) => r.data);
const put = (url, data) => api.put(url, data).then((r) => r.data);
const del = (url) => api.delete(url).then((r) => r.data);

export const authService = {
  register: (data) => post('/auth/register', data),
  login: (data) => post('/auth/login', data),
  getProfile: () => get('/auth/profile'),
  updateProfile: (data) => put('/auth/profile', data),
  changePassword: (data) => put('/auth/change-password', data),
};

export const expenseService = {
  createExpense: (data) => post('/expenses', data),
  getExpenses: (params) => get('/expenses', params),
  getExpenseById: (id) => get(`/expenses/${id}`),
  updateExpense: (id, data) => put(`/expenses/${id}`, data),
  deleteExpense: (id) => del(`/expenses/${id}`),
};

export const incomeService = {
  createIncome: (data) => post('/income', data),
  getIncomes: (params) => get('/income', params),
  getIncomeById: (id) => get(`/income/${id}`),
  updateIncome: (id, data) => put(`/income/${id}`, data),
  deleteIncome: (id) => del(`/income/${id}`),
};

export const transactionService = {
  getTransactions: (params) => get('/transactions', params),
  exportTransactions: () => get('/transactions/export'),
};

export const budgetService = {
  setBudget: (data) => post('/budgets', data),
  getBudgets: (params) => get('/budgets', params),
  updateBudget: (id, data) => put(`/budgets/${id}`, data),
  deleteBudget: (id) => del(`/budgets/${id}`),
};

export const categoryService = {
  getCategories: () => get('/categories'),
  createCategory: (data) => post('/categories', data),
  updateCategory: (id, data) => put(`/categories/${id}`, data),
  deleteCategory: (id) => del(`/categories/${id}`),
};

export const analyticsService = {
  getSummary: (params) => get('/analytics/summary', params),
  getMonthlyAnalytics: (params) => get('/analytics/monthly', params),
  getCategoryAnalytics: (params) => get('/analytics/category', params),
  getInsights: () => get('/analytics/insights'),
};

export default api;
