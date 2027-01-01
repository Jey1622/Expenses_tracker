import { FiSearch, FiRotateCcw } from 'react-icons/fi';
import { ALL_CATEGORIES } from '../utils/constants';

export default function TransactionFilters({
  filters,
  onFilterChange,
  onResetFilters,
  resultCount,
  totalCount,
}) {
  const hasActiveFilters =
    filters.search !== '' ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.startDate !== '' ||
    filters.endDate !== '' ||
    filters.sortBy !== 'newest';

  return (
    <section className="card filters-card" aria-label="Search and filter transactions">
      <div className="filters-card__top">
        <div className="search-input-wrap">
          <FiSearch className="search-input-wrap__icon" aria-hidden="true" />
          <input
            type="search"
            className="form-input search-input-wrap__field"
            placeholder="Search by transaction title..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            aria-label="Search transactions by title"
          />
        </div>

        <div className="filters-card__meta">
          <span className="filters-card__count">
            Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong>
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onResetFilters}
            >
              <FiRotateCcw />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="filters-grid">
        <div className="form-field">
          <label htmlFor="filter-type" className="form-label">
            Type
          </label>
          <select
            id="filter-type"
            className="form-input"
            value={filters.type}
            onChange={(e) => onFilterChange('type', e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="filter-category" className="form-label">
            Category
          </label>
          <select
            id="filter-category"
            className="form-input"
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="filter-start-date" className="form-label">
            From Date
          </label>
          <input
            id="filter-start-date"
            type="date"
            className="form-input"
            value={filters.startDate}
            onChange={(e) => onFilterChange('startDate', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="filter-end-date" className="form-label">
            To Date
          </label>
          <input
            id="filter-end-date"
            type="date"
            className="form-input"
            value={filters.endDate}
            onChange={(e) => onFilterChange('endDate', e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="filter-sort" className="form-label">
            Sort By
          </label>
          <select
            id="filter-sort"
            className="form-input"
            value={filters.sortBy}
            onChange={(e) => onFilterChange('sortBy', e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>
    </section>
  );
}
