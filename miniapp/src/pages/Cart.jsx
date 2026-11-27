import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
import { api } from '../api';
import { price } from '../utils';
import { closeApp, haptic, isTelegram } from '../telegram';

export default function Cart({ goTo }) {
  const { cart, cartLines, cartCount, subtotal, total, colaPrice, setQty, setAddCola, clearCart, user, setUser } =
    useStore();
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [locating, setLocating] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const detectLocation = () => {
    if (!navigator.geolocation) return setError('Qurilmangiz joylashuvni aniqlay olmaydi');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const link = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
        setAddress((a) => (a ? `${a}\n📍 ${link}` : `📍 ${link}`));
        setLocating(false);
      },
      () => {
        setError("Joylashuvni aniqlab bo'lmadi. Manzilni qo'lda yozing.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const submit = async () => {
    setError('');
    if (!/^\+?[0-9 ()-]{7,20}$/.test(phone.trim())) return setError('Telefon raqamingizni kiriting');
    if (!address.trim()) return setError('Yetkazish manzilini kiriting');
    setSending(true);
    try {
      const res = await api.createOrder({
        items: cartLines.map((l) => ({ productId: l.product.id, qty: l.qty })),
        addCola: cart.addCola,
        phone: phone.trim(),
        location: address.trim(),
      });
      if (!user?.phone) setUser((u) => (u ? { ...u, phone: phone.trim() } : u));
      haptic('success');
      clearCart();
      setDone(res.order);
      setTimeout(closeApp, 1800);
    } catch (e) {
      haptic('error');
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="center-state success">
        <div className="success-check">✓</div>
        <h2>Buyurtma #{done.id} qabul qilindi!</h2>
        <p className="muted">Kuryerimiz tez orada bog'lanadi 🍕</p>
        {!isTelegram && (
          <button className="btn btn-primary" onClick={() => goTo('profile')}>
            Buyurtmalarimni ko'rish
          </button>
        )}
      </div>
    );
  }

  if (cartCount === 0) {
    return (
      <div className="center-state">
        <div className="big-emoji">🛒</div>
        <h3>Savatcha bo'sh</h3>
        <p className="muted">Katalogdan sevimli pizzangizni tanlang</p>
        <button className="btn btn-primary" onClick={() => goTo('catalog')}>
          Katalogga o'tish
        </button>
      </div>
    );
  }

  return (
    <div className="cart">
      <div className="section-head">
        <h2 className="page-title">Savatcha</h2>
        <button className="link-btn danger" onClick={clearCart}>
          Tozalash
        </button>
      </div>

      <div className="cart-list">
        {cartLines.map(({ product, qty }) => (
          <div className="cart-item" key={product.id}>
            <img src={product.imageUrl} alt={product.name} />
            <div className="cart-info">
              <div className="cart-name">{product.name}</div>
              <div className="price-new">{price(product.newPrice * qty)}</div>
            </div>
            <div className="stepper">
              <button onClick={() => setQty(product.id, qty - 1)}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(product.id, qty + 1)}>+</button>
            </div>
          </div>
        ))}
      </div>

      <label className="upsell">
        <img src="https://images.unsplash.com/photo-1554866585-cd94860890b7?w=200&q=80&auto=format&fit=crop" alt="Kola" />
        <div className="upsell-text">
          Bunga qo'shimcha ravishda <b>Kola</b>ni atigi <b>{price(colaPrice)}</b>ga qo'shasizmi?
        </div>
        <input type="checkbox" className="switch" checked={cart.addCola} onChange={(e) => setAddCola(e.target.checked)} />
      </label>

      <div className="card form">
        <h3>Yetkazib berish</h3>
        <label className="field">
          <span>Telefon raqam</span>
          <input type="tel" placeholder="+998 90 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="field">
          <span>Manzil</span>
          <textarea
            rows={2}
            placeholder="Shahar, ko'cha, uy, xonadon"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        <button className="btn btn-ghost" onClick={detectLocation} disabled={locating}>
          {locating ? 'Aniqlanmoqda...' : '📍 Joylashuvimni aniqlash'}
        </button>
      </div>

      <div className="card summary">
        <div className="row">
          <span>Mahsulotlar ({cartCount})</span>
          <span>{price(subtotal)}</span>
        </div>
        {cart.addCola && (
          <div className="row">
            <span>Kola</span>
            <span>{price(colaPrice)}</span>
          </div>
        )}
        <div className="row">
          <span>Yetkazib berish</span>
          <span className="green">Bepul</span>
        </div>
        <div className="row total">
          <span>Jami</span>
          <span>{price(total)}</span>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="sticky-cta above-nav">
        <button className="btn btn-primary btn-xl" onClick={submit} disabled={sending}>
          {sending ? 'Yuborilmoqda...' : `Buyurtmani tasdiqlash — ${price(total)}`}
        </button>
      </div>
    </div>
  );
}
