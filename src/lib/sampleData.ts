import { Transaction, IncomeSource, ExpenseCategory, RecurringTransaction, SavingsGoal, MANDATORY_INCOME_SOURCES, PREDEFINED_EXPENSE_CATEGORIES } from '../types';

export const INITIAL_INCOME_SOURCES: IncomeSource[] = MANDATORY_INCOME_SOURCES.map((name, idx) => {
  const colors = ['#3b82f6', '#ec4899', '#8b5cf6', '#f59e0b', '#06b6d4', '#10b981', '#6b7280'];
  return {
    id: `src-${idx + 1}`,
    name,
    isDefault: true,
    color: colors[idx % colors.length]
  };
});

// Also add a couple of custom sources by default to showcase custom sources
INITIAL_INCOME_SOURCES.push(
  { id: 'src-custom-1', name: 'Freelancing', isDefault: false, color: '#14b8a6' },
  { id: 'src-custom-2', name: 'College Scholarship', isDefault: false, color: '#f97316' }
);

export const INITIAL_CATEGORIES: ExpenseCategory[] = PREDEFINED_EXPENSE_CATEGORIES.map((cat, idx) => ({
  id: `cat-${idx + 1}`,
  name: cat.name,
  icon: cat.icon,
  color: cat.color,
  isDefault: true,
  monthlyLimit: cat.name === 'Food & Restaurants' ? 5000 : cat.name === 'Shopping' ? 3000 : undefined
}));

// Helper to generate padded day
const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

// Month descriptions and themed activities for realistic progression from Dec 2026 to Dec 2027
const MONTH_CONFIGS = [
  { year: 2026, month: 12, label: 'December 2026', theme: 'Winter Fest & Semester Exams' },
  { year: 2027, month: 1, label: 'January 2027', theme: 'New Year & Sankranti Festival' },
  { year: 2027, month: 2, label: 'February 2027', theme: 'College Tech Fest & Hackathon' },
  { year: 2027, month: 3, label: 'March 2027', theme: 'Holi Celebrations & Midterm Prep' },
  { year: 2027, month: 4, label: 'April 2027', theme: 'End Semester Exams & Books' },
  { year: 2027, month: 5, label: 'May 2027', theme: 'Summer Vacation & Family Trip' },
  { year: 2027, month: 6, label: 'June 2027', theme: 'New Academic Year & Hostel Move' },
  { year: 2027, month: 7, label: 'July 2027', theme: 'Monsoon Commute & Lab Supplies' },
  { year: 2027, month: 8, label: 'August 2027', theme: 'Independence Day & Raksha Bandhan' },
  { year: 2027, month: 9, label: 'September 2027', theme: 'Ganesh Chaturthi & Coding Certifications' },
  { year: 2027, month: 10, label: 'October 2027', theme: 'Dussehra Holidays & Festivities' },
  { year: 2027, month: 11, label: 'November 2027', theme: 'Diwali Shopping & Campus Placements' },
  { year: 2027, month: 12, label: 'December 2027', theme: 'Year-End Project Reviews & Treats' }
];

const generateMonthlyTransactions = (): Transaction[] => {
  const txs: Transaction[] = [];
  let txCounter = 1;

  MONTH_CONFIGS.forEach(({ year, month }) => {
    const yStr = `${year}`;
    const mStr = pad(month);

    // 1. Mandatory Monthly Pocket Money from Daddy (1st of every month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'income',
      amount: 5000,
      date: `${yStr}-${mStr}-01`,
      time: '09:30',
      source: 'Daddy',
      reason: 'Monthly college pocket money & allowance',
      description: 'Transferred via UPI directly to bank account by Daddy',
      notes: 'Prompt monthly support',
      createdAt: `${yStr}-${mStr}-01T09:30:00Z`,
      updatedAt: `${yStr}-${mStr}-01T09:30:00Z`
    });

    // 2. Mobile Recharge Expense (2nd of every month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'expense',
      amount: 349,
      date: `${yStr}-${mStr}-02`,
      time: '11:15',
      whereSpent: 'MyJio Online',
      whatPurchased: 'Monthly 5G Unlimited Recharge Plan',
      category: 'Mobile Recharge',
      paymentMethod: 'UPI',
      reason: 'Monthly 28-day data and calling recharge',
      description: 'High-speed internet pack for study and video streaming',
      notes: 'Auto-renewed on Jio app',
      createdAt: `${yStr}-${mStr}-02T11:15:00Z`,
      updatedAt: `${yStr}-${mStr}-02T11:15:00Z`
    });

    // 3. Essential Groceries & Snacks (5th of month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'expense',
      amount: 550 + (month * 25),
      date: `${yStr}-${mStr}-05`,
      time: '18:40',
      whereSpent: 'Smart Bazaar / Reliance Fresh',
      whatPurchased: 'Milk, Dry Fruits, Biscuits & Oats',
      category: 'Groceries',
      paymentMethod: 'UPI',
      reason: 'Hostel room breakfast & study snack stock',
      description: 'Monthly grocery essentials for breakfast and late night study',
      notes: 'GPay payment',
      createdAt: `${yStr}-${mStr}-05T18:40:00Z`,
      updatedAt: `${yStr}-${mStr}-05T18:40:00Z`
    });

    // 4. Benefactor Rotation: Mummy (Around 8th - 10th of every month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'income',
      amount: month % 2 === 0 ? 1500 : 2000,
      date: `${yStr}-${mStr}-08`,
      time: '17:00',
      source: 'Mummy',
      reason: 'Blessings & home snacks allowance',
      description: 'Mummy sent sweet treat money with heartfelt blessings',
      notes: 'Always reminds to eat well',
      createdAt: `${yStr}-${mStr}-08T17:00:00Z`,
      updatedAt: `${yStr}-${mStr}-08T17:00:00Z`
    });

    // 5. Dining out / Restaurant expense (10th of month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'expense',
      amount: 150 + ((month % 4) * 40),
      date: `${yStr}-${mStr}-10`,
      time: '20:15',
      whereSpent: 'Bawarchi Grand / Paradise',
      whatPurchased: 'Chicken Fried Rice & Soft Drink',
      category: 'Food & Restaurants',
      paymentMethod: 'UPI',
      reason: 'Dinner with friends after exam/lab session',
      description: 'Evening treat with college friends near campus',
      notes: 'Split bill paid on PhonePe',
      createdAt: `${yStr}-${mStr}-10T20:15:00Z`,
      updatedAt: `${yStr}-${mStr}-10T20:15:00Z`
    });

    // 6. Transportation / Metro Card (14th of month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'expense',
      amount: 450,
      date: `${yStr}-${mStr}-14`,
      time: '09:00',
      whereSpent: 'Hyderabad / City Metro Station',
      whatPurchased: 'Metro Smart Card Top-up & Auto fare',
      category: 'Transportation',
      paymentMethod: 'UPI',
      reason: 'Daily college commute card recharge',
      description: 'Monthly pass top-up for fast train travel',
      notes: 'Recharge at kiosk counter',
      createdAt: `${yStr}-${mStr}-14T09:00:00Z`,
      updatedAt: `${yStr}-${mStr}-14T09:00:00Z`
    });

    // 7. Rotating Extended Family Benefactor (16th of month)
    // Rotates between: Amul Akka, Pedhamama, Babbu Mams, Konda Mama, and Someone Else
    const extendedBenefactors = [
      { name: 'Amul Akka', amount: 1000, reason: 'Weekend treat & shopping pocket money' },
      { name: 'Pedhamama', amount: 1200, reason: 'Family blessings & academic encouragement' },
      { name: 'Babbu Mams', amount: 1000, reason: 'Birthday goodwill & exam wishes' },
      { name: 'Konda Mama', amount: 1500, reason: 'Family lunch blessing money' },
      { name: 'Someone Else', amount: 500, reason: 'Friend returned borrowed share via GPay' },
      { name: 'Freelancing', amount: 3500, reason: 'Web development freelance project milestone' }
    ];
    const ben = extendedBenefactors[month % extendedBenefactors.length];
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'income',
      amount: ben.amount,
      date: `${yStr}-${mStr}-16`,
      time: '14:20',
      source: ben.name,
      reason: ben.reason,
      description: `Direct digital gift/transfer from ${ben.name}`,
      notes: 'Acknowledged with thanks on WhatsApp',
      createdAt: `${yStr}-${mStr}-16T14:20:00Z`,
      updatedAt: `${yStr}-${mStr}-16T14:20:00Z`
    });

    // 8. Education / Course / College Expenses (19th of month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'expense',
      amount: 600 + ((month % 3) * 300),
      date: `${yStr}-${mStr}-19`,
      time: '16:45',
      whereSpent: month % 2 === 0 ? 'Udemy / Coursera' : 'Campus Bookstore & Xerox',
      whatPurchased: month % 2 === 0 ? 'Full Stack TypeScript & Cloud Course' : 'Engineering Textbooks & Spiral Notes',
      category: month % 2 === 0 ? 'Education & Courses' : 'College Expenses',
      paymentMethod: 'Debit Card',
      reason: 'Course materials and skill building for campus placements',
      description: 'Educational resources and placement preparation guides',
      notes: 'Tax invoice saved',
      createdAt: `${yStr}-${mStr}-19T16:45:00Z`,
      updatedAt: `${yStr}-${mStr}-19T16:45:00Z`
    });

    // 9. Entertainment / Subscriptions (22nd of month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'expense',
      amount: month % 2 === 0 ? 199 : 399,
      date: `${yStr}-${mStr}-22`,
      time: '21:00',
      whereSpent: month % 2 === 0 ? 'Spotify Premium' : 'PVR Cinemas / BookMyShow',
      whatPurchased: month % 2 === 0 ? 'Student Music Subscription' : 'Movie Ticket & Popcorn Combo',
      category: month % 2 === 0 ? 'Subscriptions' : 'Entertainment',
      paymentMethod: 'Credit Card',
      reason: 'Weekend relaxation and stress relief after week tests',
      description: 'Recreation with classmates',
      notes: '',
      createdAt: `${yStr}-${mStr}-22T21:00:00Z`,
      updatedAt: `${yStr}-${mStr}-22T21:00:00Z`
    });

    // 10. Secondary Income / Second Family Benefactor (25th of month)
    // Ensures Pedhamama, Babbu Mams and Konda Mama all appear consistently
    const secondBenefactorIndex = (month + 2) % extendedBenefactors.length;
    const ben2 = extendedBenefactors[secondBenefactorIndex];
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'income',
      amount: ben2.amount,
      date: `${yStr}-${mStr}-25`,
      time: '19:10',
      source: ben2.name,
      reason: `Month-end support from ${ben2.name}`,
      description: `Support money sent on PhonePe`,
      notes: '',
      createdAt: `${yStr}-${mStr}-25T19:10:00Z`,
      updatedAt: `${yStr}-${mStr}-25T19:10:00Z`
    });

    // 11. Shopping / Personal Care / Clothing (27th of month)
    txs.push({
      id: `tx-${txCounter++}`,
      userId: 'demo-user',
      type: 'expense',
      amount: 450 + ((month % 5) * 200),
      date: `${yStr}-${mStr}-27`,
      time: '15:30',
      whereSpent: month % 2 === 0 ? 'Zudio / Trends' : 'Apollo Pharmacy / Grooming Store',
      whatPurchased: month % 2 === 0 ? 'Casual College Wear & Socks' : 'Vitamins, Skincare & Grooming',
      category: month % 2 === 0 ? 'Clothing' : 'Personal Care',
      paymentMethod: 'UPI',
      reason: 'Personal essentials and college attire',
      description: 'Purchased during weekend market run',
      notes: '',
      createdAt: `${yStr}-${mStr}-27T15:30:00Z`,
      updatedAt: `${yStr}-${mStr}-27T15:30:00Z`
    });
  });

  return txs;
};

export const INITIAL_TRANSACTIONS: Transaction[] = generateMonthlyTransactions();

export const INITIAL_RECURRING: RecurringTransaction[] = [
  {
    id: 'rec-1',
    userId: 'demo-user',
    type: 'expense',
    name: 'Jio 5G Unlimited Plan',
    amount: 349,
    frequency: 'monthly',
    sourceOrCategory: 'Mobile Recharge',
    nextDueDate: '2026-12-02',
    isActive: true
  },
  {
    id: 'rec-2',
    userId: 'demo-user',
    type: 'expense',
    name: 'Spotify Premium Student',
    amount: 59,
    frequency: 'monthly',
    sourceOrCategory: 'Subscriptions',
    nextDueDate: '2026-12-22',
    isActive: true
  },
  {
    id: 'rec-3',
    userId: 'demo-user',
    type: 'income',
    name: 'Daddy Monthly Allowance',
    amount: 5000,
    frequency: 'monthly',
    sourceOrCategory: 'Daddy',
    nextDueDate: '2026-12-01',
    isActive: true
  }
];

export const INITIAL_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'sg-1',
    userId: 'demo-user',
    title: 'Emergency Medical & Travel Fund',
    targetAmount: 20000,
    currentAmount: 12500,
    targetDate: '2027-12-31',
    color: '#10b981'
  },
  {
    id: 'sg-2',
    userId: 'demo-user',
    title: 'New Coding Laptop Upgrade',
    targetAmount: 65000,
    currentAmount: 34000,
    targetDate: '2027-08-31',
    color: '#6366f1'
  }
];
