import React, { useState, useMemo } from 'react';
import { 
  Receipt, 
  Search, 
  ArrowDownLeft, 
  ArrowUpRight, 
  ArrowUpDown, 
  Filter, 
  Download,
  Calendar,
  Sparkles
} from 'lucide-react';
import { Transaction, IncomeSource, ExpenseCategory } from '../types';
import { formatINR, formatDate, formatTime } from '../lib/formatters';
import { exportTransactionsToCSV } from '../lib/csvExport';

interface AllTransactionsViewProps {
  transactions: Transaction[];
  sources: IncomeSource[];
  categories: ExpenseCategory[];
  onSelectTransaction: (tx: Transaction) => void;
  onOpenAddIncome: () => void;
  onOpenAddExpense: () => void;
}

export const AllTransactionsView: React.FC<AllTransactionsViewProps> = ({
  transactions,
  sources,
  categories,
  onSelectTransaction,
  onOpenAddIncome,
  onOpenAddExpense
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => {
        if (typeFilter !== 'all' && t.type !== typeFilter) return false;
        if (categoryFilter !== 'all') {
          if (t.type === 'expense' && t.category !== categoryFilter) return false;
          if (t.type === 'income' && t.source !== categoryFilter) return false;
        }
        if (startDate && t.date < startDate) return false;
        if (endDate && t.date > endDate) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchWhere = (t.whereSpent || '').toLowerCase().includes(q);
          const matchWhat = (t.whatPurchased || '').toLowerCase().includes(q);
          const matchSource = (t.source || '').toLowerCase().includes(q);
          const matchReason = (t.reason || '').toLowerCase().includes(q);
          const matchCat = (t.category || '').toLowerCase().includes(q);
          if (!matchWhere && !matchWhat && !matchSource && !matchReason && !matchCat) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.date + 'T' + (a.time || '00:00')).getTime();
        const timeB = new Date(b.date + 'T' + (b.time || '00:00')).getTime();
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
      });
  }, [transactions, typeFilter, categoryFilter, searchQuery, sortOrder, startDate, endDate]);

  const handleExportCSV = () => {
    exportTransactionsToCSV(filteredTransactions, 'MyPocket_All_Transactions.csv');
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12 animate-in fade-in duration-200">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Transaction History
            </h1>
            <span className="p-1 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <Receipt className="w-5 h-5" />
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Unified ledger of all family allowances, gifts, dining, purchases and bills.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH PANEL */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        
        {/* Search & Type Row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, source, merchant, reason, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Income vs Expense Filter Tabs */}
          <div className="flex items-center space-x-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                typeFilter === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              All ({transactions.length})
            </button>
            <button
              onClick={() => setTypeFilter('income')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                typeFilter === 'income'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              Income Only
            </button>
            <button
              onClick={() => setTypeFilter('expense')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                typeFilter === 'expense'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              Expenses Only
            </button>
          </div>

        </div>

        {/* Date Span and Sorting Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          
          {/* Date range inputs */}
          <div className="flex items-center space-x-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
              placeholder="From Date"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
              placeholder="To Date"
            />
          </div>

          {/* Category / Source Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-700 dark:text-slate-300"
            >
              <option value="all">Filter: All Categories & Sources</option>
              <optgroup label="Income Sources">
                {sources.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </optgroup>
              <optgroup label="Expense Categories">
                {categories.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Sort order */}
          <div className="flex items-center justify-end space-x-2">
            <button
              onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort: {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}</span>
            </button>
          </div>

        </div>

      </div>

      {/* TRANSACTION ITEMS LIST */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Recorded Transactions ({filteredTransactions.length})
          </h3>
          <span className="text-xs text-slate-400">
            Click any entry to inspect or edit
          </span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No transactions found matching your criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              const title = isIncome ? tx.source : (tx.whatPurchased || tx.whereSpent || 'Expense');
              const subtitle = isIncome 
                ? tx.reason 
                : `${tx.whereSpent ? `${tx.whereSpent} • ` : ''}${tx.reason || tx.category}`;

              return (
                <div
                  key={tx.id}
                  onClick={() => onSelectTransaction(tx)}
                  className="py-3.5 flex items-start sm:items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-2xl px-3 transition-colors group"
                >
                  <div className="flex items-start sm:items-center space-x-3.5">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-0 ${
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
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className={`text-sm font-bold text-slate-900 dark:text-white transition-colors ${
                          isIncome ? 'group-hover:text-emerald-600' : 'group-hover:text-rose-600'
                        }`}>
                          {title}
                        </h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isIncome 
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' 
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                        }`}>
                          {isIncome ? 'INCOME' : tx.category}
                        </span>
                        {tx.paymentMethod && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {tx.paymentMethod}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                        {subtitle}
                      </p>

                      {tx.notes && (
                        <p className="text-[11px] text-slate-400 italic">
                          "{tx.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0 pl-3">
                    <span className={`text-base font-extrabold block ${
                      isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}>
                      {isIncome ? '+' : '-'}{formatINR(tx.amount)}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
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
