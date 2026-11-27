import { tg } from './telegram';

async function request(path, options = {}) {
  const res = await fetch(`/api/client${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-telegram-init-data': tg?.initData || '',
      'ngrok-skip-browser-warning': '1',
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Xatolik yuz berdi');
  return data;
}

export const api = {
  products: () => request('/products'),
  me: () => request('/me'),
  orders: () => request('/orders'),
  updatePhone: (phone) => request('/me/phone', { method: 'PUT', body: JSON.stringify({ phone }) }),
  createOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
};
