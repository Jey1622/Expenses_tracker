import { FiEdit2, FiTrash2, FiInbox } from 'react-icons/fi';
import { formatCurrency, formatDate } from '../utils/formatters';
import EmptyState from './EmptyState';

export default function TransactionTable({
  transactions,
  totalCount,
  onEdit,
  onDeleteRequest,
  onResetFilters,
}) {
  if (transactions.length === 0) {
    const isFilteredEmpty = totalCount > 0;
    return (
      <section className="card">
        <EmptyState
          icon={<FiInbox />}
          title={
            isFilteredEmpty
              ? 'No matching transactions'
              : 'No transactions recorded yet'
          }
          description={
            isFilteredEmpty
              ? 'Try adjusting your search query, category, or date range filters.'
              : 'Use the form above to add your first income or expense transaction.'
          }
          actionLabel={isFilteredEmpty ? 'Clear Filters' : undefined}
          onAction={isFilteredEmpty ? onResetFilters : undefined}
        />
      </section>
    );
  }

  return (
    <section className="card table-card">
      <div className="card__header">
        <div>
          <h3 className="card__title">Transaction History</h3>
          <p className="card__subtitle">
            Manage, edit, or remove your recorded transactions
          </p>
        </div>
      </div>

      <div className="table-responsive">
        <table className="tx-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Type</th>
              <th className="tx-table__amount-col">Amount</th>
              <th className="tx-table__actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <tr key={tx.id}>
                  <td>
                    <div className="tx-table__title">{tx.title}</div>
                    {tx.description && (
                      <div className="tx-table__desc">{tx.description}</div>
                    )}
                  </td>
                  <td>
                    <span className="category-chip">{tx.category}</span>
                  </td>
                  <td className="tx-table__date">{formatDate(tx.date)}</td>
                  <td>
                    <span
                      className={`badge ${
                        isIncome ? 'badge--income' : 'badge--expense'
                      }`}
                    >
                      {isIncome ? 'Income' : 'Expense'}
                    </span>
                  </td>
                  <td
                    className={`tx-table__amount ${
                      isIncome ? 'amount--income' : 'amount--expense'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </td>
                  <td className="tx-table__actions">
                    <button
                      type="button"
                      className="icon-btn icon-btn--edit"
                      onClick={() => onEdit(tx)}
                      aria-label={`Edit ${tx.title}`}
                      title="Edit transaction"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn--delete"
                      onClick={() => onDeleteRequest(tx)}
                      aria-label={`Delete ${tx.title}`}
                      title="Delete transaction"
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
