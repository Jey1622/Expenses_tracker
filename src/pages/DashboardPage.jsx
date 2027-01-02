import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiTrendingUp,
  FiTrendingDown,
  FiCreditCard,
  FiLayers,
  FiArrowRight,
  FiPieChart,
  FiBarChart2,
  FiInbox,
} from 'react-icons/fi';
import SummaryCard from '../components/SummaryCard';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  calculateSummary,
  calculateCategoryBreakdown,
  calculateMonthlySummary,
  getRecentTransactions,
} from '../utils/calculations';
import { formatCurrency, formatDate } from '../utils/formatters';

const CATEGORY_COLORS = [
  '#4f46e5',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
];

export default function DashboardPage({
  transactions,
  isLoading,
  onLoadSampleData,
}) {
  const navigate = useNavigate();

  const summary = useMemo(
    () => calculateSummary(transactions),
    [transactions]
  );

  const recentTransactions = useMemo(
    () => getRecentTransactions(transactions, 5),
    [transactions]
  );

  const categoryBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions),
    [transactions]
  );

  const monthlySummary = useMemo(
    () => calculateMonthlySummary(transactions),
    [transactions]
  );

  const maxMonthlyValue = useMemo(() => {
    if (monthlySummary.length === 0) return 1;
    return Math.max(
      1,
      ...monthlySummary.flatMap((m) => [m.income, m.expense])
    );
  }, [monthlySummary]);

  if (isLoading) {
    return <LoadingSpinner label="Loading your financial dashboard..." />;
  }

  return (
    <div className="dashboard-page">
      <section className="summary-grid" aria-label="Financial Summary">
        <SummaryCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome)}
          icon={<FiTrendingUp />}
          variant="income"
          hint="All recorded earnings"
        />
        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses)}
          icon={<FiTrendingDown />}
          variant="expense"
          hint="All recorded spending"
        />
        <SummaryCard
          title="Current Balance"
          value={formatCurrency(summary.currentBalance)}
          icon={<FiCreditCard />}
          variant={summary.currentBalance >= 0 ? 'balance' : 'expense'}
          hint={
            summary.currentBalance >= 0
              ? 'Net positive balance'
              : 'Expenses exceed income'
          }
        />
        <SummaryCard
          title="Total Transactions"
          value={String(summary.totalTransactions)}
          icon={<FiLayers />}
          variant="neutral"
          hint="Income & expense entries"
        />
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card__header">
            <div>
              <h3 className="card__title">Monthly Income vs Expense</h3>
              <p className="card__subtitle">
                Comparison across recent active monthssssss
              </p>
            </div>
          </div>

          {monthlySummary.length === 0 ? (
            <EmptyState
              icon={<FiBarChart2 />}
              title="No monthly data yet"
              description="Add income or expense transactions to see your monthly cash flow comparison."
            />
          ) : (
            <div className="monthly-list">
              <div className="monthly-legend">
                <span className="legend-item">
                  <span className="legend-dot legend-dot--income" />
                  Income
                </span>
                <span className="legend-item">
                  <span className="legend-dot legend-dot--expense" />
                  Expense
                </span>
              </div>

              {monthlySummary.map((month) => {
                const incomeWidth = Math.round(
                  (month.income / maxMonthlyValue) * 100
                );
                const expenseWidth = Math.round(
                  (month.expense / maxMonthlyValue) * 100
                );

                return (
                  <div key={month.monthKey} className="monthly-row">
                    <div className="monthly-row__header">
                      <span className="monthly-row__label">
                        {month.monthLabel}
                      </span>
                      <span
                        className={`monthly-row__net ${
                          month.net >= 0 ? 'amount--income' : 'amount--expense'
                        }`}
                      >
                        Net: {month.net >= 0 ? '+' : ''}
                        {formatCurrency(month.net)}
                      </span>
                    </div>

                    <div className="monthly-bars">
                      <div className="monthly-bar-line">
                        <div className="monthly-bar-track">
                          <div
                            className="monthly-bar-fill monthly-bar-fill--income"
                            style={{ width: `${incomeWidth}%` }}
                          />
                        </div>
                        <span className="monthly-bar-value">
                          {formatCurrency(month.income)}
                        </span>
                      </div>

                      <div className="monthly-bar-line">
                        <div className="monthly-bar-track">
                          <div
                            className="monthly-bar-fill monthly-bar-fill--expense"
                            style={{ width: `${expenseWidth}%` }}
                          />
                        </div>
                        <span className="monthly-bar-value">
                          {formatCurrency(month.expense)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card__header">
            <div>
              <h3 className="card__title">Expense Breakdown by Category</h3>
              <p className="card__subtitle">
                Where your money goes
              </p>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <EmptyState
              icon={<FiPieChart />}
              title="No expenses recorded"
              description="Once you log expenses, your spending distribution by category will appear here."
            />
          ) : (
            <div className="breakdown-list">
              {categoryBreakdown.map((item, index) => {
                const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];
                return (
                  <div key={item.category} className="breakdown-item">
                    <div className="breakdown-item__header">
                      <div className="breakdown-item__name-wrap">
                        <span
                          className="breakdown-item__dot"
                          style={{ backgroundColor: color }}
                        />
                        <span className="breakdown-item__name">
                          {item.category}
                        </span>
                        <span className="breakdown-item__count">
                          ({item.count})
                        </span>
                      </div>
                      <div className="breakdown-item__values">
                        <span className="breakdown-item__amount">
                          {formatCurrency(item.amount)}
                        </span>
                        <span className="breakdown-item__percent">
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, item.percentage)}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card__header">
          <div>
            <h3 className="card__title">Recent Transactions</h3>
            <p className="card__subtitle">
              Your latest {recentTransactions.length} recorded entries
            </p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => navigate('/transactions')}
          >
            <span>View All</span>
            <FiArrowRight />
          </button>
        </div>

        {recentTransactions.length === 0 ? (
          <EmptyState
            icon={<FiInbox />}
            title="No transactions yet"
            description="Start by adding your first transaction or load sample data to explore the dashboard."
            actionLabel="Load Sample Data"
            onAction={onLoadSampleData}
          />
        ) : (
          <div className="recent-list">
            {recentTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <div key={tx.id} className="recent-item">
                  <div className="recent-item__left">
                    <span
                      className={`recent-item__indicator ${
                        isIncome
                          ? 'recent-item__indicator--income'
                          : 'recent-item__indicator--expense'
                      }`}
                    >
                      {isIncome ? <FiTrendingUp /> : <FiTrendingDown />}
                    </span>
                    <div>
                      <div className="recent-item__title">{tx.title}</div>
                      <div className="recent-item__meta">
                        <span>{tx.category}</span>
                        <span aria-hidden="true">•</span>
                        <span>{formatDate(tx.date)}</span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`recent-item__amount ${
                      isIncome ? 'amount--income' : 'amount--expense'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
