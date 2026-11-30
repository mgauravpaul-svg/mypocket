import React, { useState, useMemo } from 'react';
import { 
  Repeat, 
  PiggyBank, 
  Calendar as CalendarIcon, 
  Plus, 
  CheckCircle2, 
  Trash2, 
  Clock, 
  ChevronLeft, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { RecurringTransaction, SavingsGoal, Transaction } from '../types';
import { formatINR, formatDate } from '../lib/formatters';

interface SavingsRecurringViewProps {
  recurring: RecurringTransaction[];
  savingsGoals: SavingsGoal[];
  transactions: Transaction[];
  onAddRecurring: (item: Omit<RecurringTransaction, 'id'>) => void;
  onDeleteRecurring: (id: string) => void;
  onAddSavingsGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onUpdateSavingsProgress: (id: string, amount: number) => void;
  onDeleteSavingsGoal: (id: string) => void;
}

export const SavingsRecurringView: React.FC<SavingsRecurringViewProps> = ({
  recurring,
  savingsGoals,
  transactions,
  onAddRecurring,
  onDeleteRecurring,
  onAddSavingsGoal,
  onUpdateSavingsProgress,
  onDeleteSavingsGoal
}) => {
  const [activeTab, setActiveTab] = useState<'savings' | 'recurring' | 'calendar'>('savings');

  // Modal States
  const [showAddRecurring, setShowAddRecurring] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);

  // New recurring form
  const [recName, setRecName] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recType, setRecType] = useState<'income' | 'expense'>('expense');
  const [recFrequency, setRecFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const [recSourceOrCat, setRecSourceOrCat] = useState('');
  const [recDate, setRecDate] = useState(new Date().toISOString().split('T')[0]);

  // New savings goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('0');
  const [goalDate, setGoalDate] = useState('2026-12-31');

  // Calendar State: Starts from December 2026 through 2027
  const [calMonth, setCalMonth] = useState<number>(11); // December (0-based)
  const [calYear, setCalYear] = useState<number>(2026);

  const handleCreateRecurring = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(recAmount);
    if (!recName.trim() || isNaN(amt) || amt <= 0) return;

    onAddRecurring({
      userId: 'user-demo',
      type: recType,
      name: recName.trim(),
      amount: amt,
      frequency: recFrequency,
      sourceOrCategory: recSourceOrCat.trim() || (recType === 'income' ? 'Daddy' : 'Subscriptions'),
      nextDueDate: recDate,
      isActive: true
    });

    setRecName('');
    setRecAmount('');
    setRecSourceOrCat('');
    setShowAddRecurring(false);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(goalTarget);
    const cur = parseFloat(goalCurrent) || 0;
    if (!goalTitle.trim() || isNaN(target) || target <= 0) return;

    onAddSavingsGoal({
      userId: 'user-demo',
      title: goalTitle.trim(),
      targetAmount: target,
      currentAmount: cur,
      targetDate: goalDate,
      color: '#10b981'
    });

    setGoalTitle('');
    setGoalTarget('');
    setGoalCurrent('0');
    setShowAddGoal(false);
  };

  // Calendar calculations
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    // Map day to expense total
    const dayExpenseMap: Record<number, number> = {};
    const dayIncomeMap: Record<number, number> = {};

    transactions.forEach(t => {
      const d = new Date(t.date);
      if (d.getMonth() === calMonth && d.getFullYear() === calYear) {
        const dayNum = d.getDate();
        if (t.type === 'expense') {
          dayExpenseMap[dayNum] = (dayExpenseMap[dayNum] || 0) + Number(t.amount);
        } else {
          dayIncomeMap[dayNum] = (dayIncomeMap[dayNum] || 0) + Number(t.amount);
        }
      }
    });

    const days = [];
    // Padding before 1st of month
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: null });
    }
    // Days of month
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({
        day: d,
        expense: dayExpenseMap[d] || 0,
        income: dayIncomeMap[d] || 0
      });
    }
    return days;
  }, [calMonth, calYear, transactions]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6 pb-24 lg:pb-12 animate-in fade-in duration-200">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Savings, Recurring & Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Goal vaults, scheduled allowances/subscriptions & daily financial calendar.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-1 p-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <button
            onClick={() => setActiveTab('savings')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'savings'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Savings Goals
          </button>
          <button
            onClick={() => setActiveTab('recurring')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'recurring'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Recurring Bills & Allowances
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'calendar'
                ? 'bg-slate-900 text-white dark:bg-slate-700 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Financial Calendar
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: SAVINGS GOALS                                     */}
      {/* ======================================================== */}
      {activeTab === 'savings' && (
        <div className="space-y-6 animate-in fade-in">
          
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Active Savings Vaults</h2>
              <p className="text-xs text-slate-500">Track progress toward emergency funds, electronics and travel</p>
            </div>

            <button
              onClick={() => setShowAddGoal(true)}
              className="flex items-center space-x-1 px-3.5 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Create Savings Goal</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savingsGoals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

              return (
                <div key={goal.id} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 flex items-center justify-center">
                        <PiggyBank className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{goal.title}</h3>
                        <p className="text-[11px] text-slate-400">Target Date: {formatDate(goal.targetDate)}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteSavingsGoal(goal.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete goal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex justify-between items-baseline text-xs font-bold pt-1">
                    <span className="text-slate-500">Saved: <strong className="text-emerald-600 dark:text-emerald-400 text-sm">{formatINR(goal.currentAmount)}</strong></span>
                    <span className="text-slate-400">Goal: <strong className="text-slate-800 dark:text-slate-200 text-sm">{formatINR(goal.targetAmount)}</strong></span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${pct}%` }} 
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <span className="font-bold text-slate-600 dark:text-slate-400">
                      {pct}% Achieved ({formatINR(remaining)} to go)
                    </span>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => onUpdateSavingsProgress(goal.id, 500)}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 font-bold text-[11px] rounded-lg hover:bg-emerald-100"
                      >
                        +₹500
                      </button>
                      <button
                        onClick={() => onUpdateSavingsProgress(goal.id, 1000)}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 font-bold text-[11px] rounded-lg hover:bg-emerald-100"
                      >
                        +₹1,000
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Goal Modal */}
          {showAddGoal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl space-y-4 border border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Create New Savings Vault</h3>
                <form onSubmit={handleCreateGoal} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold mb-1">Goal Title</label>
                    <input
                      type="text"
                      placeholder="e.g. New Laptop, Emergency Fund"
                      value={goalTitle}
                      onChange={(e) => setGoalTitle(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Target Amount (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 25000"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Initial Saved Amount (₹)</label>
                    <input
                      type="number"
                      value={goalCurrent}
                      onChange={(e) => setGoalCurrent(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Target Date</label>
                    <input
                      type="date"
                      value={goalDate}
                      onChange={(e) => setGoalDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                    />
                  </div>
                  <div className="flex space-x-2 pt-2">
                    <button type="submit" className="flex-1 py-2.5 bg-emerald-600 text-white font-bold rounded-xl">
                      Save Goal
                    </button>
                    <button type="button" onClick={() => setShowAddGoal(false)} className="px-4 py-2.5 bg-slate-200 dark:bg-slate-800 rounded-xl">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: RECURRING TRANSACTIONS                            */}
      {/* ======================================================== */}
      {activeTab === 'recurring' && (
        <div className="space-y-6 animate-in fade-in">
          
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Scheduled Bills & Allowances</h2>
              <p className="text-xs text-slate-500">Track recurring mobile recharges, Netflix, rent & expected allowances</p>
            </div>

            <button
              onClick={() => setShowAddRecurring(true)}
              className="flex items-center space-x-1 px-3.5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Add Recurring Item</span>
            </button>
          </div>

          <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm divide-y divide-slate-100 dark:divide-slate-800">
            {recurring.map((item) => (
              <div key={item.id} className="py-4 flex items-center justify-between">
                <div className="flex items-center space-x-3.5">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs ${
                    item.type === 'income' 
                      ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' 
                      : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
                  }`}>
                    <Repeat className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</h4>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase">
                        {item.frequency}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.sourceOrCategory} • Next Due: {formatDate(item.nextDueDate)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className={`text-base font-extrabold ${item.type === 'income' ? 'text-emerald-600' : 'text-slate-900 dark:text-white'}`}>
                    {item.type === 'income' ? '+' : '-'}{formatINR(item.amount)}
                  </span>
                  <button
                    onClick={() => onDeleteRecurring(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add Recurring Modal */}
          {showAddRecurring && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
              <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl space-y-4 border border-slate-200 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Scheduled Recurring Item</h3>
                <form onSubmit={handleCreateRecurring} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold mb-1">Item Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Jio 5G Recharge, Spotify, Daddy Allowance"
                      value={recName}
                      onChange={(e) => setRecName(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold mb-1">Type</label>
                      <select
                        value={recType}
                        onChange={(e) => setRecType(e.target.value as 'income' | 'expense')}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                      >
                        <option value="expense">Expense (Bill/Sub)</option>
                        <option value="income">Income (Allowance)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Frequency</label>
                      <select
                        value={recFrequency}
                        onChange={(e) => setRecFrequency(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={recAmount}
                      onChange={(e) => setRecAmount(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Category or Benefactor</label>
                    <input
                      type="text"
                      placeholder="e.g. Subscriptions, Mobile Recharge, Daddy"
                      value={recSourceOrCat}
                      onChange={(e) => setRecSourceOrCat(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Next Due Date</label>
                    <input
                      type="date"
                      value={recDate}
                      onChange={(e) => setRecDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                    />
                  </div>
                  <div className="flex space-x-2 pt-2">
                    <button type="submit" className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-xl">
                      Save Recurring Item
                    </button>
                    <button type="button" onClick={() => setShowAddRecurring(false)} className="px-4 py-2.5 bg-slate-200 dark:bg-slate-800 rounded-xl">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: FINANCIAL CALENDAR                                */}
      {/* ======================================================== */}
      {activeTab === 'calendar' && (
        <div className="space-y-6 animate-in fade-in">
          
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            
            {/* Calendar Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5 text-emerald-500" />
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {monthNames[calMonth]} {calYear}
                </h3>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear(calYear - 1);
                    } else {
                      setCalMonth(calMonth - 1);
                    }
                  }}
                  className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear(calYear + 1);
                    } else {
                      setCalMonth(calMonth + 1);
                    }
                  }}
                  className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="font-bold text-slate-400 py-1">{d}</div>
              ))}

              {calendarDays.map((item, idx) => (
                <div
                  key={idx}
                  className={`min-h-[64px] sm:min-h-[72px] p-1.5 rounded-xl border flex flex-col justify-between text-left transition-colors ${
                    item.day 
                      ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/70 hover:border-slate-300' 
                      : 'border-transparent'
                  }`}
                >
                  {item.day ? (
                    <>
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{item.day}</span>
                      <div className="space-y-0.5 mt-1">
                        {item.income > 0 && (
                          <span className="block text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 truncate">
                            +{formatINR(item.income)}
                          </span>
                        )}
                        {item.expense > 0 && (
                          <span className="block text-[9px] font-extrabold text-rose-600 dark:text-rose-400 truncate">
                            -{formatINR(item.expense)}
                          </span>
                        )}
                      </div>
                    </>
                  ) : null}
                </div>
              ))}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
