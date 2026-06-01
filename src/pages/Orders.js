import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Eye, ShoppingCart, X } from 'lucide-react';
import { getOrders, getOrder, createOrder, deleteOrder, getCustomers, getProducts } from '../api/client';

function OrderDetailModal({ orderId, onClose }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrder(orderId)
      .then(r => setOrder(r.data))
      .catch(() => toast.error('Failed to load order'))
      .finally(() => setLoading(false));
  }, [orderId]);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0 }}>Order #{orderId}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={14} /></button>
        </div>
        {loading ? <div className="loading"><div className="spinner" /></div> : order && (
          <>
            <div className="detail-grid">
              <div className="detail-item"><label>Customer</label><span>{order.customer?.full_name}</span></div>
              <div className="detail-item"><label>Email</label><span style={{ fontFamily: 'var(--mono)', fontSize: '0.8rem' }}>{order.customer?.email}</span></div>
              <div className="detail-item"><label>Status</label><span className={`badge badge-${order.status === 'pending' ? 'pending' : 'green'}`}>{order.status}</span></div>
              <div className="detail-item"><label>Total Amount</label><span style={{ color: 'var(--accent3)', fontSize: '1.1rem' }}>₹{order.total_amount.toFixed(2)}</span></div>
              <div className="detail-item"><label>Created</label><span>{new Date(order.created_at).toLocaleString()}</span></div>
              {order.notes && <div className="detail-item"><label>Notes</label><span>{order.notes}</span></div>}
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text3)', marginBottom: 10 }}>
                Order Items
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Product</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr></thead>
                  <tbody>
                    {order.items.map(item => (
                      <tr key={item.id}>
                        <td>{item.product?.name || `Product #${item.product_id}`}</td>
                        <td><span className="sku-badge">{item.product?.sku}</span></td>
                        <td style={{ fontFamily: 'var(--mono)' }}>{item.quantity}</td>
                        <td>₹{item.unit_price.toFixed(2)}</td>
                        <td style={{ color: 'var(--accent3)', fontWeight: 600 }}>₹{(item.unit_price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function CreateOrderModal({ onClose, onSave }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts]   = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [notes, setNotes]         = useState('');
  const [items, setItems]         = useState([{ product_id: '', quantity: 1 }]);
  const [saving, setSaving]       = useState(false);

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()])
      .then(([c, p]) => { setCustomers(c.data); setProducts(p.data); })
      .catch(() => toast.error('Failed to load data'));
  }, []);

  const updateItem = (i, field, val) => {
    setItems(prev => prev.map((it, idx) => idx === i ? { ...it, [field]: val } : it));
  };
  const addItem    = () => setItems(prev => [...prev, { product_id: '', quantity: 1 }]);
  const removeItem = (i) => setItems(prev => prev.filter((_, idx) => idx !== i));

  const submit = async e => {
    e.preventDefault();
    if (!customerId) return toast.error('Select a customer');
    if (items.some(it => !it.product_id)) return toast.error('Select a product for each item');
    setSaving(true);
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        notes,
        items: items.map(it => ({ product_id: parseInt(it.product_id), quantity: parseInt(it.quantity) })),
      });
      toast.success('Order created');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create order');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <h2>Create New Order</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Customer *</label>
            <select value={customerId} onChange={e => setCustomerId(e.target.value)} required>
              <option value="">— Select customer —</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Order Items *</label>
            <div className="order-items-builder">
              {items.map((item, i) => (
                <div className="order-item-row" key={i}>
                  <select value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)} required>
                    <option value="">— Product —</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (Stock: {p.quantity})</option>
                    ))}
                  </select>
                  <input
                    type="number" min="1" value={item.quantity}
                    onChange={e => updateItem(i, 'quantity', e.target.value)}
                  />
                  {items.length > 1 && (
                    <button type="button" className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }} onClick={() => removeItem(i)}>
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
              <button type="button" className="add-item-btn" onClick={addItem}>
                <Plus size={14} /> Add Item
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes…" />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Placing…' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [detailId, setDetailId] = useState(null);

  const load = () => {
    setLoading(true);
    getOrders()
      .then(r => setOrders(r.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const del = async (o) => {
    if (!window.confirm(`Cancel order #${o.id}? Stock will be restored.`)) return;
    try {
      await deleteOrder(o.id);
      toast.success('Order cancelled — stock restored');
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Cancel failed');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p>{orders.length} total orders</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> New Order
        </button>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div className="loading"><div className="spinner" /> Loading…</div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={48} /><p>No orders yet. Create your first order.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td><span className="sku-badge">#{String(o.id).padStart(4, '0')}</span></td>
                  <td>
                    <strong>{o.customer?.full_name}</strong>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text2)', fontFamily: 'var(--mono)' }}>{o.customer?.email}</div>
                  </td>
                  <td style={{ fontFamily: 'var(--mono)' }}>{o.items?.length || 0} item{o.items?.length !== 1 ? 's' : ''}</td>
                  <td style={{ color: 'var(--accent3)', fontWeight: 700, fontFamily: 'var(--mono)' }}>₹{o.total_amount.toFixed(2)}</td>
                  <td><span className={`badge badge-${o.status === 'pending' ? 'pending' : 'green'}`}>{o.status}</span></td>
                  <td style={{ color: 'var(--text3)', fontSize: '0.8rem' }}>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDetailId(o.id)}><Eye size={13} /> View</button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(o)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <CreateOrderModal onClose={() => setShowCreate(false)} onSave={() => { setShowCreate(false); load(); }} />
      )}
      {detailId && (
        <OrderDetailModal orderId={detailId} onClose={() => setDetailId(null)} />
      )}
    </div>
  );
}