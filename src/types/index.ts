export type TransactionType = 'income' | 'expense';

export type PaymentMethod = 'UPI' | 'Cash' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Other';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  currency: string;
  monthlyBudget: number;
}

export interface IncomeSource {
  id: string;
  name: string;
  isDefault: boolean;
  color?: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
  icon?: string;
  color: string;
  isDefault: boolean;
  monthlyLimit?: number;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm:ss or HH:mm
  
  // Income specific
  source?: string;
  
  // Expense specific
  whereSpent?: string;    // Merchant / Restaurant
  whatPurchased?: string; // Product / Service
  category?: string;      // Category name
  paymentMethod?: PaymentMethod;
  
  // Common details
  reason: string;
  description?: string;
  notes?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyBudget {
  id: string;
  userId: string;
  month: number; // 1 - 12
  year: number;
  monthlyLimit: number;
  categoryLimits: Record<string, number>;
}

export interface RecurringTransaction {
  id: string;
  userId: string;
  type: TransactionType;
  name: string;
  amount: number;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  sourceOrCategory: string;
  nextDueDate: string;
  isActive: boolean;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  color: string;
}

export type DateFilterType = 'today' | 'week' | 'month' | 'prev_month' | 'custom' | 'all';

export interface TransactionFilter {
  type?: 'all' | 'income' | 'expense';
  dateRange: DateFilterType;
  startDate?: string;
  endDate?: string;
  category?: string;
  source?: string;
  paymentMethod?: string;
  searchQuery?: string;
  sortBy: 'date' | 'amount';
  sortDirection: 'asc' | 'desc';
}

export const MANDATORY_INCOME_SOURCES: string[] = [
  'Daddy',
  'Mummy',
  'Amul Akka',
  'Pedhamama',
  'Babbu Mams',
  'Konda Mama',
  'Someone Else'
];

export const PREDEFINED_EXPENSE_CATEGORIES: { name: string; color: string; icon: string }[] = [
  { name: 'Food & Restaurants', color: '#ef4444', icon: 'Utensils' },
  { name: 'Groceries', color: '#f97316', icon: 'ShoppingBag' },
  { name: 'Transportation', color: '#f59e0b', icon: 'Car' },
  { name: 'Shopping', color: '#84cc16', icon: 'Tag' },
  { name: 'Clothing', color: '#10b981', icon: 'Shirt' },
  { name: 'Mobile Recharge', color: '#06b6d4', icon: 'Smartphone' },
  { name: 'College Expenses', color: '#3b82f6', icon: 'GraduationCap' },
  { name: 'Education & Courses', color: '#6366f1', icon: 'BookOpen' },
  { name: 'Entertainment', color: '#8b5cf6', icon: 'Film' },
  { name: 'Personal Care', color: '#a855f7', icon: 'Smile' },
  { name: 'Travel', color: '#d946ef', icon: 'Plane' },
  { name: 'Medical', color: '#ec4899', icon: 'HeartPulse' },
  { name: 'Subscriptions', color: '#f43f5e', icon: 'Tv' },
  { name: 'Gifts', color: '#e11d48', icon: 'Gift' },
  { name: 'Other Expenses', color: '#64748b', icon: 'MoreHorizontal' },
];
