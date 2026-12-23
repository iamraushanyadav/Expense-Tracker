import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { useCurrency } from '../../context/CurrencyContext';
import { MONTHS, YEARS } from '../../utils/formatters';

const SELECT_CLS = 'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500';

export const BudgetModal = ({
  isOpen, onClose, onSubmit, initialData = null, categories = [],
  selectedMonth = new Date().getMonth() + 1, selectedYear = new Date().getFullYear(), isLoading = false,
}) => {
  const { currency } = useCurrency();
  const [form, setForm] = useState({ category: '', amount: '', month: selectedMonth, year: selectedYear });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      category: initialData?.category || categories[0]?.name || 'Food',
      amount: initialData?.amount || '',
      month: initialData?.month || selectedMonth,
      year: initialData?.year || selectedYear,
    });
    setErrors({});
  }, [initialData, isOpen, categories, selectedMonth, selectedYear]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.category) errs.category = 'Category is required';
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Budget limit must be greater than 0';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({ ...form, amount: Number(form.amount), month: Number(form.month), year: Number(form.year) });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Category Budget' : 'Set Monthly Budget'} subtitle="Establish monthly spending limits to keep your finances on track" maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category <span className="text-rose-500">*</span></label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={SELECT_CLS} required disabled={!!initialData}>
            {categories.map((cat) => <option key={cat._id || cat.name} value={cat.name}>{cat.name}</option>)}
          </select>
          {initialData && <p className="text-[11px] text-slate-400">Category cannot be modified once created.</p>}
        </div>

        <Input label={`Budget Target Limit (${currency.symbol})`} type="number" step="1" placeholder="5000" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} error={errors.amount} required />

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Month</label>
            <select value={form.month} onChange={(e) => setForm({ ...form, month: Number(e.target.value) })} className={SELECT_CLS} disabled={!!initialData}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Year</label>
            <select value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className={SELECT_CLS} disabled={!!initialData}>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>{initialData ? 'Update Budget' : 'Set Budget'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default BudgetModal;
