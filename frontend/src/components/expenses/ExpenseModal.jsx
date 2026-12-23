import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { useCurrency } from '../../context/CurrencyContext';
import { PAYMENT_METHODS } from '../../utils/formatters';

const DEFAULT_CATS = ['Food', 'Shopping', 'Transportation', 'Bills', 'Entertainment', 'Healthcare', 'Education', 'Travel', 'Other'];
const SELECT_CLS = 'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500';
const today = () => new Date().toISOString().split('T')[0];

export const ExpenseModal = ({ isOpen, onClose, onSubmit, initialData = null, categories = [], isLoading = false }) => {
  const { currency } = useCurrency();
  const [form, setForm] = useState({ title: '', amount: '', category: '', date: today(), paymentMethod: 'Cash', description: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm({
      title: initialData?.title || '',
      amount: initialData?.amount || '',
      category: initialData?.category || categories[0]?.name || 'Food',
      date: initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : today(),
      paymentMethod: initialData?.paymentMethod || 'Cash',
      description: initialData?.description || '',
    });
    setErrors({});
  }, [initialData, isOpen, categories]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Amount must be greater than 0';
    if (!form.category) errs.category = 'Category is required';
    if (!form.date) errs.date = 'Date is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({ ...form, amount: Number(form.amount) });
  };

  const catOptions = categories.length ? categories.map((c) => c.name) : DEFAULT_CATS;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Expense' : 'Add New Expense'} subtitle="Track your spending with detailed transaction metadata" maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Expense Title" placeholder="e.g. Grocery store, Netflix subscription" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} required />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label={`Amount (${currency.symbol})`} type="number" step="0.01" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} error={errors.amount} required />
          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Category <span className="text-rose-500">*</span></label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={SELECT_CLS} required>
              {catOptions.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} error={errors.date} required />
          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Payment Method</label>
            <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className={SELECT_CLS}>
              {PAYMENT_METHODS.map((pm) => <option key={pm} value={pm}>{pm}</option>)}
            </select>
          </div>
        </div>

        <div className="flex flex-col space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description (Optional)</label>
          <textarea
            rows="3" placeholder="Add any extra notes or memo here..." value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all resize-none"
          />
        </div>

        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>{initialData ? 'Update Expense' : 'Save Expense'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default ExpenseModal;
