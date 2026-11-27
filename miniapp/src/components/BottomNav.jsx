import { useStore } from '../store.jsx';
import { haptic } from '../telegram';

const tabs = [
  { id: 'home', icon: '🏠', label: 'Bosh sahifa' },
  { id: 'catalog', icon: '🔍', label: 'Katalog' },
  { id: 'cart', icon: '🛒', label: 'Savatcha' },
  { id: 'profile', icon: '👤', label: 'Profil' },
];

export default function BottomNav({ tab, onChange }) {
  const { cartCount } = useStore();
  return (
    <nav className="bottom-nav">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={tab === t.id ? 'nav-btn active' : 'nav-btn'}
          onClick={() => {
            haptic('light');
            onChange(t.id);
          }}
        >
          <span className="nav-icon">
            <span className="nav-emoji">{t.icon}</span>
            {t.id === 'cart' && cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
          </span>
          <span className="nav-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
