import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { Menu, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import './index.css';

const pageMap = {
  dashboard: { title: 'Dashboard',  component: Dashboard },
  products:  { title: 'Products',   component: Products  },
  customers: { title: 'Customers',  component: Customers },
  orders:    { title: 'Orders',     component: Orders    },
};

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { title, component: Page } = pageMap[page];

  const navigate = (id) => {
    setPage(id);
    setSidebarOpen(false);
  };

  useEffect(() => {
    const handler = (e) => {
      if (sidebarOpen && !e.target.closest('.sidebar') && !e.target.closest('.hamburger')) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [sidebarOpen]);

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <Sidebar current={page} onChange={navigate} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content">
        <header className="topbar">
          <button className="hamburger" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle sidebar">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="topbar-title">{title}</span>
          <span className="topbar-badge">Inventory Manager</span>
        </header>
        <Page />
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--bg2)',
            color: 'var(--text)',
            border: '1px solid var(--border2)',
            fontFamily: 'var(--font)',
            fontSize: '0.85rem',
          },
          success: { iconTheme: { primary: '#00d9a3', secondary: '#0a0a0f' } },
          error:   { iconTheme: { primary: '#ff6b6b', secondary: '#0a0a0f' } },
        }}
      />
    </div>
  );
}