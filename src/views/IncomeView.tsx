import React, { useState, useMemo } from 'react';
import { 
  ArrowDownLeft, 
  Plus, 
  UserCheck, 
  Calendar, 
  Search, 
  Filter, 
  PieChart as PieIcon,
  ChevronRight,
  TrendingUp,
  User,
  Heart
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis 
} from 'recharts';
import { Transaction, IncomeSource } from '../types';
import { formatINR, formatDate, formatTime } from '../lib/formatters';

interface IncomeViewProps {
  transactions: Transaction[];
  sources: IncomeSource[];
  onOpenAddIncome: () => void;
  onOpenAddCustomSource: () => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export const IncomeView: React.FC<IncomeViewProps> = ({
  transactions,
  sources,
  onOpenAddIncome,
  onOpenAddCustomSource,
  onSelectTransaction
}) => {
  const [selectedSourceFilter, setSelectedSourceFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  // Filter only income transactions
  const incomeTransactions = useMemo(() => {
    return transactions.filter(t => t.type === 'income');
  }, [transactions]);

  // Overall total income
  const totalAllTimeIncome = useMemo(() => {
    return incomeTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
  }, [incomeTransactions]);

  // Per-source income summary (Daddy, Mummy, Amul Akka, etc.)
  const sourceTotals = useMemo(() => {
    const map: Record<string, { name: string; total: number; count: number; color?: string }> = {};

    // Initialize all existing sources
    sources.forEach(s => {
      map[s.name] = {
        name: s.name,
        total: 0,
        count: 0,
        color: s.color || '#10b981'
      };
    });

    // Aggregate
    incomeTransactions.forEach(t => {
      const srcName = t.source || 'Someone Else';
      if (!map[srcName]) {
        map[srcName] = {
          name: srcName,
          total: 0,
          count: 0,
          color: '#64748b'
        };
      }
      map[srcName].total += Number(t.amount);
      map[srcName].count += 1;
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [incomeTransactions, sources]);

  // Pie chart data for contribution
  const pieData = useMemo(() => {
    return sourceTotals
      .filter(s => s.total > 0)
      .map(s => ({
        name: s.name,
        value: s.total,
        color: s.color
      }));
  }, [sourceTotals]);

  // Filtered income transactions for list
  const filteredList = useMemo(() => {
    return incomeTransactions
      .filter(t => {
        if (selectedSourceFilter !== 'all' && t.source !== selectedSourceFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchSource = (t.source || '').toLowerCase().includes(q);
          const matchReason = (t.reason || '').toLowerCase().includes(q);
          const matchDesc = (t.description || '').toLowerCase().includes(q);
          if (!matchSource && !matchReason && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.date + 'T' + (b.time || '00:00')).getTime() - new Date(a.date + 'T' + (a.time || '00:00')).getTime());
  }, [incomeTransactions, selectedSourceFilter, searchQuery]);

  return (
    <div className="space-y-6 pb-24 lg:pb-12 animate-in fade-in duration-200">
      
      {/* Top Banner & Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Personalized Income Tracker
            </h1>
            <span className="p-1 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <Heart className="w-5 h-5 fill-emerald-500/20" />
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track money received from Daddy, Mummy, Akka, Mams & custom sources.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenAddCustomSource}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Source</span>
          </button>

          <button
            onClick={onOpenAddIncome}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all"
          >
            <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
            <span>+ Record Income</span>
          </button>
        </div>
      </div>

      {/* Hero Income Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800 text-white shadow-xl shadow-emerald-900/10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
            Total Pocket Inflow (All Time)
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold mt-1">
            {formatINR(totalAllTimeIncome, true)}
          </div>
          <p className="text-xs text-emerald-100 mt-1">
            {incomeTransactions.length} total receipts recorded across {sources.length} sources
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="px-4 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-xs">
            <span className="block text-emerald-200 text-[10px] uppercase font-bold">Top Benefactor</span>
            <span className="text-sm font-bold text-white mt-0.5 block truncate max-w-[120px]">
              {sourceTotals[0]?.name || 'Daddy'}
            </span>
            <span className="text-emerald-300 font-extrabold">
              {formatINR(sourceTotals[0]?.total || 0)}
            </span>
          </div>
        </div>
      </div>

      {/* SOURCE BREAKDOWN CARDS: Total Received From Each Person */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Income Received From Each Person
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any source to filter
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {sourceTotals.map((s) => {
            const isSelected = selectedSourceFilter === s.name;
            const percentage = totalAllTimeIncome > 0 ? Math.round((s.total / totalAllTimeIncome) * 100) : 0;

            return (
              <div
                key={s.name}
                onClick={() => setSelectedSourceFilter(isSelected ? 'all' : s.name)}
                className={`p-4 rounded-2xl cursor-pointer border transition-all ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 dark:border-emerald-500 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: s.color || '#10b981' }} 
                    />
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate max-w-[100px]">
                      {s.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {percentage}%
                  </span>
                </div>

                <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {formatINR(s.total)}
                </div>

                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{s.count} times received</span>
                  {isSelected && <span className="font-bold text-emerald-600 dark:text-emerald-400">Selected</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CONTRIBUTION PIE CHART & VISUAL BREAKDOWN */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Source Contribution Pie Chart */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Income Source Breakdown</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Percentage share from family & other sources</p>

          <div className="h-60 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || '#10b981'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Received']}
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-xs text-slate-400">No income data yet</span>
            )}
          </div>
        </div>

        {/* Top Benefactor Rankings */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Benefactor Leaderboard</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Top contributors to your pocket funds</p>

            <div className="space-y-3">
              {sourceTotals.slice(0, 5).map((s, idx) => {
                const pct = totalAllTimeIncome > 0 ? Math.round((s.total / totalAllTimeIncome) * 100) : 0;
                return (
                  <div key={s.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center space-x-2">
                        <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                          {idx + 1}
                        </span>
                        <span className="text-slate-800 dark:text-slate-200">{s.name}</span>
                      </div>
                      <span className="text-slate-900 dark:text-white font-bold">{formatINR(s.total)} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ width: `${pct}%`, backgroundColor: s.color || '#10b981' }} 
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex justify-between">
            <span>Showing top 5 contributors</span>
            <button 
              onClick={() => setSelectedSourceFilter('all')} 
              className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
            >
              Reset filter
            </button>
          </div>
        </div>

      </div>

      {/* INDIVIDUAL INCOME TRANSACTION HISTORY */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Income Transaction History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filteredList.length} receipts {selectedSourceFilter !== 'all' ? `from ${selectedSourceFilter}` : ''}
            </p>
          </div>

          {/* Search bar & filter pills */}
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search reason or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Transactions List */}
        {filteredList.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No income entries found matching your filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredList.map((tx) => (
              <div
                key={tx.id}
                onClick={() => onSelectTransaction(tx)}
                className="py-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-2xl px-3 transition-colors group"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                    <ArrowDownLeft className="w-5 h-5 stroke-[2.3]" />
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {tx.source || 'Someone Else'}
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold">
                        Received
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                      {tx.reason}
                    </p>
                    {tx.description && (
                      <p className="text-[11px] text-slate-400">
                        {tx.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                    +{formatINR(tx.amount)}
                  </span>
                  <span className="block text-[10px] text-slate-400 mt-0.5">
                    {formatDate(tx.date)} • {formatTime(tx.time)}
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
