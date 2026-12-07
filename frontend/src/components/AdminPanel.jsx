import React, { useMemo, useState } from 'react';
import {
  loginAdmin,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
} from '../api';
import { resolveProductImage } from '../data/seedProducts';

const EMPTY_FORM = {
  name: '',
  category: 'Ethnic Wear',
  price: '',
  stock: '',
  image: '',
  description: '',
};

function getStockStatus(stock) {
  const n = Number(stock) || 0;
  if (n <= 0) return { label: 'Out of Stock', cls: 'pill-out' };
  if (n <= 10) return { label: 'Low Stock', cls: 'pill-low' };
  return { label: 'In Stock', cls: 'pill-in' };
}

export default function AdminPanel({
  products,
  setProducts,
  orders,
  onBackToStore,
  onNotify,
}) {
  const [token, setToken] = useState(() => localStorage.getItem('chanakya_admin_token') || '');
  const [email, setEmail] = useState('admin@jhola.com');
  const [password, setPassword] = useState('admin123');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('products');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const activeInventory = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const lowStock = products.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 10).length;
    const outOfStock = products.filter((p) => Number(p.stock) <= 0).length;
    return { totalProducts, activeInventory, lowStock, outOfStock };
  }, [products]);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category || 'Ethnic Wear'));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const status = getStockStatus(p.stock).label;
      const matchesQ =
        !q || p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || status === statusFilter;
      return matchesQ && matchesCat && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    const res = await loginAdmin(email, password);
    setLoggingIn(false);
    if (res.ok) {
      localStorage.setItem('chanakya_admin_token', res.token);
      setToken(res.token);
      onNotify('Signed in to Chanakya Admin Console');
    } else {
      setLoginError(res.error || 'Login failed');
    }
  }

  function handleLogout() {
    localStorage.removeItem('chanakya_admin_token');
    setToken('');
    onNotify('Logged out of Admin Console');
  }

  function openAddModal() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingId(product._id);
    setForm({
      name: product.name,
      category: product.category || 'Ethnic Wear',
      price: String(product.price),
      stock: String(product.stock ?? 20),
      image: product.image || '',
      description: product.description || '',
    });
    setModalOpen(true);
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.price) return;
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category.trim() || 'Ethnic Wear',
      price: Number(form.price),
      stock: Number(form.stock || 0),
      description: form.description.trim(),
      image: form.image.trim() || resolveProductImage({ name: form.name, category: form.category }),
    };

    if (editingId) {
      const updated = await updateAdminProduct(editingId, payload, token);
      setProducts((prev) => prev.map((p) => (p._id === editingId ? { ...p, ...updated } : p)));
      onNotify(`Updated "${payload.name}"`);
    } else {
      const created = await createAdminProduct(payload, token);
      setProducts((prev) => [created, ...prev]);
      onNotify(`Added "${payload.name}" to catalogue`);
    }

    setSaving(false);
    setModalOpen(false);
  }

  async function handleDelete(product) {
    await deleteAdminProduct(product._id, token);
    setProducts((prev) => prev.filter((p) => p._id !== product._id));
    onNotify(`Deleted "${product.name}"`);
  }

  if (!token) {
    return (
      <div className="admin-login-screen">
        <div className="admin-login-card">
          <div className="admin-login-brand">
            <span className="admin-logo-mark">🦁</span>
            <div>
              <h1>CHANAKYA</h1>
              <p>Admin Console · Protected JWT Access</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="admin-login-form">
            <label>
              Admin Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {loginError && <p className="form-error">{loginError}</p>}
            <button type="submit" className="btn-admin-primary full-width" disabled={loggingIn}>
              {loggingIn ? 'Authenticating...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="login-hint">
            Default test credentials: <code>admin@jhola.com</code> / <code>admin123</code>
          </div>

          <button type="button" className="btn-link-back" onClick={onBackToStore}>
            ← Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      {/* Left Dark Indigo Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <span className="admin-logo-mark">🦁</span>
          <span>CHANAKYA</span>
        </div>

        <nav className="admin-nav">
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <span>▦</span> Dashboard
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <span>⬡</span> Products
          </button>
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <span>▤</span> Orders
            {orders.length > 0 && <span className="nav-count">{orders.length}</span>}
          </button>
          <button type="button" className="admin-nav-item" onClick={onBackToStore}>
            <span>↗</span> View Storefront
          </button>
        </nav>

        <button type="button" className="admin-logout-btn" onClick={handleLogout}>
          <span>⎋</span> Logout
        </button>
      </aside>

      {/* Main Right Panel */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-top-search">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="admin-profile-chip">
            <span className="notif-bell">🔔</span>
            <span className="avatar-circle">VS</span>
          </div>
        </header>

        <div className="admin-content">
          <div className="admin-page-header">
            <h1>
              {activeTab === 'orders'
                ? 'Customer Orders'
                : activeTab === 'dashboard'
                ? 'Store Overview'
                : 'Product Management'}
            </h1>
            <button type="button" className="btn-admin-primary" onClick={openAddModal}>
              + Add Product
            </button>
          </div>

          {/* 4 KPI Summary Cards */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-icon kpi-purple">📦</div>
              <div>
                <p className="kpi-label">Total Products</p>
                <p className="kpi-value">{stats.totalProducts}</p>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon kpi-green">◔</div>
              <div>
                <p className="kpi-label">Active Inventory</p>
                <p className="kpi-value">{stats.activeInventory.toLocaleString('en-IN')}</p>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon kpi-amber">↘</div>
              <div>
                <p className="kpi-label">Low Stock</p>
                <p className="kpi-value">{stats.lowStock}</p>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon kpi-red">⊖</div>
              <div>
                <p className="kpi-label">Out of Stock</p>
                <p className="kpi-value">{stats.outOfStock}</p>
              </div>
            </div>
          </div>

          {activeTab === 'orders' ? (
            <div className="admin-table-card">
              <div className="table-header-only">
                <h3>Recent Orders ({orders.length})</h3>
              </div>
              {orders.length === 0 ? (
                <div className="empty-table">
                  No orders placed yet. Place an order from the Storefront to see it here!
                </div>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ORDER ID</th>
                      <th>ITEMS</th>
                      <th>TOTAL</th>
                      <th>DATE</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td><strong>{ord.id}</strong></td>
                        <td>{ord.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</td>
                        <td><strong>₹{ord.total.toLocaleString('en-IN')}</strong></td>
                        <td>{ord.createdAt}</td>
                        <td><span className="stock-pill pill-in">Confirmed</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div className="admin-table-card">
              <div className="table-toolbar">
                <input
                  type="text"
                  className="table-search"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="table-select"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c === 'All' ? 'Category' : c}
                    </option>
                  ))}
                </select>
                <select
                  className="table-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">Status</option>
                  <option value="In Stock">In Stock</option>
                  <option value="Low Stock">Low Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              <div className="table-scroll">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>PRODUCT</th>
                      <th>CATEGORY</th>
                      <th>PRICE</th>
                      <th>STOCK</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => {
                      const status = getStockStatus(product.stock);
                      return (
                        <tr key={product._id}>
                          <td>
                            <div className="table-product-cell">
                              <img src={product.image} alt={product.name} className="table-thumb" />
                              <span className="table-product-name">{product.name}</span>
                            </div>
                          </td>
                          <td>{product.category}</td>
                          <td>₹{Number(product.price).toLocaleString('en-IN')}</td>
                          <td>
                            <div className="stock-cell">
                              <span>{product.stock}</span>
                              <span className={`stock-pill ${status.cls}`}>{status.label}</span>
                            </div>
                          </td>
                          <td>
                            <div className="action-btns">
                              <button
                                type="button"
                                className="btn-icon-edit"
                                title="Edit product"
                                onClick={() => openEditModal(product)}
                              >
                                ✎
                              </button>
                              <button
                                type="button"
                                className="btn-icon-delete"
                                title="Delete product"
                                onClick={() => handleDelete(product)}
                              >
                                🗑
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                Showing {filteredProducts.length} of {products.length} products
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="modal-form">
              <label>
                Product Name
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Cotton Kurta"
                  required
                />
              </label>
              <div className="form-row-2">
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="Ethnic Wear">Ethnic Wear</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Home Decor">Home Decor</option>
                    <option value="Handicrafts">Handicrafts</option>
                  </select>
                </label>
                <label>
                  Price (₹)
                  <input
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="799"
                    required
                  />
                </label>
              </div>
              <div className="form-row-2">
                <label>
                  Stock Quantity
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    placeholder="50"
                    required
                  />
                </label>
                <label>
                  Image URL (optional)
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="/images/cotton-kurta.jpg"
                  />
                </label>
              </div>
              <label>
                Description
                <textarea
                  rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short product description..."
                />
              </label>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-admin-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
