import {
  Transaction,
  IncomeSource,
  ExpenseCategory,
  UserProfile,
  MonthlyBudget,
  RecurringTransaction,
  SavingsGoal
} from '../types';
import {
  INITIAL_INCOME_SOURCES,
  INITIAL_CATEGORIES,
  INITIAL_TRANSACTIONS,
  INITIAL_RECURRING,
  INITIAL_SAVINGS_GOALS
} from './sampleData';

const KEYS = {
  USER: 'mypocket_profile_v2',
  TRANSACTIONS: 'mypocket_transactions_v2',
  SOURCES: 'mypocket_sources_v2',
  CATEGORIES: 'mypocket_categories_v2',
  BUDGET: 'mypocket_budget_v2',
  RECURRING: 'mypocket_recurring_v2',
  SAVINGS: 'mypocket_savings_v2',
  DARK_MODE: 'mypocket_dark_mode_v2'
};

const DEFAULT_USER: UserProfile = {
  id: 'user-demo-1',
  email: 'gaurav.pocket@example.com',
  fullName: 'Gaurav Paul',
  currency: 'INR',
  monthlyBudget: 12000
};

// Safe JSON parser
function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return fallback;
  }
}

function safeSet<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('mypocket_data_changed'));
  } catch (e) {
    console.error(`Error saving ${key} to storage:`, e);
  }
}

export const StorageService = {
  // Profile
  getUserProfile(): UserProfile {
    return safeGet<UserProfile>(KEYS.USER, DEFAULT_USER);
  },
  setUserProfile(profile: UserProfile): void {
    safeSet(KEYS.USER, profile);
  },

  // Income Sources
  getIncomeSources(): IncomeSource[] {
    return safeGet<IncomeSource[]>(KEYS.SOURCES, INITIAL_INCOME_SOURCES);
  },
  saveIncomeSources(sources: IncomeSource[]): void {
    safeSet(KEYS.SOURCES, sources);
  },
  addIncomeSource(name: string, color?: string): IncomeSource {
    const sources = this.getIncomeSources();
    const existing = sources.find(s => s.name.toLowerCase() === name.trim().toLowerCase());
    if (existing) return existing;

    const newSource: IncomeSource = {
      id: 'src-' + Date.now(),
      name: name.trim(),
      isDefault: false,
      color: color || '#10b981'
    };
    const updated = [...sources, newSource];
    this.saveIncomeSources(updated);
    return newSource;
  },
  deleteIncomeSource(id: string): void {
    const sources = this.getIncomeSources().filter(s => s.id !== id);
    this.saveIncomeSources(sources);
  },

  // Expense Categories
  getCategories(): ExpenseCategory[] {
    return safeGet<ExpenseCategory[]>(KEYS.CATEGORIES, INITIAL_CATEGORIES);
  },
  saveCategories(categories: ExpenseCategory[]): void {
    safeSet(KEYS.CATEGORIES, categories);
  },
  addCategory(name: string, color?: string, icon?: string, monthlyLimit?: number): ExpenseCategory {
    const categories = this.getCategories();
    const existing = categories.find(c => c.name.toLowerCase() === name.trim().toLowerCase());
    if (existing) return existing;

    const newCat: ExpenseCategory = {
      id: 'cat-' + Date.now(),
      name: name.trim(),
      color: color || '#6366f1',
      icon: icon || 'Tag',
      isDefault: false,
      monthlyLimit
    };
    const updated = [...categories, newCat];
    this.saveCategories(updated);
    return newCat;
  },
  updateCategoryLimit(id: string, limit: number | undefined): void {
    const categories = this.getCategories().map(c => 
      c.id === id ? { ...c, monthlyLimit: limit } : c
    );
    this.saveCategories(categories);
  },

  // Transactions
  getTransactions(): Transaction[] {
    return safeGet<Transaction[]>(KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
  },
  saveTransactions(transactions: Transaction[]): void {
    safeSet(KEYS.TRANSACTIONS, transactions);
  },
  addTransaction(tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Transaction {
    const transactions = this.getTransactions();
    const newTx: Transaction = {
      ...tx,
      id: 'tx-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const updated = [newTx, ...transactions];
    this.saveTransactions(updated);
    return newTx;
  },
  updateTransaction(id: string, updates: Partial<Transaction>): Transaction | null {
    const transactions = this.getTransactions();
    let updatedTx: Transaction | null = null;
    const updated = transactions.map(t => {
      if (t.id === id) {
        updatedTx = { ...t, ...updates, updatedAt: new Date().toISOString() };
        return updatedTx;
      }
      return t;
    });
    this.saveTransactions(updated);
    return updatedTx;
  },
  deleteTransaction(id: string): void {
    const transactions = this.getTransactions().filter(t => t.id !== id);
    this.saveTransactions(transactions);
  },

  // Monthly Budget: Defaults to December 2026
  getBudget(): MonthlyBudget {
    const fallback: MonthlyBudget = {
      id: 'budget-default',
      userId: 'demo-user',
      month: 12,
      year: 2026,
      monthlyLimit: 12000,
      categoryLimits: {
        'Food & Restaurants': 4500,
        'Shopping': 2500,
        'Transportation': 1500,
        'Entertainment': 1000
      }
    };
    return safeGet<MonthlyBudget>(KEYS.BUDGET, fallback);
  },
  saveBudget(budget: MonthlyBudget): void {
    safeSet(KEYS.BUDGET, budget);
  },

  // Recurring Transactions
  getRecurringTransactions(): RecurringTransaction[] {
    return safeGet<RecurringTransaction[]>(KEYS.RECURRING, INITIAL_RECURRING);
  },
  saveRecurringTransactions(items: RecurringTransaction[]): void {
    safeSet(KEYS.RECURRING, items);
  },
  addRecurringTransaction(item: Omit<RecurringTransaction, 'id'>): RecurringTransaction {
    const items = this.getRecurringTransactions();
    const newItem: RecurringTransaction = {
      ...item,
      id: 'rec-' + Date.now()
    };
    this.saveRecurringTransactions([...items, newItem]);
    return newItem;
  },
  deleteRecurringTransaction(id: string): void {
    const items = this.getRecurringTransactions().filter(i => i.id !== id);
    this.saveRecurringTransactions(items);
  },

  // Savings Goals
  getSavingsGoals(): SavingsGoal[] {
    return safeGet<SavingsGoal[]>(KEYS.SAVINGS, INITIAL_SAVINGS_GOALS);
  },
  saveSavingsGoals(goals: SavingsGoal[]): void {
    safeSet(KEYS.SAVINGS, goals);
  },
  addSavingsGoal(goal: Omit<SavingsGoal, 'id'>): SavingsGoal {
    const goals = this.getSavingsGoals();
    const newGoal: SavingsGoal = {
      ...goal,
      id: 'goal-' + Date.now()
    };
    this.saveSavingsGoals([...goals, newGoal]);
    return newGoal;
  },
  updateSavingsGoalProgress(id: string, addedAmount: number): void {
    const goals = this.getSavingsGoals().map(g => {
      if (g.id === id) {
        return { ...g, currentAmount: Math.max(0, g.currentAmount + addedAmount) };
      }
      return g;
    });
    this.saveSavingsGoals(goals);
  },
  deleteSavingsGoal(id: string): void {
    const goals = this.getSavingsGoals().filter(g => g.id !== id);
    this.saveSavingsGoals(goals);
  },

  // Dark Mode
  getDarkMode(): boolean {
    const saved = localStorage.getItem(KEYS.DARK_MODE);
    if (saved !== null) {
      return saved === 'true';
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  },
  setDarkMode(isDark: boolean): void {
    localStorage.setItem(KEYS.DARK_MODE, isDark ? 'true' : 'false');
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  // Data Management: Clear Sample Data for clean production use
  clearAllSampleData(): void {
    this.saveTransactions([]);
    this.saveRecurringTransactions([]);
    this.saveSavingsGoals([]);
  },

  // Reset to full sample data for testing/demo
  resetToSampleData(): void {
    this.saveIncomeSources(INITIAL_INCOME_SOURCES);
    this.saveCategories(INITIAL_CATEGORIES);
    this.saveTransactions(INITIAL_TRANSACTIONS);
    this.saveRecurringTransactions(INITIAL_RECURRING);
    this.saveSavingsGoals(INITIAL_SAVINGS_GOALS);
  },

  // Export Complete Backup JSON
  exportBackup(): string {
    const backup = {
      app: 'MyPocket',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      profile: this.getUserProfile(),
      sources: this.getIncomeSources(),
      categories: this.getCategories(),
      transactions: this.getTransactions(),
      budget: this.getBudget(),
      recurring: this.getRecurringTransactions(),
      savings: this.getSavingsGoals()
    };
    return JSON.stringify(backup, null, 2);
  },

  // Import Backup JSON
  importBackup(jsonString: string): { success: boolean; message: string } {
    try {
      const data = JSON.parse(jsonString);
      if (!data || data.app !== 'MyPocket') {
        return { success: false, message: 'Invalid MyPocket backup format.' };
      }
      if (Array.isArray(data.sources)) this.saveIncomeSources(data.sources);
      if (Array.isArray(data.categories)) this.saveCategories(data.categories);
      if (Array.isArray(data.transactions)) this.saveTransactions(data.transactions);
      if (data.budget) this.saveBudget(data.budget);
      if (Array.isArray(data.recurring)) this.saveRecurringTransactions(data.recurring);
      if (Array.isArray(data.savings)) this.saveSavingsGoals(data.savings);
      if (data.profile) this.setUserProfile(data.profile);
      return { success: true, message: `Successfully restored ${data.transactions?.length || 0} transactions!` };
    } catch (e: any) {
      return { success: false, message: 'Error parsing backup file: ' + e.message };
    }
  }
};
