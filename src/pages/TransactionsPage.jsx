import { useState, useMemo } from 'react';
import TransactionForm from '../components/TransactionForm';
import TransactionFilters from '../components/TransactionFilters';
import TransactionTable from '../components/TransactionTable';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { filterAndSortTransactions } from '../utils/calculations';

const INITIAL_FILTERS = {
  search: '',
  type: 'all',
  category: 'all',
  startDate: '',
  endDate: '',
  sortBy: 'newest',
};

export default function TransactionsPage({
  transactions,
  isLoading,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  showToast,
}) {
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const filteredTransactions = useMemo(
    () => filterAndSortTransactions(transactions, filters),
    [transactions, filters]
  );

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleSaveTransaction = (formValues) => {
    if (editingTransaction) {
      onUpdateTransaction(editingTransaction.id, formValues);
      setEditingTransaction(null);
      showToast('Transaction updated successfully.', 'success');
    } else {
      onAddTransaction(formValues);
      showToast('Transaction added successfully.', 'success');
    }
  };

  const handleEditClick = (tx) => {
    setEditingTransaction(tx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = () => {
    if (!transactionToDelete) return;
    onDeleteTransaction(transactionToDelete.id);
    if (editingTransaction && editingTransaction.id === transactionToDelete.id) {
      setEditingTransaction(null);
    }
    setTransactionToDelete(null);
    showToast('Transaction deleted successfully.', 'success');
  };

  return (
    <div className="transactions-page">
      <TransactionForm
        key={editingTransaction ? editingTransaction.id : 'new'}
        editingTransaction={editingTransaction}
        onSave={handleSaveTransaction}
        onCancelEdit={() => setEditingTransaction(null)}
        onValidationError={(msg) => showToast(msg, 'error')}
      />

      <TransactionFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onResetFilters={handleResetFilters}
        resultCount={filteredTransactions.length}
        totalCount={transactions.length}
      />

      {isLoading ? (
        <LoadingSpinner label="Loading transactions..." />
      ) : (
        <TransactionTable
          transactions={filteredTransactions}
          totalCount={transactions.length}
          onEdit={handleEditClick}
          onDeleteRequest={setTransactionToDelete}
          onResetFilters={handleResetFilters}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(transactionToDelete)}
        title="Delete Transaction"
        message={
          transactionToDelete
            ? `Are you sure you want to delete "${transactionToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTransactionToDelete(null)}
      />
    </div>
  );
}
