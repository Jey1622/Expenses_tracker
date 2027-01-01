import { formatMonthLabel } from './formatters';

export function calculateSummary(transactions) {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const item of transactions) {
    const amount = Number(item.amount) || 0;
    if (item.type === 'income') {
      totalIncome += amount;
    } else if (item.type === 'expense') {
      totalExpenses += amount;
    }
  }

  return {
    totalIncome,
    totalExpenses,
    currentBalance: totalIncome - totalExpenses,
    totalTransactions: transactions.length,
  };
}

export function calculateCategoryBreakdown(transactions) {
  const expenses = transactions.filter((item) => item.type === 'expense');
  const totalExpenses = expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  if (totalExpenses === 0) {
    return [];
  }

  const categoryMap = new Map();
  for (const item of expenses) {
    const current = categoryMap.get(item.category) || { amount: 0, count: 0 };
    categoryMap.set(item.category, {
      amount: current.amount + (Number(item.amount) || 0),
      count: current.count + 1,
    });
  }

  return Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      amount: data.amount,
      count: data.count,
      percentage: (data.amount / totalExpenses) * 100,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function calculateMonthlySummary(transactions) {
  const monthlyMap = new Map();

  for (const item of transactions) {
    if (!item.date || item.date.length < 7) continue;
    const monthKey = item.date.slice(0, 7);
    const current = monthlyMap.get(monthKey) || { income: 0, expense: 0 };
    const amount = Number(item.amount) || 0;

    if (item.type === 'income') {
      current.income += amount;
    } else if (item.type === 'expense') {
      current.expense += amount;
    }

    monthlyMap.set(monthKey, current);
  }

  return Array.from(monthlyMap.entries())
    .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
    .slice(-6)
    .map(([monthKey, totals]) => ({
      monthKey,
      monthLabel: formatMonthLabel(monthKey),
      income: totals.income,
      expense: totals.expense,
      net: totals.income - totals.expense,
    }));
}

export function getRecentTransactions(transactions, limit = 5) {
  return [...transactions]
    .sort((a, b) => {
      const dateCompare = (b.date || '').localeCompare(a.date || '');
      if (dateCompare !== 0) return dateCompare;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    })
    .slice(0, limit);
}

export function filterAndSortTransactions(transactions, filters) {
  const {
    search = '',
    type = 'all',
    category = 'all',
    startDate = '',
    endDate = '',
    sortBy = 'newest',
  } = filters;

  const normalizedSearch = search.trim().toLowerCase();

  const filtered = transactions.filter((item) => {
    if (normalizedSearch && !item.title.toLowerCase().includes(normalizedSearch)) {
      return false;
    }
    if (type !== 'all' && item.type !== type) {
      return false;
    }
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (startDate && item.date < startDate) {
      return false;
    }
    if (endDate && item.date > endDate) {
      return false;
    }
    return true;
  });

  return filtered.sort((a, b) => {
    const dateCompare = (a.date || '').localeCompare(b.date || '');
    if (dateCompare !== 0) {
      return sortBy === 'oldest' ? dateCompare : -dateCompare;
    }
    const createdCompare = (a.createdAt || '').localeCompare(b.createdAt || '');
    return sortBy === 'oldest' ? createdCompare : -createdCompare;
  });
}
