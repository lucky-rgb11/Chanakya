import React, { useEffect, useState } from 'react';
import { fetchProducts, placeOrder } from './api';
import { SEED_PRODUCTS } from './data/seedProducts';
import Storefront from './components/Storefront';
import AdminPanel from './components/AdminPanel';

export default function App() {
  const [route, setRoute] = useState(() =>
    window.location.pathname.startsWith('/admin') ? 'admin' : 'store'
  );
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [apiSource, setApiSource] = useState('demo');
  const [cart, setCart] = useState([
    { ...SEED_PRODUCTS[0], quantity: 1 },
    { ...SEED_PRODUCTS[3], quantity: 1 },
  ]);
  const [orders, setOrders] = useState([]);
  const [toast, setToast] = useState('');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  }

  useEffect(() => {
    let active = true;
    fetchProducts().then(({ products: loaded, source }) => {
      if (!active) return;
      setProducts(loaded);
      setApiSource(source);
      setLoading(false);
    });

    const onPopState = () => {
      setRoute(window.location.pathname.startsWith('/admin') ? 'admin' : 'store');
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      active = false;
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  function navigate(target) {
    const path = target === 'admin' ? '/admin' : '/';
    window.history.pushState({}, '', path);
    setRoute(target);
  }

  function handleAddToCart(product) {
    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        return prev.map((item) =>
          item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    showToast(`Added "${product.name}" to cart`);
  }

  function handleUpdateQty(id, delta) {
    setCart((prev) =>
      prev
        .map((item) =>
          item._id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function handleRemoveFromCart(id) {
    setCart((prev) => prev.filter((item) => item._id !== id));
  }

  async function handlePlaceOrder() {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const res = await placeOrder(cart);
    if (res.ok) {
      const orderId = res.data?.orderId || res.data?._id || `CHK-${Date.now().toString().slice(-5)}`;
      setOrders((prev) => [
        {
          id: orderId,
          items: cart,
          total,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ]);
      setCart([]);
      showToast(`Order ${orderId} placed successfully! (₹${total.toLocaleString('en-IN')})`);
    }
  }

  return (
    <>
      {route === 'admin' ? (
        <AdminPanel
          products={products}
          setProducts={setProducts}
          orders={orders}
          onBackToStore={() => navigate('store')}
          onNotify={showToast}
        />
      ) : (
        <Storefront
          products={products}
          loading={loading}
          apiSource={apiSource}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          onRemoveFromCart={handleRemoveFromCart}
          onPlaceOrder={handlePlaceOrder}
          onOpenAdmin={() => navigate('admin')}
        />
      )}

      {toast && <div className="toast-banner">{toast}</div>}
    </>
  );
}
