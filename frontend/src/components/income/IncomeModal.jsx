import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { useCurrency } from '../../context/CurrencyContext';
import { INCOME_SOURCES } from '../../utils/formatters';

const today = () => new Date().toISOString().split('T')[0];

export const IncomeModal = ({ isOpen, onClose, onSubmit, initialData = null, isLoading = false }) => {
  const { currency } = useCurrency();
  const [form, setForm] = useState({ source: 'Salary', amount: '', date: today(), description: '' });
  const [customSource, setCustomSource] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const src = initialData?.source || 'Salary';
    const isPreset = INCOME_SOURCES.slice(0, -1).includes(src);
    setForm({
      source: isPreset ? src : 'Other',
      amount: initialData?.amount || '',
      date: initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : today(),
      description: initialData?.description || '',
    });
    setCustomSource(isPreset || !initialData ? '' : src);
    setErrors({});
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalSource = (form.source === 'Other' ? customSource : form.source).trim();
    const errs = {};
    if (!finalSource) errs.source = 'Income source is required';
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Amount must be greater than 0';
    if (!form.date) errs.date = 'Date is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit({ ...form, source: finalSource, amount: Number(form.amount) });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Income Record' : 'Record New Income'} subtitle="Log your incoming cash flow and earnings" maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Income Source <span className="text-rose-500">*</span></label>
          <select
            value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {INCOME_SOURCES.map((src) => <option key={src} value={src}>{src}</option>)}
          </select>
          {form.source === 'Other' && (
            <Input placeholder="Specify income source name..." value={customSource} onChange={(e) => setCustomSource(e.target.value)} error={errors.source} />
          )}
        </div>

        <Input label={`Amount (${currency.symbol})`} type="number" step="0.01" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} error={errors.amount} required />
        <Input label="Date Received" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} error={errors.date} required />

        <div className="flex flex-col space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description (Optional)</label>
          <textarea
            rows="3" placeholder="Add any details or reference number..." value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none"
          />
        </div>

        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" variant="success" isLoading={isLoading}>{initialData ? 'Update Income' : 'Save Income'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default IncomeModal;
