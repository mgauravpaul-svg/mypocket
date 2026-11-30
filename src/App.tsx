import React, { useState, useEffect } from 'react';
import { 
  UserProfile, 
  Transaction, 
  IncomeSource, 
  ExpenseCategory, 
  MonthlyBudget, 
  RecurringTransaction, 
  SavingsGoal 
} from './types';
import { StorageService } from './lib/storage';
import { getSupabaseConfig, supabase } from './lib/supabase';

// Components
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { FloatingAddButton } from './components/FloatingAddButton';

// Modals
import { AddIncomeModal } from './components/AddIncomeModal';
import { AddExpenseModal } from './components/AddExpenseModal';
import { AddCustomSourceModal } from './components/AddCustomSourceModal';
import { AddCustomCategoryModal } from './components/AddCustomCategoryModal';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { EditTransactionModal } from './components/EditTransactionModal';

// Views
import { DashboardView } from './views/DashboardView';
import { IncomeView } from './views/IncomeView';
import { ExpenseView } from './views/ExpenseView';
import { AnalyticsView } from './views/AnalyticsView';
import { MonthlyReportView } from './views/MonthlyReportView';
import { BudgetView } from './views/BudgetView';
import { AllTransactionsView } from './views/AllTransactionsView';
import { SavingsRecurringView } from './views/SavingsRecurringView';
import { SettingsView } from './views/SettingsView';
import { LandingPage } from './views/LandingPage';

export function App() {
  // App state
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [user, setUser] = useState<UserProfile>(StorageService.getUserProfile());
  const [sources, setSources] = useState<IncomeSource[]>(StorageService.getIncomeSources());
  const [categories, setCategories] = useState<ExpenseCategory[]>(StorageService.getCategories());
  const [transactions, setTransactions] = useState<Transaction[]>(StorageService.getTransactions());
  const [budget, setBudget] = useState<MonthlyBudget>(StorageService.getBudget());
  const [recurring, setRecurring] = useState<RecurringTransaction[]>(StorageService.getRecurringTransactions());
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(StorageService.getSavingsGoals());
  const [darkMode, setDarkMode] = useState<boolean>(StorageService.getDarkMode());

  // Supabase status
  const supabaseConfig = getSupabaseConfig();
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(supabaseConfig.isConfigured);

  // Modal states
  const [isAddIncomeOpen, setIsAddIncomeOpen] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isAddCustomSourceOpen, setIsAddCustomSourceOpen] = useState(false);
  const [isAddCustomCategoryOpen, setIsAddCustomCategoryOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isLandingPage, setIsLandingPage] = useState(false);

  // Apply dark mode on initial mount
  useEffect(() => {
    StorageService.setDarkMode(darkMode);
  }, [darkMode]);

  // Toast notification for saving status
  const [toastMessage, setToastMessage] = useState<string>('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };

  // Sync state from storage whenever updated
  const refreshState = () => {
    setUser(StorageService.getUserProfile());
    setSources(StorageService.getIncomeSources());
    setCategories(StorageService.getCategories());
    setTransactions(StorageService.getTransactions());
    setBudget(StorageService.getBudget());
    setRecurring(StorageService.getRecurringTransactions());
    setSavingsGoals(StorageService.getSavingsGoals());
  };

  useEffect(() => {
    const handleStorageChange = () => refreshState();
    window.addEventListener('mypocket_data_changed', handleStorageChange);
    return () => window.removeEventListener('mypocket_data_changed', handleStorageChange);
  }, []);

  // Handlers for transactions
  const handleAddTransaction = (txData: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    const created = StorageService.addTransaction(txData);
    refreshState();
    showToast(
      created.type === 'income'
        ? `✅ ₹${created.amount.toLocaleString('en-IN')} income from ${created.source} saved permanently!`
        : `✅ ₹${created.amount.toLocaleString('en-IN')} spent at ${created.whereSpent || 'Merchant'} saved permanently!`
    );
  };

  const handleUpdateTransaction = (id: string, updates: Partial<Transaction>) => {
    StorageService.updateTransaction(id, updates);
    refreshState();
    showToast('✅ Transaction updated and saved permanently!');
  };

  const handleDeleteTransaction = (id: string) => {
    StorageService.deleteTransaction(id);
    refreshState();
    showToast('🗑️ Transaction removed and balance updated.');
  };

  // Handlers for custom sources & categories
  const handleAddCustomSource = (name: string, color?: string) => {
    StorageService.addIncomeSource(name, color);
    refreshState();
  };

  const handleAddCustomCategory = (name: string, color?: string, icon?: string, limit?: number) => {
    StorageService.addCategory(name, color, icon, limit);
    refreshState();
  };

  const handleUpdateCategoryLimit = (categoryId: string, limit: number | undefined) => {
    StorageService.updateCategoryLimit(categoryId, limit);
    refreshState();
  };

  // Handlers for budget, recurring & savings
  const handleSaveBudget = (newBudget: MonthlyBudget) => {
    StorageService.saveBudget(newBudget);
    refreshState();
  };

  const handleAddRecurring = (item: Omit<RecurringTransaction, 'id'>) => {
    StorageService.addRecurringTransaction(item);
    refreshState();
  };

  const handleDeleteRecurring = (id: string) => {
    StorageService.deleteRecurringTransaction(id);
    refreshState();
  };

  const handleAddSavingsGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    StorageService.addSavingsGoal(goal);
    refreshState();
  };

  const handleUpdateSavingsProgress = (id: string, amt: number) => {
    StorageService.updateSavingsGoalProgress(id, amt);
    refreshState();
  };

  const handleDeleteSavingsGoal = (id: string) => {
    StorageService.deleteSavingsGoal(id);
    refreshState();
  };

  // Clean Sample Data for Pristine Production Use
  const handleClearSampleData = () => {
    StorageService.clearAllSampleData();
    refreshState();
  };

  // Reset to realistic sample data
  const handleResetSampleData = () => {
    StorageService.resetToSampleData();
    refreshState();
  };

  const handleToggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    StorageService.setDarkMode(next);
  };

  const hasSampleData = transactions.length > 0;

  // Render Public Landing Page
  if (isLandingPage) {
    return (
      <LandingPage
        onEnterApp={() => setIsLandingPage(false)}
        onLogin={(email, pass) => {
          const updatedUser = { ...user, email };
          StorageService.setUserProfile(updatedUser);
          setUser(updatedUser);
          setIsLandingPage(false);
        }}
        onRegister={(email, pass, name) => {
          const updatedUser = { ...user, email, fullName: name };
          StorageService.setUserProfile(updatedUser);
          setUser(updatedUser);
          setIsLandingPage(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 transition-colors flex flex-col font-sans">
      
      {/* Top Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        onTabChange={(tab) => setCurrentTab(tab)}
        user={user}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        isSupabaseConnected={isSupabaseConnected}
        hasSampleData={hasSampleData}
        onClearSampleData={handleClearSampleData}
        onResetSampleData={handleResetSampleData}
        onOpenSettings={() => setCurrentTab('settings')}
        onOpenAuth={() => setIsLandingPage(true)}
      />

      {/* Floating Save Confirmation Toast */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-slate-900/95 dark:bg-emerald-950/95 text-white border border-slate-700 dark:border-emerald-700 shadow-2xl text-xs font-bold flex items-center space-x-2 animate-in fade-in slide-in-from-top-4 backdrop-blur-md">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {currentTab === 'dashboard' && (
          <DashboardView
            user={user}
            transactions={transactions}
            budget={budget}
            onOpenAddIncome={() => setIsAddIncomeOpen(true)}
            onOpenAddExpense={() => setIsAddExpenseOpen(true)}
            onSelectTransaction={(tx) => setSelectedTransaction(tx)}
            onViewAllTransactions={() => setCurrentTab('ledger')}
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        )}

        {currentTab === 'income' && (
          <IncomeView
            transactions={transactions}
            sources={sources}
            onOpenAddIncome={() => setIsAddIncomeOpen(true)}
            onOpenAddCustomSource={() => setIsAddCustomSourceOpen(true)}
            onSelectTransaction={(tx) => setSelectedTransaction(tx)}
          />
        )}

        {currentTab === 'expenses' && (
          <ExpenseView
            transactions={transactions}
            categories={categories}
            onOpenAddExpense={() => setIsAddExpenseOpen(true)}
            onOpenAddCustomCategory={() => setIsAddCustomCategoryOpen(true)}
            onSelectTransaction={(tx) => setSelectedTransaction(tx)}
          />
        )}

        {currentTab === 'analytics' && (
          <AnalyticsView
            transactions={transactions}
            sources={sources}
            categories={categories}
          />
        )}

        {currentTab === 'reports' && (
          <MonthlyReportView
            user={user}
            transactions={transactions}
          />
        )}

        {currentTab === 'budget' && (
          <BudgetView
            budget={budget}
            categories={categories}
            transactions={transactions}
            onSaveBudget={handleSaveBudget}
            onUpdateCategoryLimit={handleUpdateCategoryLimit}
          />
        )}

        {currentTab === 'ledger' && (
          <AllTransactionsView
            transactions={transactions}
            sources={sources}
            categories={categories}
            onSelectTransaction={(tx) => setSelectedTransaction(tx)}
            onOpenAddIncome={() => setIsAddIncomeOpen(true)}
            onOpenAddExpense={() => setIsAddExpenseOpen(true)}
          />
        )}

        {currentTab === 'tools' && (
          <SavingsRecurringView
            recurring={recurring}
            savingsGoals={savingsGoals}
            transactions={transactions}
            onAddRecurring={handleAddRecurring}
            onDeleteRecurring={handleDeleteRecurring}
            onAddSavingsGoal={handleAddSavingsGoal}
            onUpdateSavingsProgress={handleUpdateSavingsProgress}
            onDeleteSavingsGoal={handleDeleteSavingsGoal}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsView
            user={user}
            darkMode={darkMode}
            onToggleDarkMode={handleToggleDarkMode}
            onUpdateProfile={(p) => {
              StorageService.setUserProfile(p);
              setUser(p);
            }}
            onClearSampleData={handleClearSampleData}
            onResetSampleData={handleResetSampleData}
            onLogout={() => setIsLandingPage(true)}
          />
        )}
      </main>

      {/* Floating Action Button (+) */}
      <FloatingAddButton
        onAddIncome={() => setIsAddIncomeOpen(true)}
        onAddExpense={() => setIsAddExpenseOpen(true)}
      />

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={(tab) => setCurrentTab(tab)}
      />

      {/* MODALS */}
      {isAddIncomeOpen && (
        <AddIncomeModal
          isOpen={isAddIncomeOpen}
          onClose={() => setIsAddIncomeOpen(false)}
          sources={sources}
          onAddTransaction={handleAddTransaction}
          onOpenAddCustomSource={() => setIsAddCustomSourceOpen(true)}
        />
      )}

      {isAddExpenseOpen && (
        <AddExpenseModal
          isOpen={isAddExpenseOpen}
          onClose={() => setIsAddExpenseOpen(false)}
          categories={categories}
          onAddTransaction={handleAddTransaction}
          onOpenAddCustomCategory={() => setIsAddCustomCategoryOpen(true)}
        />
      )}

      {isAddCustomSourceOpen && (
        <AddCustomSourceModal
          isOpen={isAddCustomSourceOpen}
          onClose={() => setIsAddCustomSourceOpen(false)}
          onSave={handleAddCustomSource}
        />
      )}

      {isAddCustomCategoryOpen && (
        <AddCustomCategoryModal
          isOpen={isAddCustomCategoryOpen}
          onClose={() => setIsAddCustomCategoryOpen(false)}
          onSave={handleAddCustomCategory}
        />
      )}

      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onEdit={(tx) => {
            setSelectedTransaction(null);
            setEditingTransaction(tx);
          }}
          onDelete={handleDeleteTransaction}
        />
      )}

      {editingTransaction && (
        <EditTransactionModal
          transaction={editingTransaction}
          isOpen={Boolean(editingTransaction)}
          onClose={() => setEditingTransaction(null)}
          sources={sources}
          categories={categories}
          onSave={handleUpdateTransaction}
        />
      )}

    </div>
  );
}

export default App;
