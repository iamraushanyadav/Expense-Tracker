import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import { analyticsService, budgetService, transactionService, categoryService, expenseService, incomeService } from '../services/api';
import StatCard from '../components/common/StatCard';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '../components/common/SkeletonLoader';
import IncomeVsExpenseChart from '../components/dashboard/IncomeVsExpenseChart';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import BudgetProgressWidget from '../components/dashboard/BudgetProgressWidget';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import ExpenseModal from '../components/expenses/ExpenseModal';
import IncomeModal from '../components/income/IncomeModal';
import { HiOutlineArrowTrendingUp, HiOutlineArrowTrendingDown, HiOutlineScale, HiOutlineSparkles, HiOutlinePlus } from 'react-icons/hi2';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { formatCurrency } = useCurrency();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ summary: null, monthly: [], category: [], budgets: [], budgetMeta: null, recent: [], categories: [] });
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const [summaryRes, monthlyRes, categoryRes, budgetRes, txRes, catRes] = await Promise.all([
        analyticsService.getSummary(),
        analyticsService.getMonthlyAnalytics(),
        analyticsService.getCategoryAnalytics({ period: 'this_month' }),
        budgetService.getBudgets(),
        transactionService.getTransactions({ limit: 5 }),
        categoryService.getCategories(),
      ]);
      setData({
        summary: summaryRes.success ? summaryRes.data : null,
        monthly: monthlyRes.success ? monthlyRes.data : [],
        category: categoryRes.success ? categoryRes.data : [],
        budgets: budgetRes.success ? budgetRes.data : [],
        budgetMeta: budgetRes.success ? budgetRes.meta : null,
        recent: txRes.success ? txRes.data : [],
        categories: catRes.success ? catRes.data : [],
      });
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    window.addEventListener('spendflow:refresh', fetchDashboard);
    return () => window.removeEventListener('spendflow:refresh', fetchDashboard);
  }, [fetchDashboard]);

  const handleAdd = async (fn, close, okMsg, errMsg) => {
    setActionLoading(true);
    try {
      const res = await fn();
      if (res.success) {
        showToast(okMsg, 'success');
        close(false);
        fetchDashboard();
      }
    } catch (err) {
      showToast(err.response?.data?.message || errMsg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const { summary } = data;
  const kpis = [
    { title: 'Total Balance', amount: summary?.totalBalance || 0, icon: <HiOutlineScale className="w-6 h-6" />, color: 'bg-brand-500/10 text-brand-600 dark:text-brand-400', subtitle: `${summary?.totalTransactions || 0} Total Transactions` },
    { title: 'Total Income', amount: summary?.totalIncome || 0, icon: <HiOutlineArrowTrendingUp className="w-6 h-6" />, color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', subtitle: `${summary?.incomeCount || 0} Income deposits` },
    { title: 'Total Expenses', amount: summary?.totalExpenses || 0, icon: <HiOutlineArrowTrendingDown className="w-6 h-6" />, color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', subtitle: `${summary?.expenseCount || 0} Expenses logged` },
    { title: 'Savings Rate', amount: `${summary?.savingsRate || 0}%`, isCurrency: false, icon: <HiOutlineSparkles className="w-6 h-6" />, color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400', subtitle: `Net Saved: ${formatCurrency(summary?.savings || 0)}` },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">Dashboard Overview</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Welcome back, <span className="font-semibold text-brand-600 dark:text-brand-400">{user?.name}</span>! Here is your latest financial summary.
          </p>
        </div>
        <div className="flex items-center space-x-2.5">
          <button onClick={() => setIncomeModalOpen(true)} className="flex items-center space-x-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-glow-emerald hover:scale-105 active:scale-95 transition-all">
            <HiOutlinePlus className="w-4 h-4" /><span>Add Income</span>
          </button>
          <button onClick={() => setExpenseModalOpen(true)} className="flex items-center space-x-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-glow hover:scale-105 active:scale-95 transition-all">
            <HiOutlinePlus className="w-4 h-4" /><span>Add Expense</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {loading ? [0, 1, 2, 3].map((i) => <SkeletonCard key={i} />) : kpis.map((k) => (
          <StatCard key={k.title} title={k.title} amount={k.amount} isCurrency={k.isCurrency ?? true} icon={k.icon} iconBgColor={k.color} subtitle={k.subtitle} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {loading ? (
          <><div className="lg:col-span-2"><SkeletonChart /></div><div><SkeletonChart /></div></>
        ) : (
          <>
            <div className="lg:col-span-2"><IncomeVsExpenseChart data={data.monthly} /></div>
            <div><CategoryPieChart data={data.category} totalExpense={summary?.totalExpenses || 0} title="Monthly Category Breakdown" /></div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <><SkeletonTable /><SkeletonTable /></>
        ) : (
          <>
            <BudgetProgressWidget budgets={data.budgets} meta={data.budgetMeta} />
            <RecentTransactions transactions={data.recent} onAddExpense={() => setExpenseModalOpen(true)} onAddIncome={() => setIncomeModalOpen(true)} />
          </>
        )}
      </div>

      <ExpenseModal
        isOpen={expenseModalOpen} onClose={() => setExpenseModalOpen(false)} categories={data.categories} isLoading={actionLoading}
        onSubmit={(d) => handleAdd(() => expenseService.createExpense(d), setExpenseModalOpen, 'Expense added successfully!', 'Failed to add expense')}
      />
      <IncomeModal
        isOpen={incomeModalOpen} onClose={() => setIncomeModalOpen(false)} isLoading={actionLoading}
        onSubmit={(d) => handleAdd(() => incomeService.createIncome(d), setIncomeModalOpen, 'Income added successfully!', 'Failed to add income')}
      />
    </div>
  );
};

export default DashboardPage;
