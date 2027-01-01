import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransactionFilters from '../../src/components/TransactionFilters';

const defaultFilters = {
  search: '',
  type: 'all',
  category: 'all',
  startDate: '',
  endDate: '',
  sortBy: 'newest',
};

describe('TransactionFilters component', () => {
  it('TC-FILT-001 [High] renders all filter controls and result count', () => {
    render(
      <TransactionFilters
        filters={defaultFilters}
        onFilterChange={vi.fn()}
        onResetFilters={vi.fn()}
        resultCount={6}
        totalCount={6}
      />
    );

    expect(
      screen.getByLabelText(/search transactions by title/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^type$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^category$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/from date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/to date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/sort by/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /reset/i })).not.toBeInTheDocument();
  });

  it('TC-FILT-002 [High] calls onFilterChange when user interacts with search, type, category, dates, and sort', async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn();

    render(
      <TransactionFilters
        filters={defaultFilters}
        onFilterChange={onFilterChange}
        onResetFilters={vi.fn()}
        resultCount={6}
        totalCount={6}
      />
    );

    await user.type(
      screen.getByLabelText(/search transactions by title/i),
      'R'
    );
    expect(onFilterChange).toHaveBeenCalledWith('search', 'R');

    await user.selectOptions(screen.getByLabelText(/^type$/i), 'income');
    expect(onFilterChange).toHaveBeenCalledWith('type', 'income');

    await user.selectOptions(screen.getByLabelText(/^category$/i), 'Salary');
    expect(onFilterChange).toHaveBeenCalledWith('category', 'Salary');

    await user.type(screen.getByLabelText(/from date/i), '2027-01-01');
    expect(onFilterChange).toHaveBeenCalledWith('startDate', '2027-01-01');

    await user.type(screen.getByLabelText(/to date/i), '2027-01-31');
    expect(onFilterChange).toHaveBeenCalledWith('endDate', '2027-01-31');

    await user.selectOptions(screen.getByLabelText(/sort by/i), 'oldest');
    expect(onFilterChange).toHaveBeenCalledWith('sortBy', 'oldest');
  });

  it('TC-FILT-003 [Medium] shows Reset button when filters are active and calls onResetFilters', async () => {
    const user = userEvent.setup();
    const onResetFilters = vi.fn();

    render(
      <TransactionFilters
        filters={{ ...defaultFilters, type: 'expense' }}
        onFilterChange={vi.fn()}
        onResetFilters={onResetFilters}
        resultCount={2}
        totalCount={6}
      />
    );

    const resetBtn = screen.getByRole('button', { name: /reset/i });
    expect(resetBtn).toBeInTheDocument();

    await user.click(resetBtn);
    expect(onResetFilters).toHaveBeenCalledTimes(1);
  });
});
