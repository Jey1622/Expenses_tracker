import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiList,
  FiPieChart,
  FiX,
  FiDatabase,
} from 'react-icons/fi';

export default function Sidebar({ isOpen, onClose, onLoadSampleData, hasTransactions }) {
  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <span className="sidebar__logo" aria-hidden="true">
              <FiPieChart />
            </span>
            <div>
              <h1 className="sidebar__title">FinTrack</h1>
              <p className="sidebar__subtitle">Expense Tracker</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn sidebar__close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <FiX />
          </button>
        </div>

        <nav className="sidebar__nav">
          <NavLink
            to="/"
            end
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <FiHome className="sidebar__link-icon" />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/transactions"
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
            }
          >
            <FiList className="sidebar__link-icon" />
            <span>Transactions</span>
          </NavLink>
        </nav>

        <div className="sidebar__footer">
          {!hasTransactions && (
            <button
              type="button"
              className="btn btn--secondary btn--full"
              onClick={() => {
                onLoadSampleData();
                onClose();
              }}
            >
              <FiDatabase />
              <span>Load Sample Data</span>
            </button>
          )}
          <p className="sidebar__storage-note">
            Saved automatically in browser LocalStorage
          </p>
        </div>
      </aside>
    </>
  );
}
