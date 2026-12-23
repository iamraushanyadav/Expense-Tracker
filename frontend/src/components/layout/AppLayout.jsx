import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ExpenseModal from '../expenses/ExpenseModal';
import IncomeModal from '../income/IncomeModal';
import { expenseService, incomeService, categoryService } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);
  const { showToast } = useToast();
  const location = useLocation();

  useEffect(() => setSidebarOpen(false), [location.pathname]);

  useEffect(() => {
    categoryService.getCategories()
      .then((res) => res.success && setCategories(res.data))
      .catch((err) => console.error('Failed to load categories', err));
  }, []);

  const handleQuickAdd = async (fn, close, okMsg, errMsg) => {
    setActionLoading(true);
    try {
      const res = await fn();
      if (res.success) {
        showToast(okMsg, 'success');
        close(false);
        window.dispatchEvent(new CustomEvent('spendflow:refresh'));
      }
    } catch (err) {
      showToast(err.response?.data?.message || errMsg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 flex">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onQuickAddExpense={() => setIsExpenseModalOpen(true)}
        onQuickAddIncome={() => setIsIncomeModalOpen(true)}
      />
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Navbar onToggleSidebar={() => setSidebarOpen((p) => !p)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSubmit={(d) => handleQuickAdd(() => expenseService.createExpense(d), setIsExpenseModalOpen, 'Expense recorded successfully!', 'Failed to create expense')}
        categories={categories}
        isLoading={actionLoading}
      />
      <IncomeModal
        isOpen={isIncomeModalOpen}
        onClose={() => setIsIncomeModalOpen(false)}
        onSubmit={(d) => handleQuickAdd(() => incomeService.createIncome(d), setIsIncomeModalOpen, 'Income recorded successfully!', 'Failed to record income')}
        isLoading={actionLoading}
      />
    </div>
  );
};

export default AppLayout;
