import { useMemo, useState } from 'react';
import { useStore } from '../store.jsx';
import ProductCard from '../components/ProductCard.jsx';

const ALL = 'Barchasi';

export default function Catalog({ onOpen }) {
  const { products } = useStore();
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState('');

  const categories = useMemo(() => [ALL, ...new Set(products.map((p) => p.category).filter(Boolean))], [products]);

  const list = products.filter((p) => {
    const byCat = category === ALL || p.category === category;
    const byQuery = !query || p.name.toLowerCase().includes(query.toLowerCase());
    return byCat && byQuery;
  });

  return (
    <div>
      <h2 className="page-title">Katalog</h2>

      <div className="search">
        <span>🔍</span>
        <input placeholder="Pizza qidirish..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="chips">
        {categories.map((c) => (
          <button key={c} className={c === category ? 'chip active' : 'chip'} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="center-state">
          <div className="big-emoji">🤷</div>
          <p className="muted">Hech narsa topilmadi</p>
        </div>
      ) : (
        <div className="grid">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={onOpen} />
          ))}
        </div>
      )}
    </div>
  );
}
