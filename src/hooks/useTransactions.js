import { useState, useEffect, useCallback } from 'react';
import { STORAGE_KEY, SAMPLE_TRANSACTIONS } from '../utils/constants';

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function readFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const saved = readFromStorage();
      setTransactions(saved);
      setHasHydrated(true);
      setIsLoading(false);
    }, 180);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (error) {
      console.error('Failed to save transactions to LocalStorage:', error);
    }
  }, [transactions, hasHydrated]);

  const addTransaction = useCallback((data) => {
    const newTransaction = {
      id: generateId(),
      title: data.title.trim(),
      amount: Number(Number(data.amount).toFixed(2)),
      type: data.type,
      category: data.category,
      date: data.date,
      description: (data.description || '').trim(),
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
    return newTransaction;
  }, []);

  const updateTransaction = useCallback((id, updatedData) => {
    setTransactions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: updatedData.title.trim(),
              amount: Number(Number(updatedData.amount).toFixed(2)),
              type: updatedData.type,
              category: updatedData.category,
              date: updatedData.date,
              description: (updatedData.description || '').trim(),
            }
          : item
      )
    );
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadSampleData = useCallback(() => {
    setTransactions(SAMPLE_TRANSACTIONS);
  }, []);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
  }, []);

  return {
    transactions,
    isLoading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    loadSampleData,
    clearAllTransactions,
  };
}
