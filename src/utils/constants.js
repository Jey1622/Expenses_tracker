export const STORAGE_KEY = 'personal_expense_tracker_transactions_v1';

export const TRANSACTION_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense',
};

export const CATEGORIES = {
  income: [
    'Salary',
    'Freelance',
    'Investments',
    'Business',
    'Gift',
    'Other Income',
  ],
  expense: [
    'Food & Dining',
    'Housing & Rent',
    'Transportation',
    'Utilities',
    'Healthcare',
    'Entertainment',
    'Shopping',
    'Education',
    'Travel',
    'Other Expense',
  ],
};

export const ALL_CATEGORIES = [
  ...CATEGORIES.income,
  ...CATEGORIES.expense,
];

export const SAMPLE_TRANSACTIONS = [
  {
    id: 'sample-1',
    title: 'Monthly Salary',
    amount: 5200,
    type: 'income',
    category: 'Salary',
    date: '2027-01-01',
    description: 'January base salary deposit',
    createdAt: '2027-01-01T09:00:00.000Z',
  },
  {
    id: 'sample-2',
    title: 'Apartment Rent',
    amount: 1450,
    type: 'expense',
    category: 'Housing & Rent',
    date: '2027-01-01',
    description: 'Monthly apartment lease',
    createdAt: '2027-01-01T09:15:00.000Z',
  },
  {
    id: 'sample-3',
    title: 'Grocery Market',
    amount: 185.5,
    type: 'expense',
    category: 'Food & Dining',
    date: '2026-12-28',
    description: 'Weekly groceries and fresh produce',
    createdAt: '2026-12-28T14:30:00.000Z',
  },
  {
    id: 'sample-4',
    title: 'UI Design Freelance',
    amount: 850,
    type: 'income',
    category: 'Freelance',
    date: '2026-12-22',
    description: 'Landing page redesign milestone',
    createdAt: '2026-12-22T16:00:00.000Z',
  },
  {
    id: 'sample-5',
    title: 'Electric & Internet Bill',
    amount: 142.75,
    type: 'expense',
    category: 'Utilities',
    date: '2026-12-18',
    description: 'Monthly electricity and fiber internet',
    createdAt: '2026-12-18T11:20:00.000Z',
  },
  {
    id: 'sample-6',
    title: 'City Metro Pass',
    amount: 65,
    type: 'expense',
    category: 'Transportation',
    date: '2026-12-10',
    description: 'Monthly transit pass renewal',
    createdAt: '2026-12-10T08:45:00.000Z',
  },
  {
    id: 'sample-7',
    title: 'Dividend Payout',
    amount: 310,
    type: 'income',
    category: 'Investments',
    date: '2026-11-25',
    description: 'Quarterly index fund dividend',
    createdAt: '2026-11-25T10:00:00.000Z',
  },
  {
    id: 'sample-8',
    title: 'Dental Checkup',
    amount: 120,
    type: 'expense',
    category: 'Healthcare',
    date: '2026-11-14',
    description: 'Routine dental cleaning',
    createdAt: '2026-11-14T15:10:00.000Z',
  },
];
