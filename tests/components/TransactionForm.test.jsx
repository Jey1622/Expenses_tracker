import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, renderHook, act, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TransactionForm from '../../src/components/TransactionForm';
import { useTransactions } from '../../src/hooks/useTransactions';
import { CATEGORIES, TRANSACTION_TYPES } from '../../src/utils/constants';
import { getTodayDateInput } from '../../src/utils/formatters';

function renderAddTransactionForm(props = {}) {
  const defaultProps = {
    editingTransaction: null,
    onSave: vi.fn(),
    onCancelEdit: vi.fn(),
    onValidationError: vi.fn(),
    ...props,
  };

  const result = render(<TransactionForm {...defaultProps} />);
  return {
    ...result,
    ...defaultProps,
  };
}

describe('TransactionForm - Add Transaction', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('A. Component Rendering', () => {
    it('1. renders the Add Transaction form', () => {
      // Arrange & Act
      renderAddTransactionForm();

      // Assert
      expect(
        screen.getByRole('heading', { name: /add transaction/i })
      ).toBeInTheDocument();
      expect(
        screen.getByText(/record a new income or expense entry/i)
      ).toBeInTheDocument();
    });

    it('2. displays all required and optional input fields', () => {
      // Arrange & Act
      renderAddTransactionForm();

      // Assert
      expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
      expect(
        screen.getByRole('group', { name: /transaction type/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /^expense$/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /^income$/i })
      ).toBeInTheDocument();
    });

    it('3. displays the Add Transaction submit button', () => {
      // Arrange & Act
      renderAddTransactionForm();

      // Assert
      const submitButton = screen.getByRole('button', {
        name: /add transaction/i,
      });
      expect(submitButton).toBeInTheDocument();
      expect(submitButton).toHaveAttribute('type', 'submit');
    });
  });

  describe('B. User Input', () => {
    it('4. allows typing into the transaction title input', async () => {
      // Arrange
      const user = userEvent.setup();
      renderAddTransactionForm();
      const titleInput = screen.getByLabelText(/title/i);

      // Act
      await user.type(titleInput, 'Weekly Groceries');

      // Assert
      expect(titleInput).toHaveValue('Weekly Groceries');
    });

    it('5. allows typing into the amount input', async () => {
      // Arrange
      const user = userEvent.setup();
      renderAddTransactionForm();
      const amountInput = screen.getByLabelText(/amount/i);

      // Act
      await user.type(amountInput, '149.99');

      // Assert
      expect(amountInput).toHaveValue(149.99);
    });

    it('6. allows selecting a category', async () => {
      // Arrange
      const user = userEvent.setup();
      renderAddTransactionForm();
      const categorySelect = screen.getByLabelText(/category/i);

      // Act
      await user.selectOptions(categorySelect, 'Utilities');

      // Assert
      expect(categorySelect).toHaveValue('Utilities');
    });

    it('7. allows selecting a transaction date', async () => {
      // Arrange
      const user = userEvent.setup();
      renderAddTransactionForm();
      const dateInput = screen.getByLabelText(/date/i);

      // Act
      await user.clear(dateInput);
      await user.type(dateInput, '2026-11-15');

      // Assert
      expect(dateInput).toHaveValue('2026-11-15');
    });

    it('8. allows toggling between Income and Expense and updates categories', async () => {
      // Arrange
      const user = userEvent.setup();
      renderAddTransactionForm();
      const expenseButton = screen.getByRole('button', { name: /^expense$/i });
      const incomeButton = screen.getByRole('button', { name: /^income$/i });
      const categorySelect = screen.getByLabelText(/category/i);

      // Assert initial Expense state
      expect(expenseButton).toHaveClass('type-pill--expense-active');
      expect(categorySelect).toHaveValue(CATEGORIES.expense[0]);

      // Act - switch to Income
      await user.click(incomeButton);

      // Assert Income state and categories
      expect(incomeButton).toHaveClass('type-pill--income-active');
      expect(expenseButton).not.toHaveClass('type-pill--expense-active');
      expect(categorySelect).toHaveValue(CATEGORIES.income[0]);

      // Act - switch back to Expense
      await user.click(expenseButton);

      // Assert Expense state restored
      expect(expenseButton).toHaveClass('type-pill--expense-active');
      expect(categorySelect).toHaveValue(CATEGORIES.expense[0]);
    });
  });

  describe('C. Form Validation', () => {
    it('9. validates all required fields when form is empty', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave, onValidationError } = renderAddTransactionForm();

      await user.selectOptions(screen.getByLabelText(/category/i), '');
      await user.clear(screen.getByLabelText(/date/i));

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(screen.getByText('Transaction title is required.')).toBeInTheDocument();
      expect(screen.getByText('Amount is required.')).toBeInTheDocument();
      expect(screen.getByText('Please select a category.')).toBeInTheDocument();
      expect(screen.getByText('Transaction date is required.')).toBeInTheDocument();
      expect(onValidationError).toHaveBeenCalledWith(
        'Please fix the highlighted form errors.'
      );
      expect(onSave).not.toHaveBeenCalled();
    });

    it('10. shows validation error when transaction title is empty', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();
      await user.type(screen.getByLabelText(/amount/i), '50');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(screen.getByText('Transaction title is required.')).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('11. shows validation error when transaction title is whitespace only', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();
      await user.type(screen.getByLabelText(/title/i), '     ');
      await user.type(screen.getByLabelText(/amount/i), '50');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(screen.getByText('Transaction title is required.')).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('12. shows validation error when amount is empty', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();
      await user.type(screen.getByLabelText(/title/i), 'Coffee');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(screen.getByText('Amount is required.')).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('13. shows validation error when amount is zero', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();
      await user.type(screen.getByLabelText(/title/i), 'Coffee');
      await user.type(screen.getByLabelText(/amount/i), '0');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(
        screen.getByText('Amount must be greater than zero.')
      ).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('14. shows validation error when amount is negative', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();
      await user.type(screen.getByLabelText(/title/i), 'Refund');
      await user.type(screen.getByLabelText(/amount/i), '-25');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(
        screen.getByText('Amount must be greater than zero.')
      ).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('15. shows validation error when category is empty', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();
      await user.type(screen.getByLabelText(/title/i), 'Internet Bill');
      await user.type(screen.getByLabelText(/amount/i), '60');
      await user.selectOptions(screen.getByLabelText(/category/i), '');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(screen.getByText('Please select a category.')).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });

    it('16. shows validation error when date is empty', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();
      await user.type(screen.getByLabelText(/title/i), 'Internet Bill');
      await user.type(screen.getByLabelText(/amount/i), '60');
      await user.clear(screen.getByLabelText(/date/i));

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(screen.getByText('Transaction date is required.')).toBeInTheDocument();
      expect(onSave).not.toHaveBeenCalled();
    });
  });

  describe('D. Button Click and Submission', () => {
    it('17-19. submits valid form on Add Transaction click and calls onSave once', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave, onValidationError } = renderAddTransactionForm();

      await user.type(screen.getByLabelText(/title/i), 'Dinner');
      await user.type(screen.getByLabelText(/amount/i), '42.5');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(onSave).toHaveBeenCalledTimes(1);
      expect(onValidationError).not.toHaveBeenCalled();
    });

    it('20. prevents submission when form is invalid', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();

      await user.type(screen.getByLabelText(/title/i), 'A');
      await user.type(screen.getByLabelText(/amount/i), '0');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(onSave).not.toHaveBeenCalled();
    });

    it('21. submits the exact entered transaction data', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();

      await user.type(screen.getByLabelText(/title/i), 'Electric Bill');
      await user.type(screen.getByLabelText(/amount/i), '120.75');
      await user.selectOptions(screen.getByLabelText(/category/i), 'Utilities');
      await user.clear(screen.getByLabelText(/date/i));
      await user.type(screen.getByLabelText(/date/i), '2026-12-10');
      await user.type(
        screen.getByLabelText(/description/i),
        'December utility payment'
      );

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(onSave).toHaveBeenCalledWith({
        title: 'Electric Bill',
        amount: '120.75',
        type: TRANSACTION_TYPES.EXPENSE,
        category: 'Utilities',
        date: '2026-12-10',
        description: 'December utility payment',
      });
    });

    it('22. converts amount to a number when adding a transaction via useTransactions', async () => {
      // Arrange
      const user = userEvent.setup();
      const { result } = renderHook(() => useTransactions());
      await waitFor(() => expect(result.current.isLoading).toBe(false));

      renderAddTransactionForm({
        onSave: (formValues) => {
          act(() => {
            result.current.addTransaction(formValues);
          });
        },
      });

      await user.type(screen.getByLabelText(/title/i), 'Freelance Gig');
      await user.type(screen.getByLabelText(/amount/i), '250.5');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(result.current.transactions).toHaveLength(1);
      expect(typeof result.current.transactions[0].amount).toBe('number');
      expect(result.current.transactions[0].amount).toBe(250.5);
    });

    it('23. submits Income transaction type and Income category correctly', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();

      await user.click(screen.getByRole('button', { name: /^income$/i }));
      await user.type(screen.getByLabelText(/title/i), 'Monthly Salary');
      await user.type(screen.getByLabelText(/amount/i), '5000');
      await user.selectOptions(screen.getByLabelText(/category/i), 'Salary');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Monthly Salary',
          type: TRANSACTION_TYPES.INCOME,
          category: 'Salary',
        })
      );
    });
  });

  describe('E. Form Reset', () => {
    it('24. resets form fields to defaults after successful submission', async () => {
      // Arrange
      const user = userEvent.setup();
      renderAddTransactionForm();

      const titleInput = screen.getByLabelText(/title/i);
      const amountInput = screen.getByLabelText(/amount/i);
      const categorySelect = screen.getByLabelText(/category/i);
      const dateInput = screen.getByLabelText(/date/i);
      const descriptionInput = screen.getByLabelText(/description/i);

      await user.click(screen.getByRole('button', { name: /^income$/i }));
      await user.type(titleInput, 'Bonus');
      await user.type(amountInput, '800');
      await user.selectOptions(categorySelect, 'Freelance');
      await user.clear(dateInput);
      await user.type(dateInput, '2026-10-05');
      await user.type(descriptionInput, 'Q4 bonus');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(titleInput).toHaveValue('');
      expect(amountInput).toHaveValue(null);
      expect(descriptionInput).toHaveValue('');
      expect(
        screen.getByRole('button', { name: /^expense$/i })
      ).toHaveClass('type-pill--expense-active');
      expect(categorySelect).toHaveValue(CATEGORIES.expense[0]);
      expect(dateInput).toHaveValue(getTodayDateInput());
    });

    it('25. clears validation errors after a subsequent successful submission', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();

      // Trigger validation errors first
      await user.click(screen.getByRole('button', { name: /add transaction/i }));
      expect(screen.getByText('Transaction title is required.')).toBeInTheDocument();
      expect(screen.getByText('Amount is required.')).toBeInTheDocument();

      // Fix inputs
      await user.type(screen.getByLabelText(/title/i), 'Lunch');
      await user.type(screen.getByLabelText(/amount/i), '18.5');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(onSave).toHaveBeenCalledTimes(1);
      expect(
        screen.queryByText('Transaction title is required.')
      ).not.toBeInTheDocument();
      expect(screen.queryByText('Amount is required.')).not.toBeInTheDocument();
    });

    it('26. preserves entered values when validation fails', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();

      const titleInput = screen.getByLabelText(/title/i);
      const amountInput = screen.getByLabelText(/amount/i);
      const descriptionInput = screen.getByLabelText(/description/i);

      await user.type(titleInput, 'Gym Membership');
      await user.type(amountInput, '0');
      await user.type(descriptionInput, 'Monthly gym fee');

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(onSave).not.toHaveBeenCalled();
      expect(
        screen.getByText('Amount must be greater than zero.')
      ).toBeInTheDocument();
      expect(titleInput).toHaveValue('Gym Membership');
      expect(amountInput).toHaveValue(0);
      expect(descriptionInput).toHaveValue('Monthly gym fee');
    });
  });

  describe('F. Edit Mode and Boundary Validation', () => {
    it('27. pre-populates form fields in Edit mode and submits updated values', async () => {
      // Arrange
      const user = userEvent.setup();
      const onSave = vi.fn();
      const onCancelEdit = vi.fn();
      const editingTransaction = {
        id: 'tx-edit-1',
        title: 'Old Rent',
        amount: 1200,
        type: 'expense',
        category: 'Housing & Rent',
        date: '2027-01-01',
        description: 'Monthly lease',
      };

      render(
        <TransactionForm
          key={editingTransaction.id}
          editingTransaction={editingTransaction}
          onSave={onSave}
          onCancelEdit={onCancelEdit}
          onValidationError={vi.fn()}
        />
      );

      expect(
        screen.getByRole('heading', { name: /edit transaction/i })
      ).toBeInTheDocument();
      const titleInput = screen.getByLabelText(/title/i);
      expect(titleInput).toHaveValue('Old Rent');

      // Act
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Rent');
      await user.click(
        screen.getByRole('button', { name: /update transaction/i })
      );

      // Assert
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Updated Rent',
          amount: '1200',
          category: 'Housing & Rent',
        })
      );

      await user.click(screen.getByRole('button', { name: /cancel edit/i }));
      expect(onCancelEdit).toHaveBeenCalledTimes(1);
    });

    it('28. rejects single-character title and description exceeding 240 characters', async () => {
      // Arrange
      const user = userEvent.setup();
      const { onSave } = renderAddTransactionForm();

      await user.type(screen.getByLabelText(/title/i), 'A');
      await user.type(screen.getByLabelText(/amount/i), '25');
      await user.type(
        screen.getByLabelText(/description/i),
        'x'.repeat(241)
      );

      // Act
      await user.click(screen.getByRole('button', { name: /add transaction/i }));

      // Assert
      expect(onSave).not.toHaveBeenCalled();
      expect(
        screen.getByText('Title must be at least 2 characters long.')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Description must be 240 characters or fewer.')
      ).toBeInTheDocument();
    },15000);
  });
});
