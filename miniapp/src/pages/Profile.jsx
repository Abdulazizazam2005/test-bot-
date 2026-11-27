import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
import { api } from '../api';
import { formatDate, price } from '../utils';
import { haptic } from '../telegram';

export default function Profile({ goTo }) {
  const { user, setUser, displayName, products, replaceCart, showToast } = useStore();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(user?.phone || '');

  useEffect(() => {
    api
      .orders()
      .then((r) => setOrders(r.orders))
      .catch((e) => setError(e.message));
  }, []);

  const savePhone = async () => {
    try {
      const r = await api.updatePhone(phone.trim());
      setUser(r.user);
      setEditing(false);
      showToast('Saqlandi ✓');
    } catch (e) {
      showToast(e.message);
    }
  };

  const reorder = (order) => {
    const existing = new Set(products.map((p) => p.id));
    const items = {};
    let hadCola = false;
    for (const i of order.items) {
      if (i.productId && existing.has(i.productId)) items[i.productId] = (items[i.productId] || 0) + i.qty;
      if (!i.productId) hadCola = true;
    }
    if (Object.keys(items).length === 0) return showToast('Bu mahsulotlar endi mavjud emas');
    replaceCart(items, hadCola);
    haptic('success');
    goTo('cart');
  };

  return (
    <div className="profile">
      <div className="profile-card">
        <div className="avatar big">{displayName.charAt(0).toUpperCase()}</div>
        <div className="profile-info">
          <h2>
            {displayName} {user?.lastName || ''}
          </h2>
          {user?.username && <div className="muted">@{user.username}</div>}
          {editing ? (
            <div className="phone-edit">
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998..." />
              <button className="btn btn-primary btn-sm" onClick={savePhone}>
                Saqlash
              </button>
            </div>
          ) : (
            <button className="link-btn" onClick={() => setEditing(true)}>
              📱 {user?.phone || "Telefon qo'shish"}
            </button>
          )}
        </div>
      </div>

      <h3 className="section-title">📜 Mening buyurtmalarim</h3>

      {error && <div className="error-box">{error}</div>}
      {!orders && !error && (
        <div className="center-state">
          <div className="spinner" />
        </div>
      )}
      {orders && orders.length === 0 && (
        <div className="center-state">
          <div className="big-emoji">🧾</div>
          <p className="muted">Hali buyurtmalar yo'q</p>
          <button className="btn btn-primary" onClick={() => goTo('catalog')}>
            Birinchi buyurtmani berish
          </button>
        </div>
      )}

      <div className="orders">
        {orders?.map((o) => (
          <div className="card order" key={o.id}>
            <div className="order-head">
              <div>
                <b>Buyurtma #{o.id}</b>
                <div className="muted small">{formatDate(o.createdAt)}</div>
              </div>
              <span className={o.status === 'YETKAZILDI' ? 'badge green' : 'badge orange'}>
                {o.status === 'YETKAZILDI' ? 'Yetkazildi' : 'Kutilmoqda'}
              </span>
            </div>
            <div className="order-items">
              {o.items.map((i, idx) => (
                <div key={idx} className="row small">
                  <span>
                    {i.name} × {i.qty}
                  </span>
                  <span>{price(i.price * i.qty)}</span>
                </div>
              ))}
            </div>
            <div className="row total">
              <span>Jami</span>
              <span>{price(o.totalPrice)}</span>
            </div>
            <button className="btn btn-ghost" onClick={() => reorder(o)}>
              🔁 Yana shundan buyurtma qilish
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
