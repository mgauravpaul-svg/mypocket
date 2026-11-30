import React, { useState, useRef, useEffect } from 'react';
import { Plus, ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';

interface FloatingAddButtonProps {
  onAddIncome: () => void;
  onAddExpense: () => void;
}

export const FloatingAddButton: React.FC<FloatingAddButtonProps> = ({
  onAddIncome,
  onAddExpense
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="fixed bottom-20 lg:bottom-8 right-5 sm:right-8 z-40 flex flex-col items-end">
      
      {/* Expanded Speed-Dial Options */}
      {isOpen && (
        <div className="flex flex-col items-end space-y-3 mb-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          
          {/* Add Income Option */}
          <button
            onClick={() => {
              setIsOpen(false);
              onAddIncome();
            }}
            className="flex items-center space-x-2.5 px-4 py-2.5 rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700 active:scale-95 transition-all"
          >
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-wide pr-1">Add Income</span>
          </button>

          {/* Add Expense Option */}
          <button
            onClick={() => {
              setIsOpen(false);
              onAddExpense();
            }}
            className="flex items-center space-x-2.5 px-4 py-2.5 rounded-full bg-rose-600 text-white shadow-lg shadow-rose-600/30 hover:bg-rose-700 active:scale-95 transition-all"
          >
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-wide pr-1">Add Expense</span>
          </button>

        </div>
      )}

      {/* Main Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Add transaction"
        className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl shadow-emerald-600/30 transition-all transform active:scale-90 ${
          isOpen 
            ? 'bg-slate-800 rotate-45 dark:bg-slate-700' 
            : 'bg-emerald-500 hover:bg-emerald-600 hover:scale-105'
        }`}
      >
        <Plus className="w-7 h-7 stroke-[2.5]" />
      </button>
    </div>
  );
};
