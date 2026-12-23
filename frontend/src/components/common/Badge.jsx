import React from 'react';

const SIZES = { sm: 'px-2 py-0.5 text-[11px]', md: 'px-2.5 py-1 text-xs' };
const VARIANTS = {
  default: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  danger: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  info: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  purple: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
};

export const Badge = ({ children, variant = 'default', color, size = 'md', className = '' }) => (
  <span
    style={color ? { backgroundColor: `${color}15`, color, borderColor: `${color}30` } : undefined}
    className={`inline-flex items-center font-semibold rounded-full border ${SIZES[size]} ${color ? '' : VARIANTS[variant] || VARIANTS.default} ${className}`}
  >
    {children}
  </span>
);

export default Badge;
