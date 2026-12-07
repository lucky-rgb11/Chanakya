import { SEED_PRODUCTS, resolveProductImage } from './data/seedProducts';

const RAW_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
export const API_BASE = RAW_BASE;

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

function normalizeProduct(p, idx) {
  return {
    _id: p._id || p.id || `api-prod-${idx + 1}`,
    name: p.name || p.title || 'Untitled Product',
    category: p.category || 'Ethnic Wear',
    price: Number(p.price) || 0,
    stock: p.stock !== undefined && p.stock !== null ? Number(p.stock) : 25,
    rating: Number(p.rating) || 4.6,
    reviews: Number(p.reviews) || 64,
    size: p.size || 'Standard',
    description: p.description || '',
    image: resolveProductImage(p, idx),
  };
}

export async function fetchProducts() {
  if (!API_BASE) {
    return { products: SEED_PRODUCTS, source: 'demo' };
  }
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/products`, {}, 7000);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.products || data.data || [];
    if (!list.length) {
      return { products: SEED_PRODUCTS, source: 'demo' };
    }
    return {
      products: list.map((p, idx) => normalizeProduct(p, idx)),
      source: 'live',
    };
  } catch {
    return { products: SEED_PRODUCTS, source: 'demo' };
  }
}

export async function placeOrder(items) {
  const payload = {
    items: items.map((item) => ({
      productId: item._id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
  };

  if (API_BASE) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/orders`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
        8000
      );
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        return { ok: true, mode: 'live', data };
      }
    } catch {
      // Fall back to local confirmation below
    }
  }
  return {
    ok: true,
    mode: 'demo',
    data: { orderId: `CHK-${Math.floor(100000 + Math.random() * 900000)}` },
  };
}

export async function loginAdmin(email, password) {
  if (API_BASE) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/api/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        },
        8000
      );
      if (res.ok) {
        const data = await res.json();
        const token = data.token || data.accessToken || data?.data?.token;
        if (token) {
          return { ok: true, token, mode: 'live' };
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        // If backend explicitly rejected credentials, still check demo creds only if backend unreachable
        if (res.status === 401 || res.status === 400) {
          return { ok: false, error: errData.message || 'Invalid email or password' };
        }
      }
    } catch {
      // Backend sleeping or unreachable; allow seeded demo login
    }
  }

  const validDemo =
    (email.trim().toLowerCase() === 'admin@jhola.com' ||
      email.trim().toLowerCase() === 'vibhorsihag@gmail.com') &&
    password === 'admin123';

  if (validDemo) {
    return { ok: true, token: 'demo-admin-jwt-token', mode: 'demo' };
  }
  return { ok: false, error: 'Invalid credentials. Try admin@jhola.com / admin123' };
}

export async function createAdminProduct(product, token) {
  if (API_BASE && token && token !== 'demo-admin-jwt-token') {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/admin/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(product),
      });
      if (res.ok) {
        const data = await res.json();
        return normalizeProduct(data.product || data, 0);
      }
    } catch {
      // Fall back to local state update
    }
  }
  return normalizeProduct({ ...product, _id: `local-${Date.now()}` }, 0);
}

export async function updateAdminProduct(id, product, token) {
  if (API_BASE && token && token !== 'demo-admin-jwt-token') {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/api/admin/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(product),
      });
      if (res.ok) {
        const data = await res.json();
        return normalizeProduct(data.product || data, 0);
      }
    } catch {
      // Fall back to local state update
    }
  }
  return normalizeProduct({ ...product, _id: id }, 0);
}

export async function deleteAdminProduct(id, token) {
  if (API_BASE && token && token !== 'demo-admin-jwt-token') {
    try {
      await fetchWithTimeout(`${API_BASE}/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch {
      // Fall back to local state removal
    }
  }
  return true;
}
