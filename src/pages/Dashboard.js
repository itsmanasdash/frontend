import { useEffect, useState } from 'react';
import { getDashboard } from '../api/client';
import { Package, Users, ShoppingCart, AlertTriangle, CheckCircle2, TrendingUp, BarChart3, Boxes } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(r => setData(r.data))
      .catch(() => setError('Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /> Loading dashboard…</div>;
  if (error)   return <div className="error-msg">{error}</div>;

  const stats = [
    { label: 'Total Products',  value: data.total_products,  icon: Package,       color: '#6c63ff' },
    { label: 'Total Customers', value: data.total_customers, icon: Users,         color: '#00d9a3' },
    { label: 'Total Orders',    value: data.total_orders,    icon: ShoppingCart,  color: '#ffa940' },
    { label: 'Low Stock Items', value: data.low_stock_products.length, icon: AlertTriangle, color: '#ff6b6b' },
  ];

  const hasLowStock = data.low_stock_products.length > 0;

  // Derived health metrics for the well-stocked state
  const healthPct = data.total_products > 0
    ? Math.round(((data.total_products - data.low_stock_products.length) / data.total_products) * 100)
    : 100;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your inventory system</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div className="stat-card" key={label} style={{ '--accent-color': color }}>
            <Icon size={40} className="stat-icon" />
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="table-header">
          <h2>
            {hasLowStock
              ? <>⚠ Low Stock Products <span style={{ color: 'var(--accent2)', fontFamily: 'var(--mono)', fontSize: '0.72rem' }}>(≤10 units)</span></>
              : <>📦 Stock Health Overview</>
            }
          </h2>
        </div>

        {hasLowStock ? (
          <div className="low-stock-grid" style={{ padding: '16px' }}>
            {data.low_stock_products.map(p => (
              <div className="low-stock-item" key={p.id}>
                <div className="ls-name">{p.name}</div>
                <div className="ls-qty">{p.quantity} units left</div>
                <div className="ls-sku">{p.sku}</div>
              </div>
            ))}
          </div>
        ) : (
          /* ── Rich "all good" state ── */
          <div className="stock-health-panel">
            {/* Left: status banner */}
            <div className="health-banner">
              <div className="health-check-icon">
                <CheckCircle2 size={32} strokeWidth={1.5} />
              </div>
              <div>
                <div className="health-title">All Stock Levels Healthy</div>
                <div className="health-sub">Every product is above the low-stock threshold (10 units)</div>
              </div>
            </div>

            {/* Middle: health bar */}
            <div className="health-metrics">
              <div className="health-metric-row">
                <div className="health-metric-label">
                  <BarChart3 size={13} />
                  Stock Health Score
                </div>
                <div className="health-metric-value" style={{ color: 'var(--accent3)' }}>{healthPct}%</div>
              </div>
              <div className="health-bar-track">
                <div
                  className="health-bar-fill"
                  style={{ width: `${healthPct}%` }}
                />
              </div>

              <div className="health-kpi-row">
                <div className="health-kpi">
                  <div className="health-kpi-icon" style={{ color: 'var(--accent)' }}><Boxes size={16} /></div>
                  <div>
                    <div className="health-kpi-val">{data.total_products}</div>
                    <div className="health-kpi-label">Total SKUs</div>
                  </div>
                </div>
                <div className="health-kpi">
                  <div className="health-kpi-icon" style={{ color: 'var(--accent3)' }}><CheckCircle2 size={16} /></div>
                  <div>
                    <div className="health-kpi-val">{data.total_products - data.low_stock_products.length}</div>
                    <div className="health-kpi-label">Well Stocked</div>
                  </div>
                </div>
                <div className="health-kpi">
                  <div className="health-kpi-icon" style={{ color: 'var(--accent4)' }}><TrendingUp size={16} /></div>
                  <div>
                    <div className="health-kpi-val">{data.total_orders}</div>
                    <div className="health-kpi-label">Orders Placed</div>
                  </div>
                </div>
                <div className="health-kpi">
                  <div className="health-kpi-icon" style={{ color: '#00d9a3' }}><Users size={16} /></div>
                  <div>
                    <div className="health-kpi-val">{data.total_customers}</div>
                    <div className="health-kpi-label">Customers</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}