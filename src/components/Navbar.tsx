import React from 'react';
import { 
  Wallet, 
  Sun, 
  Moon, 
  User, 
  Database, 
  CloudOff, 
  RotateCcw,
  Sparkles,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  user: UserProfile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isSupabaseConnected: boolean;
  hasSampleData: boolean;
  onClearSampleData: () => void;
  onResetSampleData: () => void;
  onOpenSettings: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  user,
  darkMode,
  onToggleDarkMode,
  isSupabaseConnected,
  hasSampleData,
  onClearSampleData,
  onResetSampleData,
  onOpenSettings,
  onOpenAuth
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Tagline */}
          <div 
            onClick={() => onTabChange('dashboard')} 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  My<span className="text-emerald-500">Pocket</span>
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-400 rounded-md">
                  PRO
                </span>
              </div>
              <p className="hidden md:block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Know Your Money. Control Your Spending.
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'income', label: 'Income' },
              { id: 'expenses', label: 'Expenses' },
              { id: 'analytics', label: 'Analytics' },
              { id: 'reports', label: 'Monthly Reports' },
              { id: 'budget', label: 'Budgets' },
              { id: 'ledger', label: 'All Transactions' },
              { id: 'tools', label: 'Savings & Recurring' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  currentTab === tab.id
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/20 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Sample Data Banner / Clear Option */}
            {hasSampleData ? (
              <button
                onClick={onClearSampleData}
                title="Currently using sample data. Click to remove sample data and start fresh."
                className="hidden sm:flex items-center space-x-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Clear Sample Data</span>
              </button>
            ) : (
              <button
                onClick={onResetSampleData}
                title="Restore realistic demo data for testing"
                className="hidden sm:flex items-center space-x-1 text-xs font-medium px-2 py-1 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Load Sample Data</span>
              </button>
            )}

            {/* Supabase Status Pill */}
            <button
              onClick={onOpenSettings}
              title={isSupabaseConnected ? 'Connected to live Supabase PostgreSQL' : 'Local & Offline Mode (Click to configure Supabase)'}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                isSupabaseConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {isSupabaseConnected ? (
                <>
                  <Database className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                  <span className="hidden sm:inline">Supabase Live</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="hidden sm:inline">Private & Offline</span>
                </>
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              aria-label="Toggle dark mode"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* User Profile Avatar / Settings Button */}
            <button
              onClick={onOpenSettings}
              className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'G'}
              </div>
              <span className="hidden xl:block text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[100px] truncate">
                {user.fullName || 'User'}
              </span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
