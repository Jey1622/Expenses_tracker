import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Sidebar from '../../src/components/Sidebar';
import Topbar from '../../src/components/Topbar';
import SummaryCard from '../../src/components/SummaryCard';
import EmptyState from '../../src/components/EmptyState';
import LoadingSpinner from '../../src/components/LoadingSpinner';
import ConfirmModal from '../../src/components/ConfirmModal';
import ToastContainer from '../../src/components/ToastContainer';
import { renderWithRouter } from '../utils/testHelpers';

describe('Layout and Feedback Components', () => {
  describe('Sidebar', () => {
    it('TC-LAY-001 [High] renders navigation links and Load Sample Data when empty', async () => {
      const user = userEvent.setup();
      const onLoadSampleData = vi.fn();
      const onClose = vi.fn();

      renderWithRouter(
        <Sidebar
          isOpen={true}
          onClose={onClose}
          onLoadSampleData={onLoadSampleData}
          hasTransactions={false}
        />
      );

      expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /transactions/i })).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /load sample data/i }));
      expect(onLoadSampleData).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalled();
    });

    it('TC-LAY-002 [Medium] hides Load Sample Data when transactions already exist and closes on mobile close button', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();

      renderWithRouter(
        <Sidebar
          isOpen={true}
          onClose={onClose}
          onLoadSampleData={vi.fn()}
          hasTransactions={true}
        />
      );

      expect(
        screen.queryByRole('button', { name: /load sample data/i })
      ).not.toBeInTheDocument();

      await user.click(
        screen.getByRole('button', { name: /close navigation menu/i })
      );
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Topbar', () => {
    it('TC-LAY-003 [High] displays Dashboard title and Add Transaction button on / route', async () => {
      const user = userEvent.setup();
      const onMenuClick = vi.fn();

      renderWithRouter(<Topbar onMenuClick={onMenuClick} />, { route: '/' });

      expect(screen.getByRole('heading', { name: /^dashboard$/i })).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /add transaction/i })
      ).toBeInTheDocument();

      await user.click(
        screen.getByRole('button', { name: /open navigation menu/i })
      );
      expect(onMenuClick).toHaveBeenCalledTimes(1);
    });

    it('TC-LAY-004 [Medium] displays Transactions title and hides Add Transaction button on /transactions route', () => {
      renderWithRouter(<Topbar onMenuClick={vi.fn()} />, {
        route: '/transactions',
      });

      expect(
        screen.getByRole('heading', { name: /^transactions$/i })
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /add transaction/i })
      ).not.toBeInTheDocument();
    });
  });

  describe('SummaryCard, EmptyState, and LoadingSpinner', () => {
    it('TC-UI-001 [Medium] renders SummaryCard with title, value, hint, and variant', () => {
      const { container } = render(
        <SummaryCard
          title="Total Income"
          value="$5,000.00"
          icon={<span>$</span>}
          variant="income"
          hint="All recorded earnings"
        />
      );

      expect(screen.getByText('Total Income')).toBeInTheDocument();
      expect(screen.getByText('$5,000.00')).toBeInTheDocument();
      expect(screen.getByText('All recorded earnings')).toBeInTheDocument();
      expect(container.firstChild).toHaveClass('summary-card--income');
    });

    it('TC-UI-002 [Medium] renders EmptyState and triggers optional action callback', async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();

      render(
        <EmptyState
          title="Nothing here"
          description="Try adding an item"
          actionLabel="Add Item"
          onAction={onAction}
        />
      );

      expect(screen.getByText('Nothing here')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /add item/i }));
      expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('TC-UI-003 [Medium] renders LoadingSpinner with accessible status role', () => {
      render(<LoadingSpinner label="Fetching records..." />);
      expect(screen.getByRole('status')).toHaveTextContent('Fetching records...');
    });
  });

  describe('ConfirmModal and ToastContainer', () => {
    it('TC-UI-004 [High] renders ConfirmModal when open and handles confirm/cancel actions', async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      const onCancel = vi.fn();

      const { rerender } = render(
        <ConfirmModal
          isOpen={false}
          message="Delete this?"
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      rerender(
        <ConfirmModal
          isOpen={true}
          title="Delete Transaction"
          message="Are you sure?"
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /^cancel$/i }));
      expect(onCancel).toHaveBeenCalledTimes(1);

      await user.click(screen.getByRole('button', { name: /^delete$/i }));
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });

    it('TC-UI-005 [Medium] renders ToastContainer notifications and dismisses on click', async () => {
      const user = userEvent.setup();
      const onDismiss = vi.fn();

      render(
        <ToastContainer
          toasts={[
            { id: 't1', message: 'Transaction saved', type: 'success' },
            { id: 't2', message: 'Invalid input', type: 'error' },
          ]}
          onDismiss={onDismiss}
        />
      );

      expect(screen.getByText('Transaction saved')).toBeInTheDocument();
      expect(screen.getByText('Invalid input')).toBeInTheDocument();

      const dismissButtons = screen.getAllByRole('button', {
        name: /dismiss notification/i,
      });
      await user.click(dismissButtons[0]);
      expect(onDismiss).toHaveBeenCalledWith('t1');
    });
  });
});
