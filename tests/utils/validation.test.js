import { describe, it, expect } from 'vitest';
import { validateTransactionForm } from '../../src/utils/validation';

const validBase = {
  title: 'Grocery Market',
  amount: '45.50',
  type: 'expense',
  category: 'Food & Dining',
  date: '2027-01-05',
  description: 'Weekly food',
};

describe('validation utility - validateTransactionForm', () => {
  it('TC-VAL-001 [High] accepts valid transaction data', () => {
    const result = validateTransactionForm(validBase);
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('TC-VAL-002 [High] rejects title shorter than 2 characters and accepts exactly 2 characters (boundary)', () => {
    const tooShort = validateTransactionForm({ ...validBase, title: 'A' });
    expect(tooShort.isValid).toBe(false);
    expect(tooShort.errors.title).toBe(
      'Title must be at least 2 characters long.'
    );

    const minBoundary = validateTransactionForm({ ...validBase, title: 'AB' });
    expect(minBoundary.isValid).toBe(true);
  });

  it('TC-VAL-003 [Medium] accepts title of 80 characters and rejects 81 characters (boundary)', () => {
    const maxBoundary = validateTransactionForm({
      ...validBase,
      title: 'x'.repeat(80),
    });
    expect(maxBoundary.isValid).toBe(true);

    const tooLong = validateTransactionForm({
      ...validBase,
      title: 'x'.repeat(81),
    });
    expect(tooLong.isValid).toBe(false);
    expect(tooLong.errors.title).toBe(
      'Title must be 80 characters or fewer.'
    );
  });

  it('TC-VAL-004 [High] rejects zero, negative, and non-numeric amounts while accepting 0.01', () => {
    expect(validateTransactionForm({ ...validBase, amount: '0' }).isValid).toBe(
      false
    );
    expect(validateTransactionForm({ ...validBase, amount: '-1' }).isValid).toBe(
      false
    );
    expect(
      validateTransactionForm({ ...validBase, amount: 'abc' }).isValid
    ).toBe(false);
    expect(
      validateTransactionForm({ ...validBase, amount: '0.01' }).isValid
    ).toBe(true);
  });

  it('TC-VAL-005 [High] rejects invalid transaction type', () => {
    const result = validateTransactionForm({ ...validBase, type: 'transfer' });
    expect(result.isValid).toBe(false);
    expect(result.errors.type).toBe('Please select a valid transaction type.');
  });

  it('TC-VAL-006 [Medium] accepts description of 240 characters and rejects 241 characters (boundary)', () => {
    const maxDesc = validateTransactionForm({
      ...validBase,
      description: 'd'.repeat(240),
    });
    expect(maxDesc.isValid).toBe(true);

    const tooLongDesc = validateTransactionForm({
      ...validBase,
      description: 'd'.repeat(241),
    });
    expect(tooLongDesc.isValid).toBe(false);
    expect(tooLongDesc.errors.description).toBe(
      'Description must be 240 characters or fewer.'
    );
  });
});
