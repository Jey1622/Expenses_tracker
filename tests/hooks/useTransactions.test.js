import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTransactions } from '../../src/hooks/useTransactions';
import { STORAGE_KEY } from '../../src/utils/constants';
import { mockTransactionsList } from '../fixtures/transactions';

describe('useTransactions hook', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('TC-HOOK-TX-001 [High] hydrates transactions from LocalStorage on startup', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockTransactionsList));

    const { result } = renderHook(() => useTransactions());
    expect(result.current.isLoading).toBe(true);

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.transactions).toHaveLength(
      mockTransactionsList.length
    );
  });

  it('TC-HOOK-TX-002 [High] handles corrupted JSON in LocalStorage gracefully', async () => {
    localStorage.setItem(STORAGE_KEY, '{broken-json');

    const { result } = renderHook(() => useTransactions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.transactions).toEqual([]);
  });

  it('TC-HOOK-TX-003 [High] performs Create, Update, and Delete and syncs LocalStorage', async () => {
    const { result } = renderHook(() => useTransactions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Create
    let created;
    act(() => {
      created = result.current.addTransaction({
        title: '  Book Purchase  ',
        amount: '29.995',
        type: 'expense',
        category: 'Education',
        date: '2027-01-08',
        description: '  React guide  ',
      });
    });

    expect(created.title).toBe('Book Purchase');
    expect(created.amount).toBe(30);
    expect(created.description).toBe('React guide');
    expect(result.current.transactions).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(1);

    // Update
    act(() => {
      result.current.updateTransaction(created.id, {
        title: 'Updated Book',
        amount: '35.25',
        type: 'expense',
        category: 'Education',
        date: '2027-01-09',
        description: 'Hardcover',
      });
    });

    expect(result.current.transactions[0].title).toBe('Updated Book');
    expect(result.current.transactions[0].amount).toBe(35.25);

    // Delete
    act(() => {
      result.current.deleteTransaction(created.id);
    });

    expect(result.current.transactions).toEqual([]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual([]);
  });

  it('TC-HOOK-TX-004 [Medium] loads sample data and clears all transactions', async () => {
    const { result } = renderHook(() => useTransactions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.loadSampleData();
    });
    expect(result.current.transactions.length).toBeGreaterThan(0);

    act(() => {
      result.current.clearAllTransactions();
    });
    expect(result.current.transactions).toEqual([]);
  });

  it('TC-HOOK-TX-005 [Low] logs error without crashing if LocalStorage setItem throws', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setItemSpy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

    const { result } = renderHook(() => useTransactions());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.addTransaction({
        title: 'Test',
        amount: '10',
        type: 'expense',
        category: 'Utilities',
        date: '2027-01-01',
        description: '',
      });
    });

    expect(consoleSpy).toHaveBeenCalled();
    setItemSpy.mockRestore();
    consoleSpy.mockRestore();
  });
});
