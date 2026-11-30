import React, { useState } from 'react';
import { 
  X, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Calendar, 
  Clock, 
  MapPin, 
  ShoppingBag, 
  CreditCard, 
  FileText, 
  Trash2, 
  Edit3, 
  AlertTriangle 
} from 'lucide-react';
import { Transaction } from '../types';
import { formatINR, formatDate, formatTime } from '../lib/formatters';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onEdit,
  onDelete
}) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  if (!transaction) return null;

  const isIncome = transaction.type === 'income';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        
        {/* Receipt Header */}
        <div className={`p-6 text-white text-center relative ${
          isIncome 
            ? 'bg-gradient-to-br from-emerald-600 to-teal-700' 
            : 'bg-gradient-to-br from-rose-600 to-red-700'
        }`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-12 h-12 mx-auto rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mb-3">
            {isIncome ? (
              <ArrowDownLeft className="w-7 h-7 stroke-[2.5]" />
            ) : (
              <ArrowUpRight className="w-7 h-7 stroke-[2.5]" />
            )}
          </div>

          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20">
            {isIncome ? 'Income Received' : 'Expense Recorded'}
          </span>

          <h2 className="text-3xl font-extrabold mt-2 tracking-tight">
            {formatINR(transaction.amount, true)}
          </h2>

          <p className="text-xs text-white/80 mt-1 font-medium">
            {isIncome 
              ? `From ${transaction.source || 'Direct Transfer'}` 
              : `At ${transaction.whereSpent || 'Merchant'}`}
          </p>
        </div>

        {/* Delete Confirmation Banner */}
        {showConfirmDelete ? (
          <div className="p-5 bg-rose-50 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-900 animate-in fade-in">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-rose-900 dark:text-rose-200">Delete this transaction?</h4>
                <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                  This will permanently remove the record and update your account balance and monthly reports.
                </p>
                <div className="flex items-center space-x-2 mt-3">
                  <button
                    onClick={() => {
                      onDelete(transaction.id);
                      onClose();
                    }}
                    className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                  >
                    Yes, Delete Permanently
                  </button>
                  <button
                    onClick={() => setShowConfirmDelete(false)}
                    className="px-3.5 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-300 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Receipt Details Body */}
        <div className="p-6 space-y-4 text-sm divide-y divide-slate-100 dark:divide-slate-800">
          
          <div className="grid grid-cols-2 gap-4 pb-1">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Date</span>
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">{formatDate(transaction.date)}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Time</span>
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">{formatTime(transaction.time)}</span>
              </div>
            </div>
          </div>

          {/* Details List */}
          <div className="pt-3 space-y-3">
            {isIncome ? (
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Income Source:</span>
                <span className="font-bold text-slate-900 dark:text-white px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                  {transaction.source || 'Someone Else'}
                </span>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Merchant / Store:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{transaction.whereSpent || '-'}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Purchased Item:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{transaction.whatPurchased || '-'}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Category:</span>
                  <span className="font-semibold text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/40">
                    {transaction.category || 'General'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Payment Mode:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{transaction.paymentMethod || 'UPI'}</span>
                </div>
              </>
            )}

            <div className="flex justify-between items-start text-xs pt-1">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Reason:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 text-right max-w-[65%]">
                {transaction.reason}
              </span>
            </div>

            {transaction.description && (
              <div className="flex justify-between items-start text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Description:</span>
                <span className="text-slate-600 dark:text-slate-400 text-right max-w-[65%]">
                  {transaction.description}
                </span>
              </div>
            )}

            {transaction.notes && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800">
                <span className="font-bold text-slate-700 dark:text-slate-200 block mb-0.5">Notes:</span>
                {transaction.notes}
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="pt-4 flex items-center space-x-3">
            <button
              onClick={() => {
                onEdit(transaction);
                onClose();
              }}
              className="flex-1 py-2.5 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl font-bold text-xs text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-center space-x-2"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Details</span>
            </button>
            <button
              onClick={() => setShowConfirmDelete(true)}
              className="py-2.5 px-4 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-400 rounded-xl font-bold text-xs transition-colors flex items-center space-x-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
