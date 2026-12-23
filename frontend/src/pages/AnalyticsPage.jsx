import React, { useState, useEffect, useCallback } from 'react';
import { analyticsService } from '../services/api';
import { useCurrency } from '../context/CurrencyContext';
import { useToast } from '../context/ToastContext';
import { printFinancialReport } from '../utils/exportUtils';
import Button from '../components/common/Button';
import StatCard from '../components/common/StatCard';
import IncomeVsExpenseChart from '../components/dashboard/IncomeVsExpenseChart';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import { SkeletonCard, SkeletonChart } from '../components/common/SkeletonLoader';
import {
  HiOutlinePrinter, HiOutlineSparkles, HiOutlineArrowTrendingUp, HiOutlineArrowTrendingDown,
  HiOutlineScale, HiOutlineExclamationTriangle, HiOutlineCheckCircle,
} from 'react-icons/hi2';

const PERIODS = [
  ['today', 'Today'],
  ['this_week', 'This Week'],
  ['this_month', 'This Month'],
  ['this_year', 'This Year'],
  ['custom', 'Custom Range'],
];

const INSIGHT_COLORS = {
  danger: 'text-rose-500 bg-rose-500/10',
  warning: 'text-amber-500 bg-amber-500/10',
  success: 'text-emerald-500 bg-emerald-500/10',
  info: 'text-brand-500 bg-brand-500/10',
};

export const AnalyticsPage = () => {
  const { formatCurrency } = useCurrency();
  const { showToast } = useToast();

  const [period, setPeriod] = useState('this_month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ summary: null, monthly: [], category: [], categoryTotal: 0, insights: null });

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const q = { period, startDate: period === 'custom' ? startDate : undefined, endDate: period === 'custom' ? endDate : undefined };
      const [summaryRes, monthlyRes, catRes, insightsRes] = await Promise.all([
        analyticsService.getSummary(q),
        analyticsService.getMonthlyAnalytics(q),
        analyticsService.getCategoryAnalytics(q),
        analyticsService.getInsights(),
      ]);
      setData({
        summary: summaryRes.success ? summaryRes.data : null,
        monthly: monthlyRes.success ? monthlyRes.data : [],
        category: catRes.success ? catRes.data : [],
        categoryTotal: catRes.success ? catRes.totalExpense || 0 : 0,
        insights: insightsRes.success ? insightsRes.data : null,
      });
    } catch {
      showToast('Failed to load financial analytics', 'error');
    } finally {
      setLoading(false);
    }
  }, [period, startDate, endDate, showToast]);

  useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

  const { summary, insights } = data;
  const kpis = [
    { title: 'Period Income', amount: summary?.totalIncome || 0, icon: <HiOutlineArrowTrendingUp className="w-6 h-6" />, color: 'bg-emerald-500/10 text-emerald-500', subtitle: `${summary?.incomeCount || 0} deposits` },
    { title: 'Period Expenses', amount: summary?.totalExpenses || 0, icon: <HiOutlineArrowTrendingDown className="w-6 h-6" />, color: 'bg-rose-500/10 text-rose-500', subtitle: `${summary?.expenseCount || 0} expenses` },
    { title: 'Net Savings', amount: summary?.totalBalance || 0, icon: <HiOutlineScale className="w-6 h-6" />, color: 'bg-brand-500/10 text-brand-500', subtitle: `Savings Rate: ${summary?.savingsRate || 0}%` },
    {
      title: 'Top Spending Category',
      amount: summary?.highestSpendingCategory?.category || 'None',
      isCurrency: false,
      icon: <HiOutlineSparkles className="w-6 h-6" />,
      color: 'bg-purple-500/10 text-purple-500',
      subtitle: summary?.highestSpendingCategory?.amount ? `Total: ${formatCurrency(summary.highestSpendingCategory.amount)}` : 'No expenses',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">Financial Analytics & Reports</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">Deep dive into your cash flow patterns, category spending, and savings trajectories</p>
        </div>
        <Button variant="outline" size="sm" onClick={printFinancialReport} icon={<HiOutlinePrinter className="w-4 h-4" />}>Print Report</Button>
      </div>

      <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
          {PERIODS.map(([val, label]) => (
            <button key={val} onClick={() => setPeriod(val)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${period === val ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>
              {label}
            </button>
          ))}
        </div>
        {period === 'custom' && (
          <div className="flex items-center space-x-2 text-xs">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 px-2.5 py-1.5 text-slate-800 dark:text-slate-200" />
            <span className="text-slate-400">to</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 px-2.5 py-1.5 text-slate-800 dark:text-slate-200" />
            <Button size="sm" onClick={fetchAnalytics}>Apply</Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {loading ? [0, 1, 2, 3].map((i) => <SkeletonCard key={i} />) : kpis.map((k) => (
          <StatCard key={k.title} title={k.title} amount={k.amount} isCurrency={k.isCurrency ?? true} icon={k.icon} iconBgColor={k.color} subtitle={k.subtitle} />
        ))}
      </div>

      {insights?.insights?.length > 0 && (
        <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400"><HiOutlineSparkles className="w-5 h-5" /></div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">Smart Financial Insights</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Daily averages and spending health observations</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Daily Average Spend (This Month)</span>
              <p className="text-xl font-extrabold text-slate-900 dark:text-white font-heading mt-1">
                {formatCurrency(insights.dailyAverage)}<span className="text-xs font-normal text-slate-400 ml-1">/ day</span>
              </p>
            </div>
            {insights.insights.map((ins, i) => (
              <div key={i} className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 space-y-1">
                <div className="flex items-center space-x-2">
                  <span className={`p-1 rounded-md ${INSIGHT_COLORS[ins.type] || INSIGHT_COLORS.info}`}>
                    {ins.type === 'danger' || ins.type === 'warning' ? <HiOutlineExclamationTriangle className="w-4 h-4" /> : <HiOutlineCheckCircle className="w-4 h-4" />}
                  </span>
                  <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">{ins.title}</h5>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{ins.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {loading ? (
          <><div className="lg:col-span-2"><SkeletonChart /></div><div><SkeletonChart /></div></>
        ) : (
          <>
            <div className="lg:col-span-2"><IncomeVsExpenseChart data={data.monthly} /></div>
            <div><CategoryPieChart data={data.category} totalExpense={data.categoryTotal} title="Category Spending Distribution" /></div>
          </>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPage;
