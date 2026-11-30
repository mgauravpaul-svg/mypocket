import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Download, 
  FileSpreadsheet, 
  CheckCircle2, 
  Sparkles,
  Calendar,
  Layers
} from 'lucide-react';
import { Transaction, UserProfile } from '../types';
import { generateMonthlyStatementPDF } from '../lib/pdfGenerator';
import { exportTransactionsToCSV } from '../lib/csvExport';
import { formatINR } from '../lib/formatters';

interface MonthlyReportViewProps {
  user: UserProfile;
  transactions: Transaction[];
}

export const TIMELINE_MONTHS = [
  { month: 12, year: 2026, label: 'December 2026', short: 'Dec 26' },
  { month: 1, year: 2027, label: 'January 2027', short: 'Jan 27' },
  { month: 2, year: 2027, label: 'February 2027', short: 'Feb 27' },
  { month: 3, year: 2027, label: 'March 2027', short: 'Mar 27' },
  { month: 4, year: 2027, label: 'April 2027', short: 'Apr 27' },
  { month: 5, year: 2027, label: 'May 2027', short: 'May 27' },
  { month: 6, year: 2027, label: 'June 2027', short: 'Jun 27' },
  { month: 7, year: 2027, label: 'July 2027', short: 'Jul 27' },
  { month: 8, year: 2027, label: 'August 2027', short: 'Aug 27' },
  { month: 9, year: 2027, label: 'September 2027', short: 'Sep 27' },
  { month: 10, year: 2027, label: 'October 2027', short: 'Oct 27' },
  { month: 11, year: 2027, label: 'November 2027', short: 'Nov 27' },
  { month: 12, year: 2027, label: 'December 2027', short: 'Dec 27' },
];

export const MonthlyReportView: React.FC<MonthlyReportViewProps> = ({ user, transactions }) => {
  // Starts explicitly from December 2026 through December 2027
  const [selectedMonth, setSelectedMonth] = useState<number>(12);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [openingBalance, setOpeningBalance] = useState<string>('5000');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Transactions for selected month
  const monthTransactions = useMemo(() => {
    return transactions
      .filter(t => {
        const d = new Date(t.date);
        return (d.getMonth() + 1) === selectedMonth && d.getFullYear() === selectedYear;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [transactions, selectedMonth, selectedYear]);

  // Statistics for selected month
  const { totalIncome, totalExpenses, closingBalance } = useMemo(() => {
    const opening = parseFloat(openingBalance) || 0;
    let inc = 0;
    let exp = 0;
    monthTransactions.forEach(t => {
      if (t.type === 'income') inc += Number(t.amount);
      else exp += Number(t.amount);
    });
    return {
      totalIncome: inc,
      totalExpenses: exp,
      closingBalance: opening + inc - exp,
      netSavings: inc - exp
    };
  }, [monthTransactions, openingBalance]);

  // Current selected label
  const activePeriodObj = TIMELINE_MONTHS.find(m => m.month === selectedMonth && m.year === selectedYear) || {
    label: `${selectedMonth}/${selectedYear}`
  };

  // Handle PDF Generation & Download
  const handleDownloadPDF = () => {
    setIsGenerating(true);
    setStatusMessage(`Compiling bank-grade PDF statement for ${activePeriodObj.label}...`);

    setTimeout(() => {
      try {
        const doc = generateMonthlyStatementPDF({
          user,
          month: selectedMonth,
          year: selectedYear,
          transactions,
          openingBalance: parseFloat(openingBalance) || 0
        });

        const fileName = `MyPocket_Statement_${activePeriodObj.label.replace(' ', '_')}.pdf`;
        doc.save(fileName);

        setStatusMessage(`Statement generated successfully! Saved as ${fileName}`);
        setTimeout(() => setStatusMessage(''), 4000);
      } catch (err: any) {
        console.error('Error generating PDF:', err);
        setStatusMessage('Error generating statement: ' + (err?.message || 'Check console'));
      } finally {
        setIsGenerating(false);
      }
    }, 250);
  };

  // Handle CSV Download
  const handleDownloadCSV = () => {
    const fileName = `MyPocket_${activePeriodObj.label.replace(' ', '_')}_Transactions.csv`;
    exportTransactionsToCSV(monthTransactions, fileName);
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12 animate-in fade-in duration-200">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Monthly Reports & Statements
            </h1>
            <span className="p-1 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <FileText className="w-5 h-5" />
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete period coverage from <strong>December 2026</strong> through <strong>December 2027</strong>.
          </p>
        </div>
      </div>

      {/* QUICK MONTH SELECTION TIMELINE BAR (Dec 2026 -> Dec 2027) */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-500" />
            <span>Select Statement Month (December 2026 – December 2027)</span>
          </span>
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            Active: {activePeriodObj.label}
          </span>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
          {TIMELINE_MONTHS.map((item) => {
            const isSelected = selectedMonth === item.month && selectedYear === item.year;
            return (
              <button
                key={`${item.year}-${item.month}`}
                onClick={() => {
                  setSelectedMonth(item.month);
                  setSelectedYear(item.year);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-emerald-500 dark:text-slate-950 shadow-md ring-2 ring-emerald-400/30'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Control Card: Select Month & Year */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
          Statement Options & Balance Setup
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          Currently viewing {activePeriodObj.label} statement ledger
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* Quick Dropdown */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Statement Month & Year
            </label>
            <select
              value={`${selectedYear}-${selectedMonth}`}
              onChange={(e) => {
                const [y, m] = e.target.value.split('-').map(Number);
                setSelectedYear(y);
                setSelectedMonth(m);
              }}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {TIMELINE_MONTHS.map((m) => (
                <option key={`${m.year}-${m.month}`} value={`${m.year}-${m.month}`}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Opening balance */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Opening Balance (₹)
            </label>
            <input
              type="number"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              placeholder="0"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

        </div>

        {/* Generate Actions */}
        <div className="flex flex-wrap items-center gap-3 mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center space-x-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isGenerating ? 'Generating Statement...' : `Download ${activePeriodObj.label} PDF`}</span>
          </button>

          <button
            onClick={handleDownloadCSV}
            className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Export CSV</span>
          </button>
        </div>

        {statusMessage && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {/* STATEMENT PREVIEW CARD */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* Statement Header Preview */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 dark:bg-emerald-600 text-white flex items-center justify-center font-bold">
              MP
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                MyPocket Statement Preview — {activePeriodObj.label}
              </h2>
              <p className="text-xs text-slate-500">
                Official Generated Statement • Account Holder: {user.fullName}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
              Verified Ledger Statement
            </span>
          </div>
        </div>

        {/* 4 Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <span className="block text-[10px] uppercase font-bold text-slate-400">Opening Balance</span>
            <span className="text-base font-extrabold text-slate-800 dark:text-slate-100 mt-0.5 block">
              {formatINR(parseFloat(openingBalance) || 0)}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
            <span className="block text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">Total Income</span>
            <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5 block">
              +{formatINR(totalIncome)}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
            <span className="block text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">Total Expenses</span>
            <span className="text-base font-extrabold text-rose-700 dark:text-rose-400 mt-0.5 block">
              -{formatINR(totalExpenses)}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
            <span className="block text-[10px] uppercase font-bold text-indigo-700 dark:text-indigo-400">Closing Balance</span>
            <span className="text-base font-extrabold text-indigo-700 dark:text-indigo-400 mt-0.5 block">
              {formatINR(closingBalance)}
            </span>
          </div>
        </div>

        {/* Chronological Table Preview */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Itemized Statement Table ({monthTransactions.length} Transactions Recorded)
            </h4>
            <span className="text-[11px] text-slate-400">
              Columns strictly match bank statement export standard
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white dark:bg-slate-800 border-b border-slate-700">
                  <th className="py-2.5 px-3 font-bold">Date</th>
                  <th className="py-2.5 px-3 font-bold">Type</th>
                  <th className="py-2.5 px-3 font-bold">Source / Merchant</th>
                  <th className="py-2.5 px-3 font-bold">Description</th>
                  <th className="py-2.5 px-3 font-bold">Category</th>
                  <th className="py-2.5 px-3 font-bold text-right">Income</th>
                  <th className="py-2.5 px-3 font-bold text-right">Expense</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {monthTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                      No transactions recorded in {activePeriodObj.label}
                    </td>
                  </tr>
                ) : (
                  monthTransactions.map((tx) => {
                    const isIncome = tx.type === 'income';
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-2.5 px-3 whitespace-nowrap text-slate-600 dark:text-slate-400 font-medium">
                          {tx.date}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isIncome 
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400' 
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-400'
                          }`}>
                            {tx.type.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          {isIncome ? tx.source : tx.whereSpent || '-'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 max-w-[200px] truncate">
                          {tx.whatPurchased ? `${tx.whatPurchased} (${tx.reason})` : tx.reason}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {isIncome ? 'Income' : tx.category}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                          {isIncome ? formatINR(tx.amount) : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                          {!isIncome ? formatINR(tx.amount) : '-'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
