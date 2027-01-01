import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransactionTable from '../../src/components/TransactionTable';
import {
  mockExpenseTransaction,
  mockIncomeTransaction,
} from '../fixtures/transactions';

describe('TransactionTable component', () => {
  it('TC-TBL-001 [High] displays empty state when no transactions exist', () => {
    render(
      <TransactionTable
        transactions={[]}
        totalCount={0}
        onEdit={vi.fn()}
        onDeleteRequest={vi.fn()}
        onResetFilters={vi.fn()}
      />
    );

    expect(
      screen.getByText(/no transactions recorded yet/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /clear filters/i })
    ).not.toBeInTheDocument();
  });

  it('TC-TBL-002 [High] displays filtered empty state with Clear Filters button when filters match nothing', async () => {
    const user = userEvent.setup();
    const onResetFilters = vi.fn();

    render(
      <TransactionTable
        transactions={[]}
        totalCount={5}
        onEdit={vi.fn()}
        onDeleteRequest={vi.fn()}
        onResetFilters={onResetFilters}
      />
    );

    expect(screen.getByText(/no matching transactions/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(onResetFilters).toHaveBeenCalledTimes(1);
  });

  it('TC-TBL-003 [High] renders transaction rows with formatted amount, type, category, and date', () => {
    render(
      <TransactionTable
        transactions={[mockIncomeTransaction, mockExpenseTransaction]}
        totalCount={2}
        onEdit={vi.fn()}
        onDeleteRequest={vi.fn()}
        onResetFilters={vi.fn()}
      />
    );

    expect(screen.getByText('Monthly Salary')).toBeInTheDocument();
    expect(screen.getByText('+$4,500.00')).toBeInTheDocument();
    expect(screen.getByText('Grocery Store')).toBeInTheDocument();
    expect(screen.getByText('-$125.50')).toBeInTheDocument();
    expect(screen.getByText('Food & Dining')).toBeInTheDocument();
  });

  it('TC-TBL-004 [High] triggers onEdit and onDeleteRequest with the clicked transaction', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDeleteRequest = vi.fn();

    render(
      <TransactionTable
        transactions={[mockExpenseTransaction]}
        totalCount={1}
        onEdit={onEdit}
        onDeleteRequest={onDeleteRequest}
        onResetFilters={vi.fn()}
      />
    );

    await user.click(
      screen.getByRole('button', { name: /edit grocery store/i })
    );
    expect(onEdit).toHaveBeenCalledWith(mockExpenseTransaction);

    await user.click(
      screen.getByRole('button', { name: /delete grocery store/i })
    );
    expect(onDeleteRequest).toHaveBeenCalledWith(mockExpenseTransaction);
  });
});
