-- ==============================================================================
-- MYPOCKET - PRODUCTION POSTGRESQL & SUPABASE DATABASE SCHEMA
-- "Know Your Money. Control Your Spending."
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. User Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL DEFAULT 'MyPocket User',
    avatar_url TEXT,
    currency TEXT NOT NULL DEFAULT 'INR',
    monthly_budget NUMERIC(12, 2) NOT NULL DEFAULT 50000.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Income Sources (Mandatory Predefined + Custom Sources)
CREATE TABLE IF NOT EXISTS public.income_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT false,
    color TEXT DEFAULT '#10b981',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Expense Categories (Predefined + Custom Categories)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    icon TEXT DEFAULT 'ShoppingBag',
    color TEXT DEFAULT '#6366f1',
    is_default BOOLEAN NOT NULL DEFAULT false,
    monthly_budget_limit NUMERIC(12, 2) DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Transactions Table (Income & Expenses)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    time TIME NOT NULL DEFAULT CURRENT_TIME,
    
    -- Income specific fields
    source TEXT, -- e.g. 'Daddy', 'Mummy', 'Freelancing', etc.
    
    -- Expense specific fields
    where_spent TEXT,    -- Merchant / Restaurant Name / Store
    what_purchased TEXT, -- Item name, e.g. "Chicken Fried Rice"
    category TEXT,       -- e.g. 'Food & Restaurants'
    payment_method TEXT DEFAULT 'UPI' CHECK (payment_method IN ('UPI', 'Cash', 'Credit Card', 'Debit Card', 'Net Banking', 'Other')),
    
    -- Common fields
    reason TEXT NOT NULL,       -- Reason for receiving or spending
    description TEXT,           -- Additional descriptive text
    notes TEXT,                 -- Extra notes
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Monthly Budgets
CREATE TABLE IF NOT EXISTS public.budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INTEGER NOT NULL CHECK (year >= 2020),
    monthly_limit NUMERIC(12, 2) NOT NULL DEFAULT 50000.00,
    category_limits JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, month, year)
);

-- 7. Recurring Transactions
CREATE TABLE IF NOT EXISTS public.recurring_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    name TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly')),
    source_or_category TEXT NOT NULL,
    next_due_date DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES — ABSOLUTE USER DATA ISOLATION
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.income_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring_transactions ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Income Sources Policies
CREATE POLICY "Users can view their income sources" ON public.income_sources FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert income sources" ON public.income_sources FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update income sources" ON public.income_sources FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete income sources" ON public.income_sources FOR DELETE USING (auth.uid() = user_id);

-- Categories Policies
CREATE POLICY "Users can view their categories" ON public.categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert categories" ON public.categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update categories" ON public.categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete categories" ON public.categories FOR DELETE USING (auth.uid() = user_id);

-- Transactions Policies
CREATE POLICY "Users can view their own transactions" ON public.transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own transactions" ON public.transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own transactions" ON public.transactions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own transactions" ON public.transactions FOR DELETE USING (auth.uid() = user_id);

-- Budgets Policies
CREATE POLICY "Users can view their budgets" ON public.budgets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their budgets" ON public.budgets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their budgets" ON public.budgets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their budgets" ON public.budgets FOR DELETE USING (auth.uid() = user_id);

-- Recurring Transactions Policies
CREATE POLICY "Users can view recurring transactions" ON public.recurring_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert recurring transactions" ON public.recurring_transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update recurring transactions" ON public.recurring_transactions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete recurring transactions" ON public.recurring_transactions FOR DELETE USING (auth.uid() = user_id);

-- ==============================================================================
-- AUTOMATIC INITIAL SEED TRIGGER FOR NEW USERS
-- Automatically injects Daddy, Mummy, Amul Akka, etc. & the 15 standard categories!
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- 1. Insert Profile
    INSERT INTO public.profiles (id, email, full_name, currency, monthly_budget)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        'INR',
        50000.00
    );

    -- 2. Insert Mandatory Predefined Income Sources
    INSERT INTO public.income_sources (user_id, name, is_default, color)
    VALUES
        (NEW.id, 'Daddy', true, '#3b82f6'),
        (NEW.id, 'Mummy', true, '#ec4899'),
        (NEW.id, 'Amul Akka', true, '#8b5cf6'),
        (NEW.id, 'Pedhamama', true, '#f59e0b'),
        (NEW.id, 'Babbu Mams', true, '#06b6d4'),
        (NEW.id, 'Konda Mama', true, '#10b981'),
        (NEW.id, 'Someone Else', true, '#6b7280');

    -- 3. Insert Predefined Expense Categories
    INSERT INTO public.categories (user_id, name, is_default, color)
    VALUES
        (NEW.id, 'Food & Restaurants', true, '#ef4444'),
        (NEW.id, 'Groceries', true, '#f97316'),
        (NEW.id, 'Transportation', true, '#f59e0b'),
        (NEW.id, 'Shopping', true, '#84cc16'),
        (NEW.id, 'Clothing', true, '#10b981'),
        (NEW.id, 'Mobile Recharge', true, '#06b6d4'),
        (NEW.id, 'College Expenses', true, '#3b82f6'),
        (NEW.id, 'Education & Courses', true, '#6366f1'),
        (NEW.id, 'Entertainment', true, '#8b5cf6'),
        (NEW.id, 'Personal Care', true, '#a855f7'),
        (NEW.id, 'Travel', true, '#d946ef'),
        (NEW.id, 'Medical', true, '#ec4899'),
        (NEW.id, 'Subscriptions', true, '#f43f5e'),
        (NEW.id, 'Gifts', true, '#e11d48'),
        (NEW.id, 'Other Expenses', true, '#64748b');

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger definition on Supabase auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
