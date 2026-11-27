import { useEffect, useState } from 'react';
import { api, auth, AuthError, tg, inTelegram } from './api';
import Login from './pages/Login.jsx';
import Orders from './pages/Orders.jsx';
import Products from './pages/Products.jsx';

export default function App() {
  const [status, setStatus] = useState('checking');
  const [page, setPage] = useState('orders');
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
      try {
        tg.setHeaderColor('#ffffff');
        tg.setBackgroundColor('#ffffff');
      } catch {
        /* eski Telegram versiyasi */
      }
    }
    const key = auth.get();
    if (!key && !inTelegram) return setStatus('out');
    api
      .login(key)
      .then(() => setStatus('in'))
      .catch((e) => setStatus(e instanceof AuthError ? 'out' : 'in'));
  }, []);

  const logout = () => {
    auth.clear();
    setStatus('out');
  };

  if (status === 'checking') return <div className="loading-screen">🍕</div>;
  if (status === 'out') return <Login onSuccess={() => setStatus('in')} />;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <span>🍕</span> Pizza Admin
        </div>
        <nav>
          <button className={page === 'orders' ? 'nav-item active' : 'nav-item'} onClick={() => setPage('orders')}>
            <span>🧾</span> Buyurtmalar
            {newCount > 0 && <span className="pill">{newCount}</span>}
          </button>
          <button className={page === 'products' ? 'nav-item active' : 'nav-item'} onClick={() => setPage('products')}>
            <span>🍕</span> Mahsulotlar
          </button>
        </nav>
        {!inTelegram && (
          <button className="nav-item logout" onClick={logout}>
            <span>↩</span> Chiqish
          </button>
        )}
      </aside>

      <main className="content">
        {page === 'orders' ? (
          <Orders onAuthError={logout} onPendingChange={setNewCount} />
        ) : (
          <Products onAuthError={logout} />
        )}
      </main>
    </div>
  );
}
