import { FiMenu, FiPlus } from 'react-icons/fi';
import { useLocation, useNavigate } from 'react-router-dom';

const PAGE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Overview of your income, expenses, and spending trends',
  },
  '/transactions': {
    title: 'Transactions',
    subtitle: 'Add, edit, search, and filter your financial records',
  },
};

export default function Topbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();

  const meta = PAGE_META[location.pathname] || PAGE_META['/'];

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button
          type="button"
          className="icon-btn topbar__menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <FiMenu />
        </button>
        <div>
          <h2 className="topbar__title">{meta.title}</h2>
          <p className="topbar__subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="topbar__actions">
        {location.pathname !== '/transactions' && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => navigate('/transactions')}
          >
            <FiPlus />
            <span>Add Transaction</span>
          </button>
        )}
      </div>
    </header>
  );
}
