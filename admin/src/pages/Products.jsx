import { useCallback, useEffect, useState } from 'react';
import { api, AuthError, price } from '../api';
import ProductForm from '../components/ProductForm.jsx';

export default function Products({ onAuthError }) {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const handle = useCallback(
    (e) => {
      if (e instanceof AuthError) return onAuthError();
      setError(e.message);
    },
    [onAuthError],
  );

  const load = useCallback(() => {
    api
      .products()
      .then((r) => setProducts(r.products))
      .catch(handle);
  }, [handle]);

  useEffect(load, [load]);

  const save = async (data) => {
    if (editing.id) {
      const { product } = await api.updateProduct(editing.id, data);
      setProducts((list) => list.map((p) => (p.id === product.id ? product : p)));
    } else {
      const { product } = await api.createProduct(data);
      setProducts((list) => [...list, product]);
    }
    setEditing(null);
  };

  const remove = async (p) => {
    if (!window.confirm(`"${p.name}" o'chirilsinmi?`)) return;
    try {
      await api.deleteProduct(p.id);
      setProducts((list) => list.filter((x) => x.id !== p.id));
    } catch (e) {
      handle(e);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Mahsulotlar</h1>
          <div className="muted small">{products ? `${products.length} ta pizza` : ''}</div>
        </div>
        <button className="btn primary" onClick={() => setEditing({})}>
          + Yangi pizza
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Rasm</th>
              <th>Nomi</th>
              <th>Kategoriya</th>
              <th>Eski narx</th>
              <th>Yangi narx</th>
              <th style={{ width: 200 }} />
            </tr>
          </thead>
          <tbody>
            {products === null && (
              <tr>
                <td colSpan={6} className="empty">
                  Yuklanmoqda...
                </td>
              </tr>
            )}
            {products && products.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">
                  Mahsulotlar yo'q
                </td>
              </tr>
            )}
            {products?.map((p) => (
              <tr key={p.id}>
                <td>
                  <img className="thumb" src={p.imageUrl} alt={p.name} />
                </td>
                <td>
                  <div className="bold">{p.name}</div>
                  <div className="muted small clamp">{p.description}</div>
                </td>
                <td>
                  <span className="tag">{p.category}</span>
                </td>
                <td className="muted strike nowrap">{p.oldPrice ? price(p.oldPrice) : '—'}</td>
                <td className="red bold nowrap">{price(p.newPrice)}</td>
                <td className="actions">
                  <button className="btn sm" onClick={() => setEditing(p)}>
                    ✏️ Tahrirlash
                  </button>
                  <button className="btn sm danger" onClick={() => remove(p)}>
                    🗑
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductForm
          product={editing}
          categories={[...new Set((products || []).map((p) => p.category))]}
          onSave={save}
          onClose={() => setEditing(null)}
          onAuthError={onAuthError}
        />
      )}
    </div>
  );
}
