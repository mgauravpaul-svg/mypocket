import React, { useState, useMemo } from 'react';
import { 
  Wallet, 
  ArrowDownLeft, 
  ArrowUpRight, 
  PiggyBank, 
  Receipt, 
  Calendar, 
  Flame, 
  ChevronRight, 
  TrendingUp, 
  TrendingDown, 
  SlidersHorizontal,
  CreditCard,
  Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';
import { Transaction, UserProfile, MonthlyBudget, DateFilterType } from '../types';
import { formatINR, formatDate } from '../lib/formatters';

interface DashboardViewProps {
  user: UserProfile;
  transactions: Transaction[];
  budget: MonthlyBudget;
  onOpenAddIncome: () => void;
  onOpenAddExpense: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onViewAllTransactions: () => void;
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  transactions,
  budget,
  onOpenAddIncome,
  onOpenAddExpense,
  onSelectTransaction,
  onViewAllTransactions,
  onNavigateTab
}) => {
  const [dateFilter, setDateFilter] = useState<DateFilterType>('month');
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');
  const [showCustomRange, setShowCustomRange] = useState(false);

  // Filter transactions based on date filter
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    return transactions.filter(t => {
      const txDate = new Date(t.date);

      if (dateFilter === 'today') {
        return t.date === todayStr;
      }
      if (dateFilter === 'week') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        return txDate >= oneWeekAgo && txDate <= now;
      }
      if (dateFilter === 'month') {
        return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
      }
      if (dateFilter === 'prev_month') {
        const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return txDate.getMonth() === prevMonthDate.getMonth() && txDate.getFullYear() === prevMonthDate.getFullYear();
      }
      if (dateFilter === 'custom') {
        if (customStart && customEnd) {
          return t.date >= customStart && t.date <= customEnd;
        }
        return true;
      }
      return true;
    });
  }, [transactions, dateFilter, customStart, customEnd]);

  // Overall Financial Calculations
  const allTimeBalance = useMemo(() => {
    return transactions.reduce((acc, t) => {
      const amt = Number(t.amount) || 0;
      return t.type === 'income' ? acc + amt : acc - amt;
    }, 0);
  }, [transactions]);

  // Filtered period calculations
  const { totalIncome, totalExpenses, transactionCount, highestSpendingCategory } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    const catMap: Record<string, number> = {};

    filteredTransactions.forEach(t => {
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') {
        inc += amt;
      } else {
        exp += amt;
        const cat = t.category || 'Other Expenses';
        catMap[cat] = (catMap[cat] || 0) + amt;
      }
    });

    let topCat = 'None';
    let topCatAmt = 0;
    Object.entries(catMap).forEach(([cat, sum]) => {
      if (sum > topCatAmt) {
        topCatAmt = sum;
        topCat = cat;
      }
    });

    return {
      totalIncome: inc,
      totalExpenses: exp,
      transactionCount: filteredTransactions.length,
      highestSpendingCategory: { name: topCat, amount: topCatAmt }
    };
  }, [filteredTransactions]);

  // Monthly budget remaining
  const monthlySpendingLimit = budget.monthlyLimit || 15000;
  const remainingBudget = Math.max(0, monthlySpendingLimit - totalExpenses);
  const budgetUsagePercent = Math.min(100, Math.round((totalExpenses / monthlySpendingLimit) * 100));

  // Daily spending chart data (grouped by date)
  const dailySpendingData = useMemo(() => {
    const map: Record<string, { date: string; displayDate: string; income: number; expense: number }> = {};
    
    // Sort transactions chronologically
    const sorted = [...filteredTransactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    sorted.forEach(t => {
      const dayKey = t.date;
      if (!map[dayKey]) {
        const d = new Date(t.date);
        map[dayKey] = {
          date: dayKey,
          displayDate: `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}`,
          income: 0,
          expense: 0
        };
      }
      if (t.type === 'income') {
        map[dayKey].income += Number(t.amount);
      } else {
        map[dayKey].expense += Number(t.amount);
      }
    });

    return Object.values(map);
  }, [filteredTransactions]);

  // Monthly Comparison trend (Timeline progression covering Dec 2026 – Dec 2027)
  const monthlyTrendData = useMemo(() => {
    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const timeline = [
      { y: 2026, m: 12 },
      { y: 2027, m: 1 },
      { y: 2027, m: 2 },
      { y: 2027, m: 3 },
      { y: 2027, m: 4 },
      { y: 2027, m: 5 },
      { y: 2027, m: 6 },
      { y: 2027, m: 7 },
      { y: 2027, m: 8 },
      { y: 2027, m: 9 },
      { y: 2027, m: 10 },
      { y: 2027, m: 11 },
      { y: 2027, m: 12 },
    ];

    return timeline.map(({ y, m }) => {
      const mIncome = transactions
        .filter(t => {
          const td = new Date(t.date);
          return (td.getMonth() + 1) === m && td.getFullYear() === y && t.type === 'income';
        })
        .reduce((s, t) => s + Number(t.amount), 0);

      const mExpense = transactions
        .filter(t => {
          const td = new Date(t.date);
          return (td.getMonth() + 1) === m && td.getFullYear() === y && t.type === 'expense';
        })
        .reduce((s, t) => s + Number(t.amount), 0);

      const yrSuffix = y === 2026 ? "'26" : "'27";
      return {
        month: `${monthLabels[m - 1]} ${yrSuffix}`,
        income: mIncome,
        expense: mExpense
      };
    });
  }, [transactions]);

  // Recent 6 transactions
  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => new Date(b.date + 'T' + (b.time || '00:00')).getTime() - new Date(a.date + 'T' + (a.time || '00:00')).getTime())
      .slice(0, 6);
  }, [transactions]);

  return (
    <div className="space-y-6 pb-24 lg:pb-12 animate-in fade-in duration-200">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back, {user.fullName || 'Gaurav'}!
            </h1>
            <span className="text-2xl">👋</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Here is your live financial snapshot & spending health overview.
          </p>
        </div>

        {/* Date Filter Bar */}
        <div className="flex items-center space-x-1.5 p-1 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700/80 overflow-x-auto">
          {[
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: 'prev_month', label: 'Last Month' },
            { id: 'custom', label: 'Custom' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setDateFilter(item.id as DateFilterType);
                if (item.id === 'custom') setShowCustomRange(true);
                else setShowCustomRange(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                dateFilter === item.id
                  ? 'bg-slate-900 text-white dark:bg-emerald-500 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Date Range Picker */}
      {showCustomRange && (
        <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Select Date Span:</span>
          <div className="flex items-center space-x-2 text-xs">
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-xs font-medium"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-xs font-medium"
            />
          </div>
        </div>
      )}

      {/* 1. HERO TOTAL BALANCE CARD (Apple Wallet Inspired) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-8 shadow-2xl shadow-emerald-950/20 border border-slate-700/50">
        
        {/* Subtle decorative glow */}
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Wallet className="w-4 h-4" />
              <span>Total Available Balance</span>
            </div>
            
            <div className="text-4xl sm:text-5xl font-extrabold tracking-tight mt-2 flex items-baseline">
              <span>{formatINR(allTimeBalance, true)}</span>
            </div>

            <p className="text-xs text-slate-300 mt-2 font-medium flex items-center space-x-2">
              <span>Period Net Flow:</span>
              <span className={`font-bold ${totalIncome >= totalExpenses ? 'text-emerald-400' : 'text-rose-400'}`}>
                {totalIncome >= totalExpenses ? '+' : ''}{formatINR(totalIncome - totalExpenses, true)}
              </span>
            </p>
          </div>

          {/* Quick Action Buttons on Wallet Card */}
          <div className="flex items-center space-x-3 pt-2 md:pt-0">
            <button
              onClick={onOpenAddIncome}
              className="flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all"
            >
              <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
              <span>+ Add Income</span>
            </button>
            <button
              onClick={onOpenAddExpense}
              className="flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-white font-bold text-xs backdrop-blur-md border border-white/20 transition-all"
            >
              <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
              <span>- Add Expense</span>
            </button>
          </div>
        </div>

        {/* Card Sub-stats Bar */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Monthly Budget</span>
            <span className="font-bold text-white text-sm">{formatINR(monthlySpendingLimit)}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Remaining Budget</span>
            <span className="font-bold text-emerald-300 text-sm">{formatINR(remainingBudget)}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Highest Spending</span>
            <span className="font-bold text-rose-300 text-sm truncate block">{highestSpendingCategory.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Transactions</span>
            <span className="font-bold text-white text-sm">{transactionCount} Total</span>
          </div>
        </div>

      </div>

      {/* 2. FOUR CORE STAT CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Income Card */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Income
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatINR(totalIncome)}
          </div>
          <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-1 flex items-center space-x-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Cash in for period</span>
          </div>
        </div>

        {/* Expenses Card */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Expenses
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatINR(totalExpenses)}
          </div>
          <div className="text-[11px] font-medium text-rose-600 dark:text-rose-400 mt-1 flex items-center space-x-1">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Spent across categories</span>
          </div>
        </div>

        {/* Remaining Budget Card */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Budget Left
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatINR(remainingBudget)}
          </div>
          <div className="mt-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                budgetUsagePercent > 90 ? 'bg-rose-500' : budgetUsagePercent > 70 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${budgetUsagePercent}%` }}
            />
          </div>
        </div>

        {/* Transaction Count Card */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Activity
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
            {transactionCount}
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
            Logged entries in period
          </div>
        </div>

      </div>

      {/* 3. CHARTS ROW: INCOME VS EXPENSES & DAILY ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Monthly Spending Trend Bar Chart */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Monthly Cashflow Trend</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Income vs Expenditure comparison</p>
            </div>
            <div className="flex items-center space-x-3 text-xs font-medium">
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-md bg-emerald-500" />
                <span className="text-slate-600 dark:text-slate-300">Income</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-md bg-rose-500" />
                <span className="text-slate-600 dark:text-slate-300">Expenses</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(val) => `₹${val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}`} />
                <Tooltip 
                  formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Bar dataKey="expense" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Spending Pattern Area Chart */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Daily Spending Overview</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Day-by-day expenditure pattern</p>
            </div>
            {highestSpendingCategory.name !== 'None' && (
              <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200 dark:border-rose-900">
                Top: {highestSpendingCategory.name}
              </span>
            )}
          </div>

          <div className="h-64 w-full">
            {dailySpendingData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySpendingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorDailyExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                  <XAxis dataKey="displayDate" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                  <Tooltip 
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Daily Spend']}
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="expense" stroke="#f43f5e" strokeWidth={2.5} fillOpacity={1} fill="url(#colorDailyExpense)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                <span>No expense transactions for this period</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 4. RECENT TRANSACTIONS LEDGER */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Recent Transactions</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Click any transaction to view receipt details or edit</p>
          </div>
          <button
            onClick={onViewAllTransactions}
            className="flex items-center space-x-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No transactions found. Click the + button below to log your first income or expense!
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  onClick={() => onSelectTransaction(tx)}
                  className="py-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-2xl px-3 transition-colors group"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                      isIncome 
                        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' 
                        : 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                    }`}>
                      {isIncome ? (
                        <ArrowDownLeft className="w-5 h-5 stroke-[2.3]" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5 stroke-[2.3]" />
                      )}
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {isIncome ? tx.source : tx.whatPurchased || tx.whereSpent}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isIncome 
                          ? tx.reason 
                          : `${tx.whereSpent ? `${tx.whereSpent} • ` : ''}${tx.category}`}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className={`text-sm sm:text-base font-extrabold ${
                      isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}>
                      {isIncome ? '+' : '-'}{formatINR(tx.amount)}
                    </span>
                    <span className="block text-[10px] text-slate-400 mt-0.5">
                      {formatDate(tx.date)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
