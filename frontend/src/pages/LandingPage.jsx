import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Logo from '../components/common/Logo';
import Footer from '../components/layout/Footer';
import {
  HiOutlineSparkles, HiOutlineArrowTrendingUp, HiOutlineChartPie, HiOutlineShieldCheck,
  HiOutlineDocumentArrowDown, HiOutlineArrowsRightLeft, HiOutlineSun, HiOutlineMoon,
  HiOutlineArrowRight, HiOutlineCheck,
} from 'react-icons/hi2';

const FEATURES = [
  { Icon: HiOutlineArrowsRightLeft, cls: 'bg-brand-500/10 text-brand-600 dark:text-brand-400', title: 'Unified Ledger System', desc: 'Log both incoming earnings and outgoing expenses in one harmonized ledger with instant search, category filtering, and payment method tags.' },
  { Icon: HiOutlineChartPie, cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', title: 'Category-Wise Smart Budgets', desc: 'Set monthly limits for Food, Shopping, Bills, and custom categories. Receive immediate visual warnings when approaching or surpassing thresholds.' },
  { Icon: HiOutlineArrowTrendingUp, cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', title: 'Interactive Analytics with Recharts', desc: 'Visualize income vs expenses, rolling 12-month savings trajectories, and category donut distributions with smooth interactive tooltips.' },
  { Icon: HiOutlineDocumentArrowDown, cls: 'bg-purple-500/10 text-purple-600 dark:text-purple-400', title: 'Instant CSV & Print Reports', desc: 'Export your entire financial history with one click into standard CSV spreadsheets or generate print-ready clean financial statements.' },
  { Icon: HiOutlineShieldCheck, cls: 'bg-blue-500/10 text-blue-600 dark:text-blue-400', title: 'Secure JWT & Data Isolation', desc: "Every user's records are strictly isolated at the database level with salted bcrypt password hashing and token-based API verification." },
  { Icon: HiOutlineSparkles, cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', title: 'Custom Categories & Currencies', desc: 'Define your own categories with custom icons and color palettes. Seamlessly switch between ₹ INR, $ USD, € EUR, £ GBP, and more.' },
];

const TESTIMONIALS = [
  { initials: 'AK', cls: 'bg-brand-500/20 text-brand-500', name: 'Ananya Kapoor', role: 'Software Engineer', quote: 'SpendFlow replaced my messy Excel sheets. The category budget progress bars give me an instant heads-up before I overspend on dining out.' },
  { initials: 'RS', cls: 'bg-emerald-500/20 text-emerald-500', name: 'Rohan Sharma', role: 'Freelance Designer', quote: 'Being able to track freelance income against project expenses in a unified transaction table with CSV export makes tax time a breeze.' },
  { initials: 'PV', cls: 'bg-purple-500/20 text-purple-500', name: 'Priya Verma', role: 'Product Manager', quote: 'The Recharts visualizations and dark mode are gorgeous. Clean, responsive, and blazing fast on both my phone and desktop.' },
];

const PREVIEW_STATS = [
  ['Total Income', '₹75,000', 'text-emerald-500'],
  ['Total Expenses', '₹28,450', 'text-rose-500'],
  ['Net Balance', '₹46,550', 'text-brand-500'],
  ['Savings Rate', '62%', 'text-purple-500'],
];

const VALUE_PROPS = ['100% Privacy Isolated', 'Real-Time Budget Warnings', 'One-Click CSV Export', 'Multi-Currency Support'];

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 transition-colors duration-200 selection:bg-brand-500 selection:text-white">
      <nav className="sticky top-0 z-50 glass-header px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo size="md" to="/" />
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            {[['#features', 'Features'], ['#analytics', 'Analytics'], ['#budgets', 'Budgets'], ['#testimonials', 'Reviews']].map(([href, label]) => (
              <a key={href} href={href} className="hover:text-brand-500 transition-colors">{label}</a>
            ))}
          </div>
          <div className="flex items-center space-x-3">
            <button onClick={toggleTheme} className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              {isDark ? <HiOutlineSun className="w-5 h-5 text-amber-400" /> : <HiOutlineMoon className="w-5 h-5 text-slate-600" />}
            </button>
            {isAuthenticated ? (
              <Link to="/dashboard" className="px-4 py-2 text-sm font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-glow transition-all">Go to Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-600 transition-colors">Log In</Link>
                <Link to="/register" className="px-4 py-2 text-sm font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-glow hover:scale-105 active:scale-95 transition-all">Get Started Free</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-32 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand-600/20 to-purple-600/20 blur-[130px] rounded-full pointer-events-none -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider mb-6 animate-fade-in">
            <HiOutlineSparkles className="w-4 h-4" /><span>Next-Generation Personal Finance SaaS</span>
          </div>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-heading max-w-4xl mx-auto leading-[1.1]">
            Master Your Money with <span className="gradient-text">Precision & Clarity.</span>
          </h1>
          <p className="mt-6 text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Track daily expenses, record multiple income streams, establish category budgets, and unlock deep financial analytics with zero spreadsheet hassle.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/register" className="w-full sm:w-auto px-8 py-4 text-base font-bold rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-glow hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-center space-x-2">
              <span>Start Tracking for Free</span><HiOutlineArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="w-full sm:w-auto px-8 py-4 text-base font-bold rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200">
              Sign In to Account
            </Link>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            {VALUE_PROPS.map((prop) => (
              <span key={prop} className="flex items-center space-x-2"><HiOutlineCheck className="w-4 h-4 text-emerald-500" /><span>{prop}</span></span>
            ))}
          </div>

          <div className="mt-16 relative rounded-3xl p-2 sm:p-4 bg-gradient-to-b from-slate-200/50 to-slate-100/20 dark:from-slate-800/60 dark:to-slate-900/40 border border-slate-200/80 dark:border-slate-700/80 shadow-2xl max-w-5xl mx-auto">
            <div className="glass-card rounded-2xl p-6 text-left overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500" /><div className="w-3 h-3 rounded-full bg-amber-500" /><div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="ml-2 text-xs font-bold text-slate-400">SpendFlow SaaS Dashboard</span>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">Live Preview</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                {PREVIEW_STATS.map(([label, val, cls]) => (
                  <div key={label} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">{label}</span>
                    <p className={`text-xl sm:text-2xl font-extrabold mt-1 font-heading ${cls}`}>{val}</p>
                  </div>
                ))}
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                <span className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  <span>Interactive financial reports ready for your custom entries</span>
                </span>
                <Link to="/register" className="text-brand-500 font-bold hover:underline">Create your ledger →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 sm:py-28 border-t border-slate-200 dark:border-slate-800/80 bg-white/40 dark:bg-[#0E131F]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-brand-500 uppercase tracking-widest">Comprehensive Toolkit</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-heading mt-2">Everything You Need to Build Lasting Financial Health</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-3 text-sm sm:text-base">Built using standard MERN architecture with high-security JWT token isolation and clean RESTful design.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURES.map(({ Icon, cls, title, desc }) => (
              <div key={title} className="glass-card rounded-2xl p-6 sm:p-8 hover:-translate-y-1 transition-all duration-300">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${cls}`}><Icon className="w-6 h-6" /></div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-brand-500 uppercase tracking-widest">User Stories</span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading mt-2">Loved by Freelancers, Professionals & Families</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="glass-card rounded-2xl p-6 space-y-4">
                <p className="text-sm text-slate-600 dark:text-slate-300 italic">"{t.quote}"</p>
                <div className="flex items-center space-x-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className={`w-9 h-9 rounded-full font-bold flex items-center justify-center text-xs ${t.cls}`}>{t.initials}</div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{t.name}</p>
                    <p className="text-[11px] text-slate-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="rounded-3xl p-8 sm:p-14 bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-700 text-white text-center shadow-2xl relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <h2 className="text-3xl sm:text-4xl font-extrabold font-heading">Ready to Take Total Control of Your Finances?</h2>
              <p className="text-sm sm:text-base text-indigo-100 font-normal">Join now and experience modern, stress-free money management.</p>
              <div className="pt-2">
                <Link to="/register" className="inline-flex items-center space-x-2 px-8 py-4 rounded-2xl bg-white text-brand-700 font-bold hover:bg-slate-100 shadow-xl hover:scale-105 active:scale-95 transition-all text-sm sm:text-base">
                  <span>Create Free Account</span><HiOutlineArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
