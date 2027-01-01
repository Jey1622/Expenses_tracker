import { describe, it, expect } from 'vitest';
import {
  calculateSummary,
  calculateCategoryBreakdown,
  calculateMonthlySummary,
  getRecentTransactions,
  filterAndSortTransactions,
} from '../../src/utils/calculations';
import { mockTransactionsList } from '../fixtures/transactions';

describe('calculations utility', () => {
  it('TC-CALC-001 [High] calculates total income, expenses, balance, and count dynamically', () => {
    const summary = calculateSummary(mockTransactionsList);
    expect(summary.totalIncome).toBe(5100);
    expect(summary.totalExpenses).toBe(262.75);
    expect(summary.currentBalance).toBe(4837.25);
    expect(summary.totalTransactions).toBe(6);
  });

  it('TC-CALC-002 [High] returns zeroed summary for empty transaction list', () => {
    expect(calculateSummary([])).toEqual({
      totalIncome: 0,
      totalExpenses: 0,
      currentBalance: 0,
      totalTransactions: 0,
    });
  });

  it('TC-CALC-003 [High] calculates expense category breakdown sorted by amount descending', () => {
    const breakdown = calculateCategoryBreakdown(mockTransactionsList);
    expect(breakdown).toHaveLength(3);
    expect(breakdown[0].category).toBe('Food & Dining');
    expect(breakdown[0].amount).toBe(137.75);
    expect(breakdown[0].count).toBe(2);
    expect(breakdown[1].category).toBe('Utilities');
    expect(breakdown[2].category).toBe('Transportation');
  });

  it('TC-CALC-004 [Medium] returns empty array for category breakdown when no expenses exist', () => {
    const incomeOnly = mockTransactionsList.filter((t) => t.type === 'income');
    expect(calculateCategoryBreakdown(incomeOnly)).toEqual([]);
  });

  it('TC-CALC-005 [High] calculates monthly income vs expense summary in chronological order', () => {
    const monthly = calculateMonthlySummary(mockTransactionsList);
    expect(monthly.map((m) => m.monthKey)).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
    ]);
    expect(monthly[2]).toEqual({
      monthKey: '2027-01',
      monthLabel: 'Jan 2027',
      income: 4500,
      expense: 125.5,
      net: 4374.5,
    });
  });

  it('TC-CALC-006 [Medium] returns most recent transactions up to the specified limit', () => {
    const recent = getRecentTransactions(mockTransactionsList, 3);
    expect(recent).toHaveLength(3);
    expect(recent[0].date).toBe('2027-01-05');
    expect(recent[1].date).toBe('2027-01-01');
  });

  it('TC-CALC-007 [High] filters transactions by combined search, type, category, and date range and sorts', () => {
    const filtered = filterAndSortTransactions(mockTransactionsList, {
      search: 'grocery',
      type: 'expense',
      category: 'Food & Dining',
      startDate: '2027-01-01',
      endDate: '2027-01-31',
      sortBy: 'newest',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe('Grocery Store');

    const sortedOldest = filterAndSortTransactions(mockTransactionsList, {
      sortBy: 'oldest',
    });
    expect(sortedOldest[0].date).toBe('2026-11-05');
    expect(sortedOldest[sortedOldest.length - 1].date).toBe('2027-01-05');
  });
});
