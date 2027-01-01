export const mockExpenseTransaction = {
  id: 'tx-exp-1',
  title: 'Grocery Store',
  amount: 125.5,
  type: 'expense',
  category: 'Food & Dining',
  date: '2027-01-05',
  description: 'Weekly groceries',
  createdAt: '2027-01-05T10:00:00.000Z',
};

export const mockIncomeTransaction = {
  id: 'tx-inc-1',
  title: 'Monthly Salary',
  amount: 4500,
  type: 'income',
  category: 'Salary',
  date: '2027-01-01',
  description: 'January payroll',
  createdAt: '2027-01-01T09:00:00.000Z',
};

export const mockTransactionsList = [
  mockIncomeTransaction,
  mockExpenseTransaction,
  {
    id: 'tx-exp-2',
    title: 'Internet Bill',
    amount: 75,
    type: 'expense',
    category: 'Utilities',
    date: '2026-12-20',
    description: 'Fiber plan',
    createdAt: '2026-12-20T12:00:00.000Z',
  },
  {
    id: 'tx-inc-2',
    title: 'Freelance Design',
    amount: 600,
    type: 'income',
    category: 'Freelance',
    date: '2026-12-15',
    description: 'Logo project',
    createdAt: '2026-12-15T15:30:00.000Z',
  },
  {
    id: 'tx-exp-3',
    title: 'Metro Pass',
    amount: 50,
    type: 'expense',
    category: 'Transportation',
    date: '2026-11-10',
    description: '',
    createdAt: '2026-11-10T08:00:00.000Z',
  },
  {
    id: 'tx-exp-4',
    title: 'Coffee Shop',
    amount: 12.25,
    type: 'expense',
    category: 'Food & Dining',
    date: '2026-11-05',
    description: 'Morning latte',
    createdAt: '2026-11-05T08:30:00.000Z',
  },
];

export function createTransactionFixture(overrides = {}) {
  return {
    id: 'tx-custom-1',
    title: 'Sample Transaction',
    amount: 100,
    type: 'expense',
    category: 'Shopping',
    date: '2027-01-10',
    description: 'Sample description',
    createdAt: '2027-01-10T12:00:00.000Z',
    ...overrides,
  };
}
