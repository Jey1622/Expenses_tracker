import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DashboardPage from '../../src/pages/DashboardPage';
import { renderWithRouter } from '../utils/testHelpers';
import {
  mockTransactionsList,
  createTransactionFixture,
} from '../fixtures/transactions';

describe('DashboardPage', () => {
  it('TC-DASH-001 [High] renders loading spinner while data is loading', () => {
    renderWithRouter(
      <DashboardPage
        transactions={[]}
        isLoading={true}
        onLoadSampleData={vi.fn()}
      />
    );

    expect(screen.getByRole('status')).toHaveTextContent(
      /loading your financial dashboard/i
    );
  });

  it('TC-DASH-002 [High] renders empty states and triggers Load Sample Data when no transactions exist', async () => {
    const user = userEvent.setup();
    const onLoadSampleData = vi.fn();

    renderWithRouter(
      <DashboardPage
        transactions={[]}
        isLoading={false}
        onLoadSampleData={onLoadSampleData}
      />
    );

    expect(screen.getByText('No monthly data yet')).toBeInTheDocument();
    expect(screen.getByText('No expenses recorded')).toBeInTheDocument();
    expect(screen.getByText('No transactions yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /load sample data/i }));
    expect(onLoadSampleData).toHaveBeenCalledTimes(1);
  });

  it('TC-DASH-003 [High] dynamically calculates and renders summary cards, monthly summary, category breakdown, and recent transactions', () => {
    renderWithRouter(
      <DashboardPage
        transactions={mockTransactionsList}
        isLoading={false}
        onLoadSampleData={vi.fn()}
      />
    );

    // Summary Cards
    expect(screen.getByText('$5,100.00')).toBeInTheDocument(); // Total Income
    expect(screen.getByText('$262.75')).toBeInTheDocument(); // Total Expenses
    expect(screen.getByText('$4,837.25')).toBeInTheDocument(); // Current Balance
    expect(screen.getByText('6')).toBeInTheDocument(); // Total Transactions

    // Monthly Summary
    expect(screen.getByText('Jan 2027')).toBeInTheDocument();
    expect(screen.getByText('Dec 2026')).toBeInTheDocument();
    expect(screen.getByText('Nov 2026')).toBeInTheDocument();

    // Category Breakdown
    expect(screen.getByText('52.4%')).toBeInTheDocument(); // 137.75 / 262.75

    // Recent Transactions (limited to 5 of 6)
    expect(
      screen.getByText(/your latest 5 recorded entries/i)
    ).toBeInTheDocument();
    expect(screen.queryByText('Coffee Shop')).not.toBeInTheDocument();
  });

  it('TC-DASH-004 [Medium] displays negative balance hint when expenses exceed income', () => {
    const deficitTransactions = [
      createTransactionFixture({
        id: 't1',
        type: 'income',
        amount: 200,
        category: 'Salary',
      }),
      createTransactionFixture({
        id: 't2',
        type: 'expense',
        amount: 500,
        category: 'Housing & Rent',
      }),
    ];

    renderWithRouter(
      <DashboardPage
        transactions={deficitTransactions}
        isLoading={false}
        onLoadSampleData={vi.fn()}
      />
    );

    expect(screen.getByText('-$300.00')).toBeInTheDocument();
    expect(screen.getByText('Expenses exceed income')).toBeInTheDocument();
  });
});
