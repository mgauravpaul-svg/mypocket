import React, { useState, useMemo } from 'react';
import { 
  PieChart as PieIcon, 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Flame, 
  Percent, 
  Layers, 
  ArrowRightLeft,
  Calendar
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';
import { Transaction, IncomeSource, ExpenseCategory } from '../types';
import { formatINR, formatDate } from '../lib/formatters';

interface AnalyticsViewProps {
  transactions: Transaction[];
  sources: IncomeSource[];
  categories: ExpenseCategory[];
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  transactions,
  sources,
  categories
}) => {
  const [activeSection, setActiveSection] = useState<'A' | 'B' | 'C'>('A');

  // Month comparison state for Section C: Starts from December 2026 vs January 2027
  const [compareMonth1, setCompareMonth1] = useState<number>(12); // Dec 2026
  const [compareYear1, setCompareYear1] = useState<number>(2026);
  const [compareMonth2, setCompareMonth2] = useState<number>(1);  // Jan 2027
  const [compareYear2, setCompareYear2] = useState<number>(2027);

  // SECTION A: Where am I spending the most?
  const categoryAnalysis = useMemo(() => {
    const expenseTxs = transactions.filter(t => t.type === 'expense');
    const totalExp = expenseTxs.reduce((sum, t) => sum + Number(t.amount), 0);

    const map: Record<string, { name: string; amount: number; percentage: number; color: string; count: number }> = {};

    categories.forEach(c => {
      map[c.name] = {
        name: c.name,
        amount: 0,
        percentage: 0,
        color: c.color || '#ef4444',
        count: 0
      };
    });

    expenseTxs.forEach(t => {
      const catName = t.category || 'Other Expenses';
      if (!map[catName]) {
        map[catName] = {
          name: catName,
          amount: 0,
          percentage: 0,
          color: '#64748b',
          count: 0
        };
      }
      map[catName].amount += Number(t.amount);
      map[catName].count += 1;
    });

    const list = Object.values(map)
      .map(item => ({
        ...item,
        percentage: totalExp > 0 ? Math.round((item.amount / totalExp) * 100) : 0
      }))
      .sort((a, b) => b.amount - a.amount);

    const highest = list.length > 0 && list[0].amount > 0 ? list[0] : null;

    return {
      list: list.filter(i => i.amount > 0),
      highest,
      totalExp
    };
  }, [transactions, categories]);

  // SECTION B: Where is my money coming from?
  const incomeAnalysis = useMemo(() => {
    const incomeTxs = transactions.filter(t => t.type === 'income');
    const totalInc = incomeTxs.reduce((sum, t) => sum + Number(t.amount), 0);

    const map: Record<string, { name: string; amount: number; percentage: number; color: string; count: number }> = {};

    sources.forEach(s => {
      map[s.name] = {
        name: s.name,
        amount: 0,
        percentage: 0,
        color: s.color || '#10b981',
        count: 0
      };
    });

    incomeTxs.forEach(t => {
      const sName = t.source || 'Someone Else';
      if (!map[sName]) {
        map[sName] = {
          name: sName,
          amount: 0,
          percentage: 0,
          color: '#64748b',
          count: 0
        };
      }
      map[sName].amount += Number(t.amount);
      map[sName].count += 1;
    });

    const list = Object.values(map)
      .map(item => ({
        ...item,
        percentage: totalInc > 0 ? Math.round((item.amount / totalInc) * 100) : 0
      }))
      .sort((a, b) => b.amount - a.amount);

    return {
      list: list.filter(i => i.amount > 0),
      totalInc
    };
  }, [transactions, sources]);

  // SECTION C: Month vs Month Comparison
  const monthComparison = useMemo(() => {
    const getMonthStats = (m: number, y: number) => {
      const txs = transactions.filter(t => {
        const d = new Date(t.date);
        return (d.getMonth() + 1) === m && d.getFullYear() === y;
      });
      const inc = txs.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
      const exp = txs.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
      return {
        income: inc,
        expense: exp,
        balance: inc - exp,
        savingsRate: inc > 0 ? Math.round(((inc - exp) / inc) * 100) : 0,
        count: txs.length
      };
    };

    const stats1 = getMonthStats(compareMonth1, compareYear1);
    const stats2 = getMonthStats(compareMonth2, compareYear2);

    const expenseDiff = stats2.expense - stats1.expense;
    const expensePctChange = stats1.expense > 0 ? Math.round((expenseDiff / stats1.expense) * 100) : (stats2.expense > 0 ? 100 : 0);
    const spendingIncreased = expenseDiff > 0;

    const incomeDiff = stats2.income - stats1.income;
    const incomePctChange = stats1.income > 0 ? Math.round((incomeDiff / stats1.income) * 100) : (stats2.income > 0 ? 100 : 0);

    return {
      m1Name: `${MONTH_NAMES[compareMonth1 - 1]} ${compareYear1}`,
      m2Name: `${MONTH_NAMES[compareMonth2 - 1]} ${compareYear2}`,
      stats1,
      stats2,
      expenseDiff,
      expensePctChange,
      spendingIncreased,
      incomeDiff,
      incomePctChange
    };
  }, [transactions, compareMonth1, compareYear1, compareMonth2, compareYear2]);

  return (
    <div className="space-y-6 pb-24 lg:pb-12 animate-in fade-in duration-200">
      
      {/* Title & Section Selector Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Financial Analytics & Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Deep insights into spending categories, family income sources & cashflow trends.
          </p>
        </div>

        {/* 3 Section Selector Pills */}
        <div className="flex items-center space-x-1.5 p-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
          <button
            onClick={() => setActiveSection('A')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeSection === 'A'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            A. Spending Breakdown
          </button>
          <button
            onClick={() => setActiveSection('B')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeSection === 'B'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            B. Income Sources
          </button>
          <button
            onClick={() => setActiveSection('C')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeSection === 'C'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            C. Cashflow & Compare
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION A: WHERE AM I SPENDING THE MOST?                 */}
      {/* ======================================================== */}
      {activeSection === 'A' && (
        <div className="space-y-6 animate-in fade-in">
          
          {/* Highest Category Banner */}
          {categoryAnalysis.highest ? (
            <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-500 via-rose-600 to-amber-600 text-white shadow-xl shadow-rose-900/15 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-100 flex items-center space-x-1.5">
                  <Flame className="w-4 h-4 fill-white" />
                  <span>Automatically Identified Highest Spending Category</span>
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold mt-1">
                  {categoryAnalysis.highest.name}
                </div>
                <p className="text-xs text-rose-100 mt-1">
                  Consumes {categoryAnalysis.highest.percentage}% of your total expenditure ({formatINR(categoryAnalysis.highest.amount)})
                </p>
              </div>

              <div className="px-5 py-3 rounded-2xl bg-white/20 backdrop-blur-md border border-white/20 text-center">
                <span className="block text-[11px] font-semibold text-rose-100">Category Share</span>
                <span className="text-2xl font-black text-white">{categoryAnalysis.highest.percentage}%</span>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-3xl bg-slate-100 dark:bg-slate-800 text-center text-slate-500 text-xs">
              No expenses recorded yet to determine highest spending category.
            </div>
          )}

          {/* Charts Row: Pie Chart & Category Bar Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Pie Chart */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Expense Distribution Pie</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Percentage share per spending category</p>

              <div className="h-64 w-full flex items-center justify-center">
                {categoryAnalysis.list.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryAnalysis.list}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="amount"
                      >
                        {categoryAnalysis.list.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Spent']}
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <span className="text-xs text-slate-400">No expense records</span>
                )}
              </div>
            </div>

            {/* Horizontal Bar Chart */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Category Comparison Bar</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Total amount spent in each category</p>

              <div className="h-64 w-full">
                {categoryAnalysis.list.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={categoryAnalysis.list.slice(0, 6)}
                      margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.15} />
                      <XAxis type="number" stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `₹${v}`} />
                      <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={10} width={90} tickLine={false} />
                      <Tooltip 
                        formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Spent']}
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                      />
                      <Bar dataKey="amount" fill="#f43f5e" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No expense records
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Itemized Category Breakdown List */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4">
              Detailed Category Expenditure Breakdown
            </h3>

            <div className="space-y-4">
              {categoryAnalysis.list.map((cat) => (
                <div key={cat.name} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-1.5 text-xs font-bold">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="text-slate-800 dark:text-slate-200">{cat.name}</span>
                      <span className="text-[10px] font-normal text-slate-500">({cat.count} purchases)</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-900 dark:text-white font-extrabold">{formatINR(cat.amount)}</span>
                      <span className="ml-2 text-[11px] text-rose-600 dark:text-rose-400 font-bold">{cat.percentage}%</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* SECTION B: WHERE IS MY MONEY COMING FROM?                */}
      {/* ======================================================== */}
      {activeSection === 'B' && (
        <div className="space-y-6 animate-in fade-in">
          
          {/* Hero Source Contribution Card */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white shadow-xl shadow-teal-900/15 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                Income Source Analytics
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1">
                Family & Personal Benefactors
              </div>
              <p className="text-xs text-emerald-100 mt-1">
                Total money received across all active sources: {formatINR(incomeAnalysis.totalInc, true)}
              </p>
            </div>

            <div className="px-5 py-3 rounded-2xl bg-white/20 backdrop-blur-md border border-white/20 text-center">
              <span className="block text-[11px] font-semibold text-emerald-100">Primary Source</span>
              <span className="text-lg font-black text-white">{incomeAnalysis.list[0]?.name || 'Daddy'}</span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Pie Chart */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Income Percentage Contribution</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Share received from Daddy, Mummy, Akka & others</p>

              <div className="h-64 w-full flex items-center justify-center">
                {incomeAnalysis.list.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={incomeAnalysis.list}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="amount"
                      >
                        {incomeAnalysis.list.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Received']}
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <span className="text-xs text-slate-400">No income records</span>
                )}
              </div>
            </div>

            {/* Bar Chart for Income Sources */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Total Received per Person</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Cumulative amount from each source</p>

              <div className="h-64 w-full">
                {incomeAnalysis.list.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={incomeAnalysis.list}
                      margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.15} />
                      <XAxis type="number" stroke="#94a3b8" fontSize={10} tickFormatter={(v) => `₹${v}`} />
                      <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={10} width={90} tickLine={false} />
                      <Tooltip 
                        formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Received']}
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                      />
                      <Bar dataKey="amount" fill="#10b981" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    No income records
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Source Comparison Table */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-4">
              Individual Benefactor Contribution Summary
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {incomeAnalysis.list.map((s) => (
                <div key={s.name} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{s.name}</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                      {s.percentage}%
                    </span>
                  </div>
                  <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    {formatINR(s.amount)}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Received {s.count} times
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* SECTION C: WHERE IS MY MONEY GOING?                      */}
      {/* Comprehensive Cashflow & Month-over-Month Comparison    */}
      {/* ======================================================== */}
      {activeSection === 'C' && (
        <div className="space-y-6 animate-in fade-in">
          
          {/* Month Comparison Controls Box */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <div className="flex items-center space-x-2 mb-3">
              <ArrowRightLeft className="w-5 h-5 text-blue-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Spending Comparison (e.g. Month 1 vs Month 2)
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Select any two calendar months to analyze how your expenditure and savings evolved.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
              
              {/* Month 1 Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Base Period (Month 1)
                </label>
                <select
                  value={`${compareYear1}-${compareMonth1}`}
                  onChange={(e) => {
                    const [y, m] = e.target.value.split('-').map(Number);
                    setCompareYear1(y);
                    setCompareMonth1(m);
                  }}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="2026-12">December 2026</option>
                  <option value="2027-1">January 2027</option>
                  <option value="2027-2">February 2027</option>
                  <option value="2027-3">March 2027</option>
                  <option value="2027-4">April 2027</option>
                  <option value="2027-5">May 2027</option>
                  <option value="2027-6">June 2027</option>
                  <option value="2027-7">July 2027</option>
                  <option value="2027-8">August 2027</option>
                  <option value="2027-9">September 2027</option>
                  <option value="2027-10">October 2027</option>
                  <option value="2027-11">November 2027</option>
                  <option value="2027-12">December 2027</option>
                </select>
              </div>

              {/* Month 2 Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Compared Period (Month 2)
                </label>
                <select
                  value={`${compareYear2}-${compareMonth2}`}
                  onChange={(e) => {
                    const [y, m] = e.target.value.split('-').map(Number);
                    setCompareYear2(y);
                    setCompareMonth2(m);
                  }}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="2026-12">December 2026</option>
                  <option value="2027-1">January 2027</option>
                  <option value="2027-2">February 2027</option>
                  <option value="2027-3">March 2027</option>
                  <option value="2027-4">April 2027</option>
                  <option value="2027-5">May 2027</option>
                  <option value="2027-6">June 2027</option>
                  <option value="2027-7">July 2027</option>
                  <option value="2027-8">August 2027</option>
                  <option value="2027-9">September 2027</option>
                  <option value="2027-10">October 2027</option>
                  <option value="2027-11">November 2027</option>
                  <option value="2027-12">December 2027</option>
                </select>
              </div>

            </div>

            {/* AUTOMATED INCREASE / DECREASE HIGHLIGHT CALLOUT */}
            <div className={`mt-5 p-5 rounded-2xl border ${
              monthComparison.spendingIncreased
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
            }`}>
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white ${
                  monthComparison.spendingIncreased ? 'bg-rose-600' : 'bg-emerald-600'
                }`}>
                  {monthComparison.spendingIncreased ? (
                    <TrendingUp className="w-5 h-5 stroke-[2.5]" />
                  ) : (
                    <TrendingDown className="w-5 h-5 stroke-[2.5]" />
                  )}
                </div>

                <div>
                  <h4 className="text-sm font-extrabold">
                    {monthComparison.spendingIncreased
                      ? `Spending Increased by ${Math.abs(monthComparison.expensePctChange)}% in ${monthComparison.m2Name}`
                      : `Spending Decreased by ${Math.abs(monthComparison.expensePctChange)}% in ${monthComparison.m2Name}`}
                  </h4>
                  <p className="text-xs opacity-90 mt-0.5">
                    You spent {formatINR(Math.abs(monthComparison.expenseDiff))} {monthComparison.spendingIncreased ? 'more' : 'less'} in {monthComparison.m2Name} ({formatINR(monthComparison.stats2.expense)}) compared to {monthComparison.m1Name} ({formatINR(monthComparison.stats1.expense)}).
                  </p>
                </div>
              </div>
            </div>

            {/* Side by side comparison metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
              
              {/* Period 1 Card */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                  {monthComparison.m1Name} Summary
                </h4>
                <div className="flex justify-between text-xs pt-1">
                  <span className="text-slate-500">Income:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(monthComparison.stats1.income)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Expenses:</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400">{formatINR(monthComparison.stats1.expense)}</span>
                </div>
                <div className="flex justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-700">
                  <span className="text-slate-700 dark:text-slate-300 font-bold">Net Balance:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{formatINR(monthComparison.stats1.balance)}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Savings Rate: {monthComparison.stats1.savingsRate}%
                </div>
              </div>

              {/* Period 2 Card */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                  {monthComparison.m2Name} Summary
                </h4>
                <div className="flex justify-between text-xs pt-1">
                  <span className="text-slate-500">Income:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(monthComparison.stats2.income)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Expenses:</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400">{formatINR(monthComparison.stats2.expense)}</span>
                </div>
                <div className="flex justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-700">
                  <span className="text-slate-700 dark:text-slate-300 font-bold">Net Balance:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{formatINR(monthComparison.stats2.balance)}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Savings Rate: {monthComparison.stats2.savingsRate}%
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
