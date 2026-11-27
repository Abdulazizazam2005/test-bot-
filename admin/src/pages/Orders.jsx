import { useCallback, useEffect, useRef, useState } from 'react';
import { api, AuthError, formatDate, price } from '../api';

const REFRESH_MS = 5000;

const filters = [
  { id: '', label: 'Barchasi' },
  { id: 'KUTILMOQDA', label: 'Kutilmoqda' },
  { id: 'YETKAZILDI', label: 'Yetkazildi' },
];

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.18].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.15, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.15);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.15);
    });
  } catch {
    /* ovoz ishlamasa ham davom etamiz */
  }
}

function Linkify({ text }) {
  const parts = String(text || '').split(/(https?:\/\/\S+)/g);
  return parts.map((p, i) =>
    /^https?:\/\//.test(p) ? (
      <a key={i} href={p} target="_blank" rel="noreferrer">
        🗺 Xaritada
      </a>
    ) : (
      <span key={i}>{p}</span>
    ),
  );
}

export default function Orders({ onAuthError, onPendingChange }) {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [fresh, setFresh] = useState(new Set());
  const [updated, setUpdated] = useState(null);
  const maxId = useRef(null);

  const load = useCallback(async () => {
    try {
      const { orders: list } = await api.orders();
      const top = list.reduce((m, o) => Math.max(m, o.id), 0);
      if (maxId.current !== null && top > maxId.current) {
        const newIds = list.filter((o) => o.id > maxId.current).map((o) => o.id);
        setFresh((s) => new Set([...s, ...newIds]));
        beep();
      }
      maxId.current = top;
      setOrders(list);
      setError('');
      setUpdated(new Date());
    } catch (e) {
      if (e instanceof AuthError) return onAuthError();
      setError(e.message);
    }
  }, [onAuthError]);

  useEffect(() => {
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  const pending = orders ? orders.filter((o) => o.status === 'KUTILMOQDA').length : 0;

  useEffect(() => {
    onPendingChange(pending);
    document.title = pending > 0 ? `(${pending}) Pizza Admin` : 'Pizza Admin';
  }, [pending, onPendingChange]);

  const toggleStatus = async (o) => {
    const status = o.status === 'KUTILMOQDA' ? 'YETKAZILDI' : 'KUTILMOQDA';
    setOrders((list) => list.map((x) => (x.id === o.id ? { ...x, status } : x)));
    setFresh((s) => {
      const n = new Set(s);
      n.delete(o.id);
      return n;
    });
    try {
      await api.setOrderStatus(o.id, status);
    } catch (e) {
      setError(e.message);
      load();
    }
  };

  const remove = async (o) => {
    if (!window.confirm(`Buyurtma #${o.id} o'chirilsinmi?`)) return;
    try {
      await api.deleteOrder(o.id);
      setOrders((list) => list.filter((x) => x.id !== o.id));
    } catch (e) {
      setError(e.message);
    }
  };

  const today = new Date().toDateString();
  const todayOrders = orders ? orders.filter((o) => new Date(o.createdAt).toDateString() === today) : [];
  const todayRevenue = todayOrders.reduce((s, o) => s + o.totalPrice, 0);
  const visible = orders ? orders.filter((o) => !filter || o.status === filter) : [];

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Buyurtmalar</h1>
          <div className="muted small">
            <span className="live-dot" /> Har {REFRESH_MS / 1000} soniyada yangilanadi
            {updated && ` · oxirgi: ${updated.toLocaleTimeString()}`}
          </div>
        </div>
        <button className="btn" onClick={load}>
          ↻ Yangilash
        </button>
      </div>

      <div className="stats">
        <div className="stat">
          <div className="stat-label">Bugungi buyurtmalar</div>
          <div className="stat-value">{todayOrders.length}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Kutilmoqda</div>
          <div className="stat-value orange">{pending}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Bugungi tushum</div>
          <div className="stat-value">{price(todayRevenue)}</div>
        </div>
      </div>

      <div className="tabs">
        {filters.map((f) => (
          <button key={f.id} className={filter === f.id ? 'tab active' : 'tab'} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Mijoz</th>
              <th>Telefon</th>
              <th>Nima oldi</th>
              <th>Manzil</th>
              <th>Jami</th>
              <th>Sana</th>
              <th>Holati</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {orders === null && (
              <tr>
                <td colSpan={9} className="empty">
                  Yuklanmoqda...
                </td>
              </tr>
            )}
            {orders && visible.length === 0 && (
              <tr>
                <td colSpan={9} className="empty">
                  Buyurtmalar yo'q
                </td>
              </tr>
            )}
            {visible.map((o) => (
              <tr key={o.id} className={fresh.has(o.id) ? 'fresh' : ''}>
                <td className="bold">#{o.id}</td>
                <td>
                  <div className="bold">
                    {o.user?.firstName} {o.user?.lastName || ''}
                  </div>
                  {o.user?.username && <div className="muted small">@{o.user.username}</div>}
                </td>
                <td className="nowrap">
                  {o.phone || o.user?.phone ? <a href={`tel:${o.phone || o.user.phone}`}>{o.phone || o.user.phone}</a> : '—'}
                </td>
                <td>
                  {o.items.map((i, idx) => (
                    <div key={idx} className="nowrap">
                      {i.name} <span className="muted">× {i.qty}</span>
                    </div>
                  ))}
                </td>
                <td className="address">
                  <Linkify text={o.location} />
                </td>
                <td className="bold nowrap">{price(o.totalPrice)}</td>
                <td className="nowrap muted">{formatDate(o.createdAt)}</td>
                <td>
                  <button
                    className={o.status === 'YETKAZILDI' ? 'status green' : 'status orange'}
                    onClick={() => toggleStatus(o)}
                    title="Holatni o'zgartirish"
                  >
                    {o.status === 'YETKAZILDI' ? '✓ Yetkazildi' : '⏳ Kutilmoqda'}
                  </button>
                </td>
                <td>
                  <button className="icon-btn" onClick={() => remove(o)} title="O'chirish">
                    🗑
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
