import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Users } from 'lucide-react';
import { getCustomers, createCustomer, deleteCustomer } from '../api/client';

function CustomerModal({ onClose, onSave }) {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.full_name || !form.email) return toast.error('Name and email are required');
    setSaving(true);
    try {
      await createCustomer(form);
      toast.success('Customer created');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>Add New Customer</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Full Name *</label>
            <input name="full_name" value={form.full_name} onChange={handle} placeholder="John Doe" required />
          </div>
          <div className="form-group">
            <label>Email Address *</label>
            <input name="email" type="email" value={form.email} onChange={handle} placeholder="john@example.com" required />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input name="phone" value={form.phone} onChange={handle} placeholder="+91 98765 43210" />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);

  const load = () => {
    setLoading(true);
    getCustomers()
      .then(r => setCustomers(r.data))
      .catch(() => toast.error('Failed to load customers'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const del = async (c) => {
    if (!window.confirm(`Delete customer "${c.full_name}"?`)) return;
    try {
      await deleteCustomer(c.id);
      toast.success('Customer deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Delete failed');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p>{customers.length} registered customers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} /> Add Customer
        </button>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div className="loading"><div className="spinner" /> Loading…</div>
        ) : customers.length === 0 ? (
          <div className="empty-state">
            <Users size={48} /><p>No customers yet. Add your first customer.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {customers.map((c, i) => (
                <tr key={c.id}>
                  <td style={{ fontFamily: 'var(--mono)', color: 'var(--text3)', fontSize: '0.75rem' }}>{String(i + 1).padStart(2, '0')}</td>
                  <td><strong>{c.full_name}</strong></td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: '0.8rem' }}>{c.email}</td>
                  <td style={{ color: 'var(--text2)' }}>{c.phone || '—'}</td>
                  <td style={{ color: 'var(--text3)', fontSize: '0.8rem' }}>{new Date(c.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => del(c)}><Trash2 size={13} /> Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <CustomerModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); load(); }} />
      )}
    </div>
  );
}