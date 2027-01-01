import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ToastContainer from './components/ToastContainer';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import { useTransactions } from './hooks/useTransactions';
import { useToast } from './hooks/useToast';
import './App.css';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    transactions,
    isLoading,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    loadSampleData,
  } = useTransactions();

  const { toasts, showToast, dismissToast } = useToast();

  const handleLoadSampleData = () => {
    loadSampleData();
    showToast('Sample transactions loaded.', 'success');
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onLoadSampleData={handleLoadSampleData}
          hasTransactions={transactions.length > 0}
        />

        <div className="app-main">
          <Topbar onMenuClick={() => setSidebarOpen(true)} />

          <main className="main-content">
            <Routes>
              <Route
                path="/"
                element={
                  <DashboardPage
                    transactions={transactions}
                    isLoading={isLoading}
                    onLoadSampleData={handleLoadSampleData}
                  />
                }
              />
              <Route
                path="/transactions"
                element={
                  <TransactionsPage
                    transactions={transactions}
                    isLoading={isLoading}
                    onAddTransaction={addTransaction}
                    onUpdateTransaction={updateTransaction}
                    onDeleteTransaction={deleteTransaction}
                    showToast={showToast}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </BrowserRouter>
  );
}
