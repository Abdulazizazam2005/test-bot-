import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from './api';
import { haptic, tg } from './telegram';

const StoreContext = createContext(null);
const CART_KEY = 'pizza_cart_v1';

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (saved && typeof saved === 'object') return { items: saved.items || {}, addCola: !!saved.addCola };
  } catch {
    /* ignore */
  }
  return { items: {}, addCola: false };
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [colaPrice, setColaPrice] = useState(5000);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState(loadCart);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [p, me] = await Promise.all([api.products(), api.me().catch(() => null)]);
      setProducts(p.products);
      setColaPrice(p.colaPrice);
      if (me) setUser(me.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const showToast = useCallback((text) => {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 1800);
  }, []);

  const addToCart = useCallback(
    (productId, qty = 1) => {
      setCart((c) => ({ ...c, items: { ...c.items, [productId]: (c.items[productId] || 0) + qty } }));
      haptic('light');
      showToast("Savatchaga qo'shildi ✓");
    },
    [showToast],
  );

  const setQty = useCallback((productId, qty) => {
    setCart((c) => {
      const items = { ...c.items };
      if (qty <= 0) delete items[productId];
      else items[productId] = qty;
      return { ...c, items };
    });
    haptic('light');
  }, []);

  const setAddCola = useCallback((addCola) => setCart((c) => ({ ...c, addCola })), []);
  const clearCart = useCallback(() => setCart({ items: {}, addCola: false }), []);
  const replaceCart = useCallback((items, addCola) => setCart({ items, addCola }), []);

  const cartLines = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    return Object.entries(cart.items)
      .map(([id, qty]) => ({ product: byId.get(Number(id)), qty }))
      .filter((l) => l.product);
  }, [cart.items, products]);

  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0);
  const subtotal = cartLines.reduce((s, l) => s + l.product.newPrice * l.qty, 0);
  const total = subtotal + (cart.addCola && cartCount > 0 ? colaPrice : 0);

  const displayName = user?.firstName || tg?.initDataUnsafe?.user?.first_name || 'Mehmon';

  const value = {
    products,
    colaPrice,
    user,
    setUser,
    loading,
    error,
    reload: load,
    cart,
    cartLines,
    cartCount,
    subtotal,
    total,
    addToCart,
    setQty,
    setAddCola,
    clearCart,
    replaceCart,
    toast,
    showToast,
    displayName,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
