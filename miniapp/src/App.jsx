import { useEffect, useState } from 'react';
import { initTelegram, storageGet, storageSet, backButton } from './telegram';
import { useStore } from './store.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import Cart from './pages/Cart.jsx';
import Profile from './pages/Profile.jsx';
import BottomNav from './components/BottomNav.jsx';
import ProductSheet from './components/ProductSheet.jsx';

const ONBOARD_KEY = 'onboarded_v1';

export default function App() {
  const { loading, error, reload, toast } = useStore();
  const [ready, setReady] = useState(false);
  const [onboarded, setOnboarded] = useState(true);
  const [tab, setTab] = useState('home');
  const [sheetProduct, setSheetProduct] = useState(null);

  useEffect(() => {
    initTelegram();
    storageGet(ONBOARD_KEY).then((v) => {
      setOnboarded(v === '1');
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (sheetProduct) return backButton(true, () => setSheetProduct(null));
    if (tab !== 'home') return backButton(true, () => setTab('home'));
    return backButton(false);
  }, [sheetProduct, tab]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

  const finishOnboarding = () => {
    storageSet(ONBOARD_KEY, '1');
    setOnboarded(true);
  };

  if (!ready) return <div className="splash">🍕</div>;
  if (!onboarded) return <Onboarding onFinish={finishOnboarding} />;

  let page;
  if (loading) {
    page = (
      <div className="center-state">
        <div className="spinner" />
      </div>
    );
  } else if (error) {
    page = (
      <div className="center-state">
        <div className="big-emoji">😕</div>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={reload}>
          Qayta urinish
        </button>
      </div>
    );
  } else if (tab === 'home') {
    page = <Home onOpen={setSheetProduct} goTo={setTab} />;
  } else if (tab === 'catalog') {
    page = <Catalog onOpen={setSheetProduct} />;
  } else if (tab === 'cart') {
    page = <Cart goTo={setTab} />;
  } else {
    page = <Profile goTo={setTab} />;
  }

  return (
    <div className="app">
      <main className="page">{page}</main>
      <BottomNav tab={tab} onChange={setTab} />
      {sheetProduct && <ProductSheet product={sheetProduct} onClose={() => setSheetProduct(null)} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
