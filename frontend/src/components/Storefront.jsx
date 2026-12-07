import React, { useMemo, useState } from 'react';

const PRICE_OPTIONS = [
  { label: 'All Prices', value: 0 },
  { label: 'Max Price: ₹600', value: 600 },
  { label: 'Max Price: ₹1,000', value: 1000 },
  { label: 'Max Price: ₹2,000', value: 2000 },
  { label: 'Max Price: ₹5,000', value: 5000 },
];

export default function Storefront({
  products,
  loading,
  apiSource,
  cart,
  onAddToCart,
  onUpdateQty,
  onRemoveFromCart,
  onPlaceOrder,
  onOpenAdmin,
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(2000);
  const [cartOpenMobile, setCartOpenMobile] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category || 'Ethnic Wear'));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesPrice = maxPrice === 0 || Number(p.price) <= maxPrice;
      return matchesSearch && matchesCategory && matchesPrice;
    });
  }, [products, search, selectedCategory, maxPrice]);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  async function handleCheckout() {
    if (!cart.length || placingOrder) return;
    setPlacingOrder(true);
    await onPlaceOrder();
    setPlacingOrder(false);
  }

  return (
    <div className="store-page">
      {/* Top Navbar */}
      <header className="store-header">
        <div className="store-brand" onClick={() => setSelectedCategory('All')}>
          <span className="brand-wordmark">Chanakya</span>
          <span className="brand-emblem" aria-hidden="true">🪷</span>
        </div>

        <div className="store-search-wrap">
          <input
            type="text"
            className="store-search-input"
            placeholder="Search for traditional wear, home decor, crafts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="search-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
        </div>

        <div className="store-filters">
          <select
            className="store-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'Categories' : cat}
              </option>
            ))}
          </select>

          <select
            className="store-select"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Filter by max price"
          >
            {PRICE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="store-actions">
          <button type="button" className="admin-switch-btn" onClick={onOpenAdmin}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <span>Admin</span>
          </button>

          <div className="user-greeting">
            <span className="greeting-small">Namaste,</span>
            <span className="greeting-name">Vibhor</span>
          </div>

          <button
            type="button"
            className="cart-icon-btn"
            onClick={() => setCartOpenMobile((v) => !v)}
            aria-label="Toggle cart"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span className="cart-badge">{totalItems}</span>
          </button>
        </div>
      </header>

      {/* Main Content + Cart Sidebar */}
      <div className="store-layout">
        <main className="catalog-section">
          {apiSource === 'demo' && (
            <div className="status-strip">
              <span>Showing Chanakya curated Indian catalogue</span>
              <span className="status-dot">Ready</span>
            </div>
          )}

          {loading ? (
            <div className="loading-grid">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="product-card skeleton-card" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="empty-state">
              <h3>No products match your filters</h3>
              <p>Try increasing the max price or clearing your search query.</p>
              <button
                type="button"
                className="btn-terracotta"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                  setMaxPrice(0);
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <article key={product._id} className="product-card">
                  <div className="product-img-box">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="product-img"
                      loading="lazy"
                    />
                    {product.stock === 0 && <span className="sold-out-pill">Out of Stock</span>}
                  </div>
                  <div className="product-body">
                    <h3 className="product-title">{product.name}</h3>
                    <div className="product-rating">
                      <span className="rating-val">{product.rating.toFixed(1)}</span>
                      <span className="rating-star">★</span>
                      <span className="rating-count">({product.reviews})</span>
                    </div>
                    <div className="product-footer">
                      <span className="product-price">₹{Number(product.price).toLocaleString('en-IN')}</span>
                      <button
                        type="button"
                        className="btn-terracotta"
                        disabled={product.stock === 0}
                        onClick={() => onAddToCart(product)}
                      >
                        {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        {/* Right Shopping Cart Sidebar */}
        <aside className={`cart-sidebar ${cartOpenMobile ? 'cart-sidebar-open' : ''}`}>
          <div className="cart-header">
            <h2>
              Your Cart <span>({totalItems} {totalItems === 1 ? 'Item' : 'Items'})</span>
            </h2>
            <button
              type="button"
              className="cart-close-btn"
              onClick={() => setCartOpenMobile(false)}
              aria-label="Close cart"
            >
              ×
            </button>
          </div>

          <div className="cart-items-list">
            {cart.length === 0 ? (
              <div className="cart-empty">
                <p>Your cart is empty.</p>
                <span>Add items from the storefront to place an order.</span>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item._id} className="cart-item">
                  <img src={item.image} alt={item.name} className="cart-thumb" />
                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <h4>{item.name}</h4>
                      <button
                        type="button"
                        className="cart-trash-btn"
                        onClick={() => onRemoveFromCart(item._id)}
                        title="Remove item"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6M14 11v6" />
                        </svg>
                      </button>
                    </div>
                    {item.size && <p className="cart-item-meta">Size: {item.size}</p>}
                    <div className="cart-item-bottom">
                      <span className="cart-item-price">
                        ₹{Number(item.price).toLocaleString('en-IN')}
                      </span>
                      <div className="qty-stepper">
                        <button type="button" onClick={() => onUpdateQty(item._id, -1)}>
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => onUpdateQty(item._id, 1)}>
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="cart-summary">
            <div className="summary-row">
              <span>Subtotal:</span>
              <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
            </div>
            <div className="summary-row">
              <span>Delivery:</span>
              <span className="free-text">Free</span>
            </div>
            <div className="summary-row summary-total">
              <span>Total:</span>
              <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
            </div>
            <button
              type="button"
              className="btn-place-order"
              disabled={cart.length === 0 || placingOrder}
              onClick={handleCheckout}
            >
              {placingOrder ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
