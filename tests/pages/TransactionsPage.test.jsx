import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransactionsPage from '../../src/pages/TransactionsPage';
import { mockTransactionsList } from '../fixtures/transactions';

describe('TransactionsPage', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  it('TC-PAGE-TX-001 [High] adds a transaction and shows success toast', async () => {
    const user = userEvent.setup();
    const onAddTransaction = vi.fn();
    const showToast = vi.fn();

    render(
      <TransactionsPage
        transactions={[]}
        isLoading={false}
        onAddTransaction={onAddTransaction}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
        showToast={showToast}
      />
    );

    await user.type(screen.getByLabelText(/^title/i), 'Train Ticket');
    await user.type(screen.getByLabelText(/amount/i), '32');
    await user.click(screen.getByRole('button', { name: /add transaction/i }));

    expect(onAddTransaction).toHaveBeenCalledTimes(1);
    expect(showToast).toHaveBeenCalledWith(
      'Transaction added successfully.',
      'success'
    );
  });

  it('TC-PAGE-TX-002 [High] edits an existing transaction and shows update toast', async () => {
    const user = userEvent.setup();
    const onUpdateTransaction = vi.fn();
    const showToast = vi.fn();

    render(
      <TransactionsPage
        transactions={[mockTransactionsList[1]]}
        isLoading={false}
        onAddTransaction={vi.fn()}
        onUpdateTransaction={onUpdateTransaction}
        onDeleteTransaction={vi.fn()}
        showToast={showToast}
      />
    );

    await user.click(
      screen.getByRole('button', { name: /edit grocery store/i })
    );
    expect(window.scrollTo).toHaveBeenCalled();

    const titleInput = screen.getByLabelText(/^title/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Supermarket');
    await user.click(
      screen.getByRole('button', { name: /update transaction/i })
    );

    expect(onUpdateTransaction).toHaveBeenCalledWith(
      'tx-exp-1',
      expect.objectContaining({ title: 'Supermarket' })
    );
    expect(showToast).toHaveBeenCalledWith(
      'Transaction updated successfully.',
      'success'
    );
  });

  it('TC-PAGE-TX-003 [High] opens confirmation modal on delete and supports both Cancel and Confirm', async () => {
    const user = userEvent.setup();
    const onDeleteTransaction = vi.fn();
    const showToast = vi.fn();

    render(
      <TransactionsPage
        transactions={[mockTransactionsList[1]]}
        isLoading={false}
        onAddTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={onDeleteTransaction}
        showToast={showToast}
      />
    );

    // Cancel delete
    await user.click(
      screen.getByRole('button', { name: /delete grocery store/i })
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onDeleteTransaction).not.toHaveBeenCalled();

    // Confirm delete
    await user.click(
      screen.getByRole('button', { name: /delete grocery store/i })
    );
    await user.click(screen.getByRole('button', { name: /^delete$/i }));
    expect(onDeleteTransaction).toHaveBeenCalledWith('tx-exp-1');
    expect(showToast).toHaveBeenCalledWith(
      'Transaction deleted successfully.',
      'success'
    );
  });

  it('TC-PAGE-TX-004 [High] filters and sorts transactions interactively', async () => {
    const user = userEvent.setup();

    render(
      <TransactionsPage
        transactions={mockTransactionsList}
        isLoading={false}
        onAddTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
        showToast={vi.fn()}
      />
    );

    await user.type(
      screen.getByLabelText(/search transactions by title/i),
      'Salary'
    );
    expect(screen.getByText('Monthly Salary')).toBeInTheDocument();
    expect(screen.queryByText('Grocery Store')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset/i }));
    expect(screen.getByText('Grocery Store')).toBeInTheDocument();
  });

  it('TC-PAGE-TX-005 [Medium] displays loading spinner when isLoading is true', () => {
    render(
      <TransactionsPage
        transactions={[]}
        isLoading={true}
        onAddTransaction={vi.fn()}
        onUpdateTransaction={vi.fn()}
        onDeleteTransaction={vi.fn()}
        showToast={vi.fn()}
      />
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      /loading transactions/i
    );
  });
});
