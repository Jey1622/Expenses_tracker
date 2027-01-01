import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatDate,
  formatMonthLabel,
  getTodayDateInput,
} from '../../src/utils/formatters';

describe('formatters utility', () => {
  it('TC-FMT-001 [High] formats positive and decimal amounts as USD currency', () => {
    expect(formatCurrency(1250)).toBe('$1,250.00');
    expect(formatCurrency(42.5)).toBe('$42.50');
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('TC-FMT-002 [Medium] formats negative and invalid currency inputs safely', () => {
    expect(formatCurrency(-99.95)).toBe('-$99.95');
    expect(formatCurrency(NaN)).toBe('$0.00');
    expect(formatCurrency('invalid')).toBe('$0.00');
  });

  it('TC-FMT-003 [High] formats YYYY-MM-DD date strings into readable dates', () => {
    expect(formatDate('2027-01-05')).toBe('Jan 5, 2027');
  });

  it('TC-FMT-004 [Low] handles empty or malformed date strings gracefully', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });

  it('TC-FMT-005 [Medium] formats YYYY-MM month keys into short month and year labels', () => {
    expect(formatMonthLabel('2026-12')).toBe('Dec 2026');
    expect(formatMonthLabel('')).toBe('');
    expect(formatMonthLabel('invalid')).toBe('invalid');
  });

  it('TC-FMT-006 [Medium] returns today date in YYYY-MM-DD format', () => {
    expect(getTodayDateInput()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
