import { useState } from 'react';
import { FiPlusCircle, FiSave, FiX } from 'react-icons/fi';
import { CATEGORIES, TRANSACTION_TYPES } from '../utils/constants';
import { getTodayDateInput } from '../utils/formatters';
import { validateTransactionForm } from '../utils/validation';

function buildInitialState(editingTransaction) {
  if (editingTransaction) {
    return {
      title: editingTransaction.title || '',
      amount: String(editingTransaction.amount ?? ''),
      type: editingTransaction.type || TRANSACTION_TYPES.EXPENSE,
      category: editingTransaction.category || '',
      date: editingTransaction.date || getTodayDateInput(),
      description: editingTransaction.description || '',
    };
  }

  return {
    title: '',
    amount: '',
    type: TRANSACTION_TYPES.EXPENSE,
    category: CATEGORIES.expense[0],
    date: getTodayDateInput(),
    description: '',
  };
}

export default function TransactionForm({
  editingTransaction,
  onSave,
  onCancelEdit,
  onValidationError,
}) {
  const [formValues, setFormValues] = useState(() =>
    buildInitialState(editingTransaction)
  );
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableCategories = CATEGORIES[formValues.type] || [];

  const handleTypeChange = (nextType) => {
    const nextCategories = CATEGORIES[nextType] || [];
    setFormValues((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategories.includes(prev.category)
        ? prev.category
        : nextCategories[0] || '',
    }));
    setErrors((prev) => ({ ...prev, type: undefined, category: undefined }));
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const { isValid, errors: validationErrors } =
      validateTransactionForm(formValues);

    if (!isValid) {
      setErrors(validationErrors);
      if (onValidationError) {
        onValidationError('Please fix the highlighted form errors.');
      }
      return;
    }

    setIsSubmitting(true);
    try {
      onSave(formValues);
      if (!editingTransaction) {
        setFormValues(buildInitialState(null));
      }
      setErrors({});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="card">
      <div className="card__header">
        <div>
          <h3 className="card__title">
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <p className="card__subtitle">
            {editingTransaction
              ? 'Update the selected transaction details'
              : 'Record a new income or expense entry'}
          </p>
        </div>
        {editingTransaction && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={onCancelEdit}
          >
            <FiX />
            <span>Cancel Edit</span>
          </button>
        )}
      </div>

      <form className="tx-form" onSubmit={handleSubmit} noValidate>
        <div className="tx-form__type-toggle" role="group" aria-label="Transaction Type">
          <button
            type="button"
            className={`type-pill ${
              formValues.type === TRANSACTION_TYPES.EXPENSE
                ? 'type-pill--expense-active'
                : ''
            }`}
            onClick={() => handleTypeChange(TRANSACTION_TYPES.EXPENSE)}
          >
            Expense
          </button>
          <button
            type="button"
            className={`type-pill ${
              formValues.type === TRANSACTION_TYPES.INCOME
                ? 'type-pill--income-active'
                : ''
            }`}
            onClick={() => handleTypeChange(TRANSACTION_TYPES.INCOME)}
          >
            Income
          </button>
        </div>

        <div className="tx-form__grid">
          <div className="form-field">
            <label htmlFor="tx-title" className="form-label">
              Title <span className="required-star">*</span>
            </label>
            <input
              id="tx-title"
              name="title"
              type="text"
              className={`form-input ${errors.title ? 'form-input--error' : ''}`}
              placeholder="e.g., Grocery shopping, Monthly salary"
              value={formValues.title}
              onChange={handleFieldChange}
            />
            {errors.title && <p className="form-error">{errors.title}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="tx-amount" className="form-label">
              Amount (USD) <span className="required-star">*</span>
            </label>
            <input
              id="tx-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              className={`form-input ${errors.amount ? 'form-input--error' : ''}`}
              placeholder="0.00"
              value={formValues.amount}
              onChange={handleFieldChange}
            />
            {errors.amount && <p className="form-error">{errors.amount}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="tx-category" className="form-label">
              Category <span className="required-star">*</span>
            </label>
            <select
              id="tx-category"
              name="category"
              className={`form-input ${errors.category ? 'form-input--error' : ''}`}
              value={formValues.category}
              onChange={handleFieldChange}
            >
              <option value="">Select category</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <p className="form-error">{errors.category}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="tx-date" className="form-label">
              Date <span className="required-star">*</span>
            </label>
            <input
              id="tx-date"
              name="date"
              type="date"
              className={`form-input ${errors.date ? 'form-input--error' : ''}`}
              value={formValues.date}
              onChange={handleFieldChange}
            />
            {errors.date && <p className="form-error">{errors.date}</p>}
          </div>

          <div className="form-field form-field--full">
            <label htmlFor="tx-description" className="form-label">
              Description
            </label>
            <textarea
              id="tx-description"
              name="description"
              rows={2}
              className={`form-input form-textarea ${
                errors.description ? 'form-input--error' : ''
              }`}
              placeholder="Optional notes about this transaction..."
              value={formValues.description}
              onChange={handleFieldChange}
            />
            {errors.description && (
              <p className="form-error">{errors.description}</p>
            )}
          </div>
        </div>

        <div className="tx-form__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={isSubmitting}
          >
            {editingTransaction ? <FiSave /> : <FiPlusCircle />}
            <span>
              {isSubmitting
                ? 'Saving...'
                : editingTransaction
                ? 'Update Transaction'
                : 'Add Transaction'}
            </span>
          </button>
        </div>
      </form>
    </section>
  );
}
