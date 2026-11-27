const KEY = 'pizza_admin_key';

export const tg = window.Telegram?.WebApp;
export const inTelegram = Boolean(tg && tg.initData);

export const auth = {
  get: () => {
    try {
      return localStorage.getItem(KEY) || '';
    } catch {
      return '';
    }
  },
  set: (v) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* ignore */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};

export class AuthError extends Error {}

async function request(path, options = {}, key = auth.get()) {
  const res = await fetch(`/api/admin${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': key,
      'x-telegram-init-data': tg?.initData || '',
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) throw new AuthError(data.error || "Parol noto'g'ri");
  if (!res.ok) throw new Error(data.error || 'Server bilan aloqa yo\'q');
  return data;
}

export const api = {
  login: (password) => request('/login', { method: 'POST' }, password),
  orders: (status) => request(`/orders${status ? `?status=${status}` : ''}`),
  setOrderStatus: (id, status) => request(`/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteOrder: (id) => request(`/orders/${id}`, { method: 'DELETE' }),
  products: () => request('/products'),
  createProduct: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};

export function price(n) {
  return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
}

export function formatDate(value) {
  const d = new Date(value);
  const p = (x) => String(x).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
