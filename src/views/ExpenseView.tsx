import React, { useState, useMemo } from 'react';
import { 
  ArrowUpRight, 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Tag, 
  CreditCard, 
  ArrowUpDown,
  Utensils,
  ShoppingBag,
  Car,
  Smartphone,
  GraduationCap,
  TrendingDown,
  Layers
} from 'lucide-react';
import { Transaction, ExpenseCategory } from '../types';
import { formatINR, formatDate, formatTime } from '../lib/formatters';

interface ExpenseViewProps {
  transactions: Transaction[];
  categories: ExpenseCategory[];
  onOpenAddExpense: () => void;
  onOpenAddCustomCategory: () => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export const ExpenseView: React.FC<ExpenseViewProps> = ({
  transactions,
  categories,
  onOpenAddExpense,
  onOpenAddCustomCategory,
  onSelectTransaction
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  // Filter only expense transactions
  const expenseTransactions = useMemo(() => {
    return transactions.filter(t => t.type === 'expense');
  }, [transactions]);

  // Overall total expenses
  const totalAllTimeExpenses = useMemo(() => {
    return expenseTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
  }, [expenseTransactions]);

  // Category spending summary
  const categorySummary = useMemo(() => {
    const map: Record<string, { name: string; total: number; count: number; color?: string }> = {};

    categories.forEach(c => {
      map[c.name] = {
        name: c.name,
        total: 0,
        count: 0,
        color: c.color
      };
    });

    expenseTransactions.forEach(t => {
      const cat = t.category || 'Other Expenses';
      if (!map[cat]) {
        map[cat] = {
          name: cat,
          total: 0,
          count: 0,
          color: '#64748b'
        };
      }
      map[cat].total += Number(t.amount);
      map[cat].count += 1;
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [expenseTransactions, categories]);

  // Filtered and sorted transactions
  const filteredTransactions = useMemo(() => {
    return expenseTransactions
      .filter(t => {
        if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
        if (selectedPaymentMethod !== 'all' && t.paymentMethod !== selectedPaymentMethod) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchWhere = (t.whereSpent || '').toLowerCase().includes(q);
          const matchWhat = (t.whatPurchased || '').toLowerCase().includes(q);
          const matchReason = (t.reason || '').toLowerCase().includes(q);
          const matchCat = (t.category || '').toLowerCase().includes(q);
          if (!matchWhere && !matchWhat && !matchReason && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'amount') {
          return sortDirection === 'desc' 
            ? Number(b.amount) - Number(a.amount) 
            : Number(a.amount) - Number(b.amount);
        }
        const timeA = new Date(a.date + 'T' + (a.time || '00:00')).getTime();
        const timeB = new Date(b.date + 'T' + (b.time || '00:00')).getTime();
        return sortDirection === 'desc' ? timeB - timeA : timeA - timeB;
      });
  }, [expenseTransactions, selectedCategory, selectedPaymentMethod, searchQuery, sortBy, sortDirection]);

  return (
    <div className="space-y-6 pb-24 lg:pb-12 animate-in fade-in duration-200">
      
      {/* Top Banner & Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Detailed Expense Tracker
            </h1>
            <span className="p-1 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <TrendingDown className="w-5 h-5" />
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Where you spent, what you purchased, reasons & categories.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenAddCustomCategory}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Category</span>
          </button>

          <button
            onClick={onOpenAddExpense}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all"
          >
            <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
            <span>+ Record Expense</span>
          </button>
        </div>
      </div>

      {/* Hero Summary Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-600 via-rose-700 to-red-800 text-white shadow-xl shadow-rose-900/10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-rose-200">
            Total Outflow & Spending
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold mt-1">
            {formatINR(totalAllTimeExpenses, true)}
          </div>
          <p className="text-xs text-rose-100 mt-1">
            {expenseTransactions.length} items logged across {categories.length} categories
          </p>
        </div>

        <div className="px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-xs">
          <span className="block text-rose-200 text-[10px] uppercase font-bold">Highest Expenditure</span>
          <span className="text-sm font-bold text-white mt-0.5 block truncate max-w-[130px]">
            {categorySummary[0]?.name || 'Food'}
          </span>
          <span className="text-rose-200 font-extrabold">
            {formatINR(categorySummary[0]?.total || 0)}
          </span>
        </div>
      </div>

      {/* CATEGORY FILTER PILLS */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Filter by Category
          </span>
          {selectedCategory !== 'all' && (
            <button 
              onClick={() => setSelectedCategory('all')}
              className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline"
            >
              Show All Categories
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedCategory === 'all'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
            }`}
          >
            All Categories ({expenseTransactions.length})
          </button>
          {categorySummary.map((c) => (
            <button
              key={c.name}
              onClick={() => setSelectedCategory(c.name)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                selectedCategory === c.name
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color || '#f43f5e' }} />
              <span>{c.name}</span>
              {c.total > 0 && <span className="opacity-75 text-[10px]">({formatINR(c.total)})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* FILTER & SORT CONTROLS BAR */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search merchant, product (e.g. Chicken Fried Rice), reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
        </div>

        {/* Sort & Payment method controls */}
        <div className="flex items-center space-x-2">
          {/* Payment Method filter */}
          <select
            value={selectedPaymentMethod}
            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
          >
            <option value="all">All Payment Modes</option>
            <option value="UPI">UPI (GPay/PhonePe)</option>
            <option value="Cash">Cash</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
            <option value="Net Banking">Net Banking</option>
          </select>

          {/* Sort By Amount / Date Toggle */}
          <button
            onClick={() => {
              if (sortBy === 'date') {
                setSortBy('amount');
              } else {
                setSortBy('date');
              }
            }}
            className="flex items-center space-x-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Sort: {sortBy === 'date' ? 'Date' : 'Amount'}</span>
          </button>

          {/* Sort Direction Toggle */}
          <button
            onClick={() => setSortDirection(sortDirection === 'desc' ? 'asc' : 'desc')}
            className="px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300"
            title="Toggle sort direction"
          >
            {sortDirection === 'desc' ? '↓ High to Low' : '↑ Low to High'}
          </button>
        </div>

      </div>

      {/* EXPENSE TRANSACTION LIST WITH COMPREHENSIVE DETAILS */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Logged Expenditures
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {filteredTransactions.length} expenses
            </p>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No expenses found matching your criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                onClick={() => onSelectTransaction(tx)}
                className="py-3.5 flex items-start sm:items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-2xl px-3 transition-colors group"
              >
                <div className="flex items-start sm:items-center space-x-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-0">
                    <ArrowUpRight className="w-5 h-5 stroke-[2.3]" />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                        {tx.whatPurchased || tx.whereSpent || 'Expense'}
                      </h4>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                        {tx.category}
                      </span>
                      {tx.paymentMethod && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {tx.paymentMethod}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                      {tx.whereSpent ? `At ${tx.whereSpent} • ` : ''}{tx.reason}
                    </p>
                    
                    {tx.notes && (
                      <p className="text-[11px] text-slate-400 italic">
                        "{tx.notes}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right flex-shrink-0 pl-3">
                  <span className="text-base font-extrabold text-rose-600 dark:text-rose-400 block">
                    -{formatINR(tx.amount)}
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {formatDate(tx.date)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
};
