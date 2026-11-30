import React, { useState, useMemo } from 'react';
import { 
  WalletCards, 
  AlertTriangle, 
  CheckCircle, 
  Sliders, 
  Plus, 
  TrendingUp, 
  Save, 
  BellRing,
  ShieldAlert,
  Calendar,
  Sparkles
} from 'lucide-react';
import { MonthlyBudget, ExpenseCategory, Transaction } from '../types';
import { formatINR } from '../lib/formatters';

interface BudgetViewProps {
  budget: MonthlyBudget;
  categories: ExpenseCategory[];
  transactions: Transaction[];
  onSaveBudget: (budget: MonthlyBudget) => void;
  onUpdateCategoryLimit: (categoryId: string, limit: number | undefined) => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({
  budget,
  categories,
  transactions,
  onSaveBudget,
  onUpdateCategoryLimit
}) => {
  const [editingLimit, setEditingLimit] = useState<string>(budget.monthlyLimit.toString());
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Target Budget Month & Year: Starts from December 2026 through December 2027
  const [activeBudgetMonth, setActiveBudgetMonth] = useState<number>(12);
  const [activeBudgetYear, setActiveBudgetYear] = useState<number>(2026);

  const daysInSelectedMonth = new Date(activeBudgetYear, activeBudgetMonth, 0).getDate();
  const daysPassed = 15; // Mid-month reference for past/projected calculations

  const thisMonthExpenses = useMemo(() => {
    return transactions.filter(t => {
      const d = new Date(t.date);
      return (d.getMonth() + 1) === activeBudgetMonth && d.getFullYear() === activeBudgetYear && t.type === 'expense';
    });
  }, [transactions, activeBudgetMonth, activeBudgetYear]);

  const totalSpentThisMonth = useMemo(() => {
    return thisMonthExpenses.reduce((sum, t) => sum + Number(t.amount), 0);
  }, [thisMonthExpenses]);

  const monthlyLimit = budget.monthlyLimit || 15000;
  const remainingBudget = monthlyLimit - totalSpentThisMonth;
  const percentageConsumed = Math.round((totalSpentThisMonth / monthlyLimit) * 100);
  const dailyAverageSpending = Math.round(totalSpentThisMonth / daysPassed);
  const projectedMonthlySpending = dailyAverageSpending * daysInSelectedMonth;
  const remainingDailyAllowance = Math.max(0, Math.round(remainingBudget / Math.max(1, daysInSelectedMonth - daysPassed + 1)));

  // Spending per category this month
  const categorySpending = useMemo(() => {
    const map: Record<string, number> = {};
    thisMonthExpenses.forEach(t => {
      const cat = t.category || 'Other Expenses';
      map[cat] = (map[cat] || 0) + Number(t.amount);
    });
    return map;
  }, [thisMonthExpenses]);

  // Determine alert level
  const alertInfo = useMemo(() => {
    if (percentageConsumed >= 100) {
      return {
        level: 'exceeded',
        title: '🚨 Budget Exceeded!',
        desc: `You have crossed your limit by ${formatINR(Math.abs(remainingBudget))}. Consider pausing non-essential purchases.`,
        badgeColor: 'bg-rose-500 text-white',
        border: 'border-rose-500 bg-rose-50 dark:bg-rose-950/40'
      };
    }
    if (percentageConsumed >= 90) {
      return {
        level: 'critical',
        title: '⚠️ Critical: 90% Budget Consumed',
        desc: `Only ${formatINR(remainingBudget)} remaining for the next ${daysInSelectedMonth - daysPassed} days of this month.`,
        badgeColor: 'bg-rose-500 text-white',
        border: 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30'
      };
    }
    if (percentageConsumed >= 75) {
      return {
        level: 'warning',
        title: '⚡ Warning: 75% Budget Consumed',
        desc: `You have used three-quarters of your monthly allowance. Daily target spend: ${formatINR(remainingDailyAllowance)}/day.`,
        badgeColor: 'bg-amber-500 text-white',
        border: 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30'
      };
    }
    if (percentageConsumed >= 50) {
      return {
        level: 'caution',
        title: '📊 Notice: 50% Budget Reached',
        desc: `Half of your monthly budget is spent. You are in a stable position with ${formatINR(remainingBudget)} left.`,
        badgeColor: 'bg-blue-500 text-white',
        border: 'border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30'
      };
    }
    return {
      level: 'healthy',
      title: '✅ Spending On Track',
      desc: `You have consumed only ${percentageConsumed}% of your budget. Excellent financial control!`,
      badgeColor: 'bg-emerald-500 text-white',
      border: 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30'
    };
  }, [percentageConsumed, remainingBudget, daysInSelectedMonth, daysPassed, remainingDailyAllowance]);

  const handleSaveTotalLimit = () => {
    const num = parseFloat(editingLimit);
    if (isNaN(num) || num <= 0) return;
    onSaveBudget({
      ...budget,
      monthlyLimit: num
    });
    setIsEditing(false);
    setSuccessMsg('Monthly budget limit updated!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12 animate-in fade-in duration-200">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Monthly Budget Management
            </h1>
            <span className="p-1 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <WalletCards className="w-5 h-5" />
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Enforce spending limits & track category allowances from <strong>December 2026</strong> through <strong>December 2027</strong>.
          </p>
        </div>
      </div>

      {/* Month Selector Pills (Dec 2026 -> Dec 2027) */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-500" />
            <span>Select Budget Month</span>
          </span>
          <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
            Viewing: {activeBudgetMonth === 12 && activeBudgetYear === 2026 ? 'December 2026' : `${activeBudgetMonth}/${activeBudgetYear}`}
          </span>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { m: 12, y: 2026, label: 'Dec 2026' },
            { m: 1, y: 2027, label: 'Jan 2027' },
            { m: 2, y: 2027, label: 'Feb 2027' },
            { m: 3, y: 2027, label: 'Mar 2027' },
            { m: 4, y: 2027, label: 'Apr 2027' },
            { m: 5, y: 2027, label: 'May 2027' },
            { m: 6, y: 2027, label: 'Jun 2027' },
            { m: 7, y: 2027, label: 'Jul 2027' },
            { m: 8, y: 2027, label: 'Aug 2027' },
            { m: 9, y: 2027, label: 'Sep 2027' },
            { m: 10, y: 2027, label: 'Oct 2027' },
            { m: 11, y: 2027, label: 'Nov 2027' },
            { m: 12, y: 2027, label: 'Dec 2027' },
          ].map((item) => {
            const isSelected = activeBudgetMonth === item.m && activeBudgetYear === item.y;
            return (
              <button
                key={`${item.y}-${item.m}`}
                onClick={() => {
                  setActiveBudgetMonth(item.m);
                  setActiveBudgetYear(item.y);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/30'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* AUTOMATED BUDGET ALERT BANNER */}
      <div className={`p-5 rounded-3xl border ${alertInfo.border} flex items-start space-x-4 shadow-sm`}>
        <div className={`p-2.5 rounded-2xl ${alertInfo.badgeColor} flex-shrink-0`}>
          <BellRing className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <h3 className="font-extrabold text-sm">{alertInfo.title}</h3>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${alertInfo.badgeColor}`}>
              {percentageConsumed}% USED
            </span>
          </div>
          <p className="text-xs mt-1 opacity-90">
            {alertInfo.desc}
          </p>
        </div>
      </div>

      {/* MAIN BUDGET PROGRESS CARD */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Monthly Spending Limit
            </span>
            {isEditing ? (
              <div className="flex items-center space-x-2 mt-1">
                <input
                  type="number"
                  value={editingLimit}
                  onChange={(e) => setEditingLimit(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-extrabold text-xl w-44"
                />
                <button
                  onClick={handleSaveTotalLimit}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-2 bg-slate-200 dark:bg-slate-800 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-baseline space-x-3 mt-1">
                <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                  {formatINR(monthlyLimit)}
                </span>
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Edit Limit
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <div className="px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Daily Average Spend</span>
              <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{formatINR(dailyAverageSpending)}/day</span>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-right border border-emerald-200 dark:border-emerald-800">
              <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 block">Safe Daily Allowance</span>
              <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">{formatINR(remainingDailyAllowance)}/day</span>
            </div>
          </div>
        </div>

        {/* Big Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-600 dark:text-slate-400">
              Spent: <span className="text-slate-900 dark:text-white font-extrabold">{formatINR(totalSpentThisMonth)}</span>
            </span>
            <span className={`${remainingBudget >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              Remaining: <span className="font-extrabold">{formatINR(remainingBudget)}</span>
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-4 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
            <div 
              className={`h-full rounded-full transition-all duration-700 ${
                percentageConsumed >= 100 
                  ? 'bg-rose-600' 
                  : percentageConsumed >= 75 
                  ? 'bg-amber-500' 
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, percentageConsumed)}%` }}
            />
          </div>

          {/* Milestones indicator */}
          <div className="flex justify-between text-[10px] font-bold text-slate-400 pt-0.5">
            <span>0%</span>
            <span className={percentageConsumed >= 50 ? 'text-blue-500 font-extrabold' : ''}>50% Alert</span>
            <span className={percentageConsumed >= 75 ? 'text-amber-500 font-extrabold' : ''}>75% Warning</span>
            <span className={percentageConsumed >= 90 ? 'text-rose-500 font-extrabold' : ''}>90% Critical</span>
            <span className={percentageConsumed >= 100 ? 'text-rose-600 font-extrabold' : ''}>100% Exceeded</span>
          </div>
        </div>

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs font-semibold">
            {successMsg}
          </div>
        )}

      </div>

      {/* CATEGORY SPECIFIC BUDGETS */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Category-Specific Budgets
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Set maximum limits for dining, shopping, transportation, etc.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {categories.map((cat) => {
            const spent = categorySpending[cat.name] || 0;
            const limit = cat.monthlyLimit;
            const pct = limit && limit > 0 ? Math.round((spent / limit) * 100) : 0;
            const isOver = limit && spent > limit;

            return (
              <div 
                key={cat.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{cat.name}</span>
                  </div>

                  {limit ? (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isOver 
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300' 
                        : pct >= 80 
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                    }`}>
                      {pct}% Used
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-medium">No limit set</span>
                  )}
                </div>

                <div className="flex justify-between items-baseline text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Spent this month</span>
                    <span className="font-bold text-slate-900 dark:text-white">{formatINR(spent)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 text-[10px] block">Allocated Limit</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {limit ? formatINR(limit) : 'Unlimited'}
                    </span>
                  </div>
                </div>

                {limit && (
                  <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-rose-600' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
