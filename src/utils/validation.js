export function validateTransactionForm(values) {
  const errors = {};

  const trimmedTitle = (values.title || '').trim();
  if (!trimmedTitle) {
    errors.title = 'Transaction title is required.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Title must be at least 2 characters long.';
  } else if (trimmedTitle.length > 80) {
    errors.title = 'Title must be 80 characters or fewer.';
  }

  const rawAmount = values.amount;
  const parsedAmount = Number(rawAmount);
  if (rawAmount === '' || rawAmount === null || rawAmount === undefined) {
    errors.amount = 'Amount is required.';
  } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than zero.';
  }

  if (values.type !== 'income' && values.type !== 'expense') {
    errors.type = 'Please select a valid transaction type.';
  }

  if (!(values.category || '').trim()) {
    errors.category = 'Please select a category.';
  }

  if (!(values.date || '').trim()) {
    errors.date = 'Transaction date is required.';
  }

  if (values.description && values.description.length > 240) {
    errors.description = 'Description must be 240 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
