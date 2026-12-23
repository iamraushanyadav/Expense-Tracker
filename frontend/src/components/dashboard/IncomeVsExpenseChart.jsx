import React, { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useCurrency } from '../../context/CurrencyContext';

export const IncomeVsExpenseChart = ({ data = [] }) => {
  const { formatCurrency } = useCurrency();
  const [chartType, setChartType] = useState('bar');
  const hasData = data.some((i) => i.income > 0 || i.expense > 0);
  const Chart = chartType === 'bar' ? BarChart : AreaChart;

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass-card p-3 rounded-xl shadow-xl text-xs border border-slate-200 dark:border-slate-800 space-y-1">
        <p className="font-bold text-slate-800 dark:text-slate-100">{label}</p>
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center justify-between space-x-4">
            <span className="flex items-center space-x-1.5" style={{ color: entry.color }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="capitalize">{entry.name}:</span>
            </span>
            <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(entry.value)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6 transition-all">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-heading">Income vs Expenses Trend</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Monthly cash flow and net savings overview</p>
        </div>
        <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-xs font-semibold">
          {['bar', 'area'].map((t) => (
            <button
              key={t} onClick={() => setChartType(t)}
              className={`px-3 py-1.5 rounded-lg transition-all capitalize ${chartType === t ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
            >
              {t === 'bar' ? 'Bars' : 'Area'}
            </button>
          ))}
        </div>
      </div>

      {!hasData ? (
        <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500">
          <p className="text-sm font-medium">No income or expense records found for this period</p>
          <p className="text-xs mt-1">Add your first transaction to see monthly analytics</p>
        </div>
      ) : (
        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <Chart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              {chartType === 'area' && (
                <defs>
                  {[['incomeGrad', '#10b981'], ['expenseGrad', '#f43f5e']].map(([id, color]) => (
                    <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
              )}
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.15)" vertical={false} />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} iconType="circle" />
              {chartType === 'bar' ? (
                <>
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="expense" name="Expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </>
              ) : (
                <>
                  <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#incomeGrad)" />
                  <Area type="monotone" dataKey="expense" name="Expense" stroke="#f43f5e" strokeWidth={2.5} fillOpacity={1} fill="url(#expenseGrad)" />
                </>
              )}
            </Chart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default IncomeVsExpenseChart;
