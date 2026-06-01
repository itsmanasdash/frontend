import { LayoutDashboard, Package, Users, ShoppingCart, X } from 'lucide-react';

const pages = [
  { id: 'dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { id: 'products',  label: 'Products',   icon: Package },
  { id: 'customers', label: 'Customers',  icon: Users },
  { id: 'orders',    label: 'Orders',     icon: ShoppingCart },
];

export default function Sidebar({ current, onChange, isOpen, onClose }) {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <h1>Inventory<br />Manager</h1>
        <button className="sidebar-close" onClick={onClose} aria-label="Close sidebar">
          <X size={18} />
        </button>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {pages.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${current === id ? 'active' : ''}`}
            onClick={() => onChange(id)}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}