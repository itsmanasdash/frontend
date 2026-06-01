import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/client';

function ProductModal({ product, onClose, onSave }) {
  const editing = !!product;
  const [form, setForm] = useState(
    editing
      ? { name: product.name, price: product.price, quantity: product.quantity, description: product.description || '' }
      : { name: '', price: '', quantity: '', description: '' }
  );
  const [saving, setSaving] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.name || !form.price || form.quantity === '') return toast.error('Fill in all required fields');
    setSaving(true);
    try {
      const payload = { name: form.name, price: parseFloat(form.price), quantity: parseInt(form.quantity), description: form.description };
      if (editing) await updateProduct(product.id, payload);
      else await createProduct(payload);
      toast.success(editing ? 'Product updated' : 'Product created');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Something went wrong');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{editing ? 'Edit Product' : 'Add New Product'}</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label>Product Name *</label>
            <input name="name" value={form.name} onChange={handle} placeholder="e.g. Wireless Mouse" required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Price (₹) *</label>
              <input name="price" type="number" step="0.01" min="0.01" value={form.price} onChange={handle} placeholder="0.00" required />
            </div>
            <div className="form-group">
              <label>Quantity *</label>
              <input name="quantity" type="number" min="0" value={form.quantity} onChange={handle} placeholder="0" required />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handle} placeholder="Optional description…" />
          </div>
          {!editing && (
            <div className="error-msg" style={{ background: 'rgba(108,99,255,0.08)', borderColor: 'rgba(108,99,255,0.2)', color: 'var(--accent)' }}>
              SKU will be auto-generated from the product name.
            </div>
          )}
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null); // null | 'create' | product obj

  const load = () => {
    setLoading(true);
    getProducts()
      .then(r => setProducts(r.data))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await deleteProduct(p.id);
      toast.success('Product deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Delete failed');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>{products.length} products in inventory</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>
          <Plus size={15} /> Add Product
        </button>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div className="loading"><div className="spinner" /> Loading…</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <Package size={48} /><p>No products yet. Add your first product.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong>{p.description && <div style={{fontSize:'0.75rem',color:'var(--text2)',marginTop:2}}>{p.description}</div>}</td>
                  <td><span className="sku-badge">{p.sku}</span></td>
                  <td>₹{p.price.toFixed(2)}</td>
                  <td>
                    <span style={{ color: p.quantity <= 10 ? 'var(--accent2)' : 'var(--accent3)', fontFamily: 'var(--mono)', fontWeight: 600 }}>
                      {p.quantity}
                    </span>
                  </td>
                  <td>
                    {p.quantity === 0
                      ? <span className="badge badge-red">Out of stock</span>
                      : p.quantity <= 10
                      ? <span className="badge badge-pending">Low stock</span>
                      : <span className="badge badge-green">In stock</span>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal(p)}><Pencil size={13} /> Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(p)}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <ProductModal
          product={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}