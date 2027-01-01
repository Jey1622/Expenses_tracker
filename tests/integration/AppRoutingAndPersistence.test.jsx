import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';
import { STORAGE_KEY } from '../../src/utils/constants';

describe('App Integration - Routing and LocalStorage Persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('TC-INT-001 [High] navigates between Dashboard and Transactions and persists added transaction across reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    // Wait for initial hydration
    await waitFor(() =>
      expect(screen.getByText('No transactions yet')).toBeInTheDocument()
    );

    // Navigate via Topbar CTA button
    await user.click(screen.getByRole('button', { name: /add transaction/i }));
    expect(
      screen.getByRole('heading', { name: /^transactions$/i })
    ).toBeInTheDocument();

    // Add a transaction
    await user.click(screen.getByRole('button', { name: /^income$/i }));
    await user.type(screen.getByLabelText(/^title/i), 'Consulting Fee');
    await user.type(screen.getByLabelText(/amount/i), '1200');
    await user.click(screen.getByRole('button', { name: /add transaction/i }));

    expect(
      screen.getByText('Transaction added successfully.')
    ).toBeInTheDocument();
    expect(screen.getByText('Consulting Fee')).toBeInTheDocument();

    // Navigate back to Dashboard via Sidebar
    await user.click(screen.getByRole('link', { name: /dashboard/i }));
    expect(screen.getAllByText('$1,200.00').length).toBeGreaterThanOrEqual(1);

    // Simulate browser refresh by unmounting and remounting App
    unmount();
    render(<App />);

    await waitFor(() =>
      expect(screen.getByText('Consulting Fee')).toBeInTheDocument()
    );
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(1);
  });

  it('TC-INT-002 [Medium] redirects unknown routes to Dashboard', async () => {
    window.history.pushState({}, '', '/non-existent-route');
    render(<App />);

    await waitFor(() =>
      expect(
        screen.getByRole('heading', { name: /^dashboard$/i })
      ).toBeInTheDocument()
    );
  });
});
