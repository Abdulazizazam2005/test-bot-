import { useState } from 'react';
import { AuthError } from '../api';

const empty = {
  name: '',
  description: '',
  ingredients: '',
  imageUrl: '',
  oldPrice: '',
  newPrice: '',
  category: 'Klassik',
};

export default function ProductForm({ product, categories, onSave, onClose, onAuthError }) {
  const [form, setForm] = useState(() => ({
    ...empty,
    ...Object.fromEntries(Object.entries(product).map(([k, v]) => [k, v ?? ''])),
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({
        name: form.name,
        description: form.description,
        ingredients: form.ingredients,
        imageUrl: form.imageUrl,
        category: form.category,
        newPrice: Number(form.newPrice),
        oldPrice: form.oldPrice === '' ? null : Number(form.oldPrice),
      });
    } catch (err) {
      if (err instanceof AuthError) return onAuthError();
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <form className="modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-head">
          <h2>{product.id ? 'Pizzani tahrirlash' : 'Yangi pizza'}</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="preview">
            {form.imageUrl ? <img src={form.imageUrl} alt="" /> : <span>🍕</span>}
          </div>

          <div className="form-grid">
            <label className="full">
              <span>Nomi *</span>
              <input value={form.name} onChange={set('name')} required placeholder="Masalan: Margarita" />
            </label>

            <label className="full">
              <span>Rasm URL *</span>
              <input value={form.imageUrl} onChange={set('imageUrl')} required placeholder="https://..." />
            </label>

            <label>
              <span>Eski narx (so'm)</span>
              <input type="number" min="0" value={form.oldPrice} onChange={set('oldPrice')} placeholder="75000" />
            </label>

            <label>
              <span>Yangi narx (so'm) *</span>
              <input type="number" min="1" value={form.newPrice} onChange={set('newPrice')} required placeholder="59000" />
            </label>

            <label className="full">
              <span>Kategoriya</span>
              <input value={form.category} onChange={set('category')} list="categories" />
              <datalist id="categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>

            <label className="full">
              <span>Ta'rifi</span>
              <textarea rows={2} value={form.description} onChange={set('description')} />
            </label>

            <label className="full">
              <span>Tarkibi (vergul bilan ajrating)</span>
              <textarea
                rows={2}
                value={form.ingredients}
                onChange={set('ingredients')}
                placeholder="Pomidor sousi, Mozzarella, Rayhon"
              />
            </label>
          </div>

          {error && <div className="error">{error}</div>}
        </div>

        <div className="modal-foot">
          <button type="button" className="btn" onClick={onClose}>
            Bekor qilish
          </button>
          <button className="btn primary" disabled={saving}>
            {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </form>
    </div>
  );
}
