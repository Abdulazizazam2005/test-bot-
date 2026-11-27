import { useStore } from '../store.jsx';
import Stories from '../components/Stories.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Home({ onOpen, goTo }) {
  const { displayName, products } = useStore();
  const deals = [...products].sort((a, b) => (b.oldPrice || 0) - b.newPrice - ((a.oldPrice || 0) - a.newPrice)).slice(0, 6);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech';

  return (
    <div className="home">
      <header className="home-header">
        <div>
          <div className="muted">{greet} 👋</div>
          <h2 className="home-name">{displayName}</h2>
          <div className="muted small">Bugun qaysi pizzani tatib ko'ramiz?</div>
        </div>
        <button className="avatar" onClick={() => goTo('profile')}>
          {displayName.charAt(0).toUpperCase()}
        </button>
      </header>

      <Stories />

      <section className="hero">
        <div className="hero-text">
          <div className="hero-badge">🔥 30 daqiqada yetkazamiz</div>
          <h3>Yangi buyurtma berish</h3>
          <p>Sevimli pizzangizni tanlang — issiqqina holda eshigingizgacha.</p>
          <button className="btn btn-white" onClick={() => goTo('catalog')}>
            Menyuni ko'rish →
          </button>
        </div>
        <div className="hero-emoji">🍕</div>
      </section>

      {deals.length > 0 && (
        <section>
          <div className="section-head">
            <h3>Chegirmadagi pizzalar</h3>
            <button className="link-btn" onClick={() => goTo('catalog')}>
              Barchasi
            </button>
          </div>
          <div className="h-scroll">
            {deals.map((p) => (
              <div className="h-item" key={p.id}>
                <ProductCard product={p} onOpen={onOpen} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
