import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Database, 
  Trash2, 
  RotateCcw, 
  Download, 
  Upload, 
  Save, 
  User, 
  Sun, 
  Moon, 
  Lock, 
  LogOut, 
  CheckCircle2, 
  AlertTriangle,
  ExternalLink,
  Sparkles,
  Key
} from 'lucide-react';
import { UserProfile } from '../types';
import { StorageService } from '../lib/storage';
import { getSupabaseConfig } from '../lib/supabase';

interface SettingsViewProps {
  user: UserProfile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onUpdateProfile: (profile: UserProfile) => void;
  onClearSampleData: () => void;
  onResetSampleData: () => void;
  onLogout: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  darkMode,
  onToggleDarkMode,
  onUpdateProfile,
  onClearSampleData,
  onResetSampleData,
  onLogout
}) => {
  // Profile form
  const [fullName, setFullName] = useState(user.fullName || 'Gaurav Paul');
  const [email, setEmail] = useState(user.email || 'gaurav.pocket@example.com');
  const [monthlyBudget, setMonthlyBudget] = useState(user.monthlyBudget.toString());

  // Supabase runtime config
  const initialConfig = getSupabaseConfig();
  const [supabaseUrl, setSupabaseUrl] = useState(initialConfig.url);
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(initialConfig.anonKey);
  const [supabaseStatus, setSupabaseStatus] = useState<string>('');

  // Notifications
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Handle Profile Update
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const budgetNum = parseFloat(monthlyBudget) || 15000;
    const updated: UserProfile = {
      ...user,
      fullName: fullName.trim(),
      email: email.trim(),
      monthlyBudget: budgetNum
    };
    onUpdateProfile(updated);
    setSuccessMsg('Profile settings saved successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Handle Supabase Credentials Save
  const handleSaveSupabaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (supabaseUrl && supabaseAnonKey) {
      localStorage.setItem('mypocket_supabase_url', supabaseUrl.trim());
      localStorage.setItem('mypocket_supabase_anon_key', supabaseAnonKey.trim());
      setSupabaseStatus('Supabase configuration saved! Reloading client...');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } else {
      localStorage.removeItem('mypocket_supabase_url');
      localStorage.removeItem('mypocket_supabase_anon_key');
      setSupabaseStatus('Switched to local offline mode.');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  // Handle Backup Export
  const handleExportBackup = () => {
    const jsonStr = StorageService.exportBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MyPocket_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSuccessMsg('Encrypted backup JSON downloaded successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Handle Backup Import
  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const res = StorageService.importBackup(content);
      if (res.success) {
        setSuccessMsg(res.message);
        setTimeout(() => window.location.reload(), 1500);
      } else {
        setErrorMsg(res.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12 max-w-4xl mx-auto animate-in fade-in duration-200">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Account & Security Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Personal profile, Supabase database integration & data privacy controls.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 text-xs font-bold flex items-center space-x-2 border border-emerald-200 dark:border-emerald-800">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 text-xs font-bold flex items-center space-x-2 border border-rose-200 dark:border-rose-800">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. PERSONAL PROFILE */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Personal Profile</h3>
            <p className="text-xs text-slate-400">Used for your monthly PDF bank statement header and greeting</p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Full Legal Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Default Monthly Budget (₹)
              </label>
              <input
                type="number"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Default Currency
              </label>
              <input
                type="text"
                disabled
                value="Indian Rupee (₹ INR)"
                className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 font-bold"
              />
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile Settings</span>
          </button>
        </form>
      </div>

      {/* 2. SUPABASE POSTGRESQL INTEGRATION */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Supabase PostgreSQL Integration</h3>
            <p className="text-xs text-slate-400">Connect to your Supabase project with Row Level Security (RLS) data isolation</p>
          </div>
        </div>

        <form onSubmit={handleSaveSupabaseConfig} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Supabase Project URL
            </label>
            <input
              type="text"
              placeholder="https://xyzcompany.supabase.co"
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Supabase Anon Public Key
            </label>
            <input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={supabaseAnonKey}
              onChange={(e) => setSupabaseAnonKey(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="flex items-center space-x-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 font-bold rounded-xl shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Credentials & Reconnect</span>
            </button>

            {supabaseUrl && (
              <button
                type="button"
                onClick={() => {
                  setSupabaseUrl('');
                  setSupabaseAnonKey('');
                  localStorage.removeItem('mypocket_supabase_url');
                  localStorage.removeItem('mypocket_supabase_anon_key');
                  window.location.reload();
                }}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl transition-all"
              >
                Reset to Offline Local Mode
              </button>
            )}
          </div>

          {supabaseStatus && (
            <p className="text-xs font-semibold text-emerald-600">{supabaseStatus}</p>
          )}

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-[11px] text-slate-500 border border-slate-200 dark:border-slate-700 space-y-1">
            <p className="font-bold text-slate-700 dark:text-slate-300">Schema Deployment Note:</p>
            <p>
              Run the SQL file located in <code>supabase/schema.sql</code> in your Supabase SQL Editor. It automatically configures Row Level Security, tables and automatic triggers!
            </p>
          </div>
        </form>
      </div>

      {/* 3. DATA CLEANING & REAL PRODUCTION MODE */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Production Readiness & Sample Data</h3>
            <p className="text-xs text-slate-400">Clear sample demonstration records before entering your actual personal finances</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* Clear Sample Data Box */}
          <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-2">
            <h4 className="font-extrabold text-xs text-rose-900 dark:text-rose-200 flex items-center space-x-1.5">
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>Clear All Sample Data</span>
            </h4>
            <p className="text-[11px] text-rose-700 dark:text-rose-300">
              Removes all demo income and expenses, leaving your predefined categories, sources & pristine zero balance.
            </p>
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to remove all sample transactions? This will give you a clean slate.')) {
                  onClearSampleData();
                }
              }}
              className="mt-2 w-full py-2.5 px-3 bg-rose-600 hover:bg-rose-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
            >
              Clear Sample Data Now
            </button>
          </div>

          {/* Restore Sample Data Box */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
            <h4 className="font-extrabold text-xs text-slate-900 dark:text-white flex items-center space-x-1.5">
              <RotateCcw className="w-4 h-4 text-slate-600" />
              <span>Restore Realistic Demo Data</span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Re-populates realistic Indian transactions from Daddy, Mummy, Zudio, Subway & Jio for testing.
            </p>
            <button
              onClick={() => {
                if (window.confirm('Restore sample demonstration data?')) {
                  onResetSampleData();
                }
              }}
              className="mt-2 w-full py-2.5 px-3 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-bold text-xs rounded-xl transition-all"
            >
              Restore Demo Data
            </button>
          </div>

        </div>
      </div>

      {/* 4. BACKUP & RESTORE */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">Backup & Restore</h3>
            <p className="text-xs text-slate-400">Export offline JSON copies or transfer data to another phone or computer</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={handleExportBackup}
            className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Encrypted JSON Backup</span>
          </button>

          <label className="flex items-center space-x-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl cursor-pointer transition-all">
            <Upload className="w-4 h-4" />
            <span>Restore From JSON Backup</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* 5. APP APPEARANCE & LOGOUT */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">Dark Theme & Styling</h4>
          <p className="text-xs text-slate-400">Switch between dark wallet styling and clean light mode</p>
        </div>

        <button
          onClick={onToggleDarkMode}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-200 transition-colors"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>

    </div>
  );
};
