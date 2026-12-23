import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import CategoryIcon from '../common/CategoryIcon';

const ICONS = ['utensils', 'shopping-bag', 'car', 'file-text', 'film', 'activity', 'book-open', 'map-pin', 'briefcase', 'laptop', 'trending-up', 'heart', 'home', 'tag'];
const COLORS = ['#6366f1', '#ef4444', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#6b7280'];

export const CategoryModal = ({ isOpen, onClose, onSubmit, initialData = null, isLoading = false }) => {
  const [form, setForm] = useState({ name: '', icon: 'tag', color: '#6366f1' });
  const [error, setError] = useState('');

  useEffect(() => {
    setForm({ name: initialData?.name || '', icon: initialData?.icon || 'tag', color: initialData?.color || '#6366f1' });
    setError('');
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Category name is required');
    onSubmit(form);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Category' : 'Create Custom Category'} subtitle="Organize your expenses and budgets with custom categories" maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Category Name" placeholder="e.g. Fitness, Subscriptions, Pet Care" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={error} required />

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Icon</label>
          <div className="grid grid-cols-7 gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
            {ICONS.map((ic) => (
              <button
                key={ic} type="button" onClick={() => setForm({ ...form, icon: ic })}
                className={`p-2.5 rounded-lg flex items-center justify-center transition-all ${form.icon === ic ? 'bg-brand-600 text-white shadow-sm scale-105' : 'text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
              >
                <CategoryIcon icon={ic} className="w-5 h-5" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Select Color Tag</label>
          <div className="flex flex-wrap gap-2.5 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
            {COLORS.map((clr) => (
              <button
                key={clr} type="button" onClick={() => setForm({ ...form, color: clr })} style={{ backgroundColor: clr }}
                className={`w-7 h-7 rounded-full transition-transform ${form.color === clr ? 'ring-2 ring-offset-2 ring-brand-500 scale-110' : 'hover:scale-105'}`}
              />
            ))}
          </div>
        </div>

        <div className="p-3 bg-slate-100 dark:bg-slate-800/60 rounded-xl flex items-center justify-between text-xs">
          <span className="text-slate-500">Live Preview:</span>
          <span
            style={{ backgroundColor: `${form.color}20`, color: form.color, borderColor: `${form.color}40` }}
            className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border font-semibold"
          >
            <CategoryIcon icon={form.icon} className="w-3.5 h-3.5" />
            <span>{form.name || 'Category Preview'}</span>
          </span>
        </div>

        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>{initialData ? 'Update Category' : 'Create Category'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default CategoryModal;
