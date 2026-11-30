# MyPocket — Personal Finance & Expense Manager
> **Tagline:** *Know Your Money. Control Your Spending.*  
> **Default Currency:** Indian Rupee (₹)  
> **Primary Platform:** Android Mobile + Desktop / Tablet Web  

---

## 🌟 Overview
**MyPocket** is a modern, production-ready personal financial operating system inspired by Apple Wallet, high-end neo-banking applications, and minimalist financial dashboards. It is built mobile-first for Android smartphones with Progressive Web App (PWA) installability, while adapting fluidly to desktops and tablets.

### Core Highlights
1. **Personalized Family & Benefactor Income Tracker:**
   - Pre-configured mandatory sources: **Daddy**, **Mummy**, **Amul Akka**, **Pedhamama**, **Babbu Mams**, **Konda Mama**, **Someone Else**.
   - Custom Income Source creation (*Friends, Scholarship, Freelancing, Gifts, Savings, etc.*).
   - Benefactor Leaderboards, contribution share (%) and transaction logs.
2. **Detailed Expense Tracker:**
   - Log amount, date, time, where spent (merchant), what purchased (e.g. *Chicken Fried Rice*), reason, category, payment method (*UPI, Cash, Credit Card, Debit Card, Net Banking*), and notes.
   - 15 Predefined categories (*Food & Restaurants, Groceries, Transportation, Mobile Recharge, College Expenses, Education & Courses, etc.*) + Custom Category creation.
   - Full CRUD: Add, edit, delete with modal confirmation, search, filter, and sort.
3. **Three Main Financial Analytics Sections:**
   - **Section A:** *Where am I spending the most?* (Automated highest category detector, pie distribution, bar comparison).
   - **Section B:** *Where is my money coming from?* (Source percentage breakdown, family support leaderboards).
   - **Section C:** *Where is my money going?* (Cashflow overview, savings rate, and Month-over-Month comparison, e.g. November vs December with automated % increase/decrease callout).
4. **Professional Bank Transaction Statement (PDF & CSV):**
   - **Page 1:** Header banner, user details, statement period, opening balance, total income, total expenses, closing balance, transaction count, cashflow visual cards, and verified authorization seal.
   - **Page 2 Onwards:** Full tabular statement `| Date | Type | Source / Merchant | Description | Category | Income | Expense | Balance |` with repeated table headers, footer page counts (`Page X of Y`), and currency in Rs. Handles 100-200+ transactions seamlessly across multiple pages.
   - CSV export feature.
5. **Monthly Budget Management:**
   - Overall monthly spending limit + category-specific budgets.
   - Automated milestone alerts: 50% used, 75% warning, 90% critical, and 100% exceeded.
   - Daily average spending calculator and safe remaining daily allowance.
6. **Mobile-First PWA:**
   - Android installable with "Add to Home screen", offline service worker, touch-optimized bottom navigation, and floating speed-dial `+` button.
7. **Production Database & Security:**
   - Full PostgreSQL schema in `supabase/schema.sql` with Supabase Row Level Security (RLS) enforcing strict user isolation.
   - Works immediately offline or connects to live Supabase PostgreSQL in 1 click via Settings.
8. **Sample Data Remover:**
   - Includes realistic sample data for initial demonstration and a 1-click **"Clear All Sample Data"** button to start with a clean slate for actual personal usage.

---

## 🚀 Quick Start

### 1. Run Locally
```bash
# Navigate to the project directory
cd "C:\Users\Gaurav Paul\.gemini\antigravity\scratch\mypocket"

# Install dependencies (if not already installed)
npm install

# Start Vite development server
npm run dev
```

### 2. Connect Remote Supabase Database (Optional & Recommended)
1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Open the **SQL Editor** in Supabase and paste the contents of `supabase/schema.sql`. Run the query.
3. In MyPocket, go to **Settings > Supabase PostgreSQL Integration**.
4. Enter your **Project URL** and **Anon Key**, then click **Save Credentials & Reconnect**.

---

## 📱 PWA Installation on Android
1. Open the application in Google Chrome on your Android phone.
2. Tap the three dots menu (⋮) and select **"Add to Home Screen"** or tap the install prompt.
3. MyPocket will be installed as a standalone full-screen native-like app on your device!

---

## 📦 Production Deployment (Vercel)
This project is configured with `vercel.json` for seamless Single Page Application (SPA) routing.
```bash
# Using Vercel CLI
npm install -g vercel
vercel
```
In your Vercel project environment variables, add:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
