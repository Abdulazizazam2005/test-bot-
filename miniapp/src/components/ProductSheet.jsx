import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
import { discount, price, splitIngredients } from '../utils';

export default function ProductSheet({ product, onClose }) {
  const { addToCart } = useStore();
  const [qty, setQty] = useState(1);
  const [closing, setClosing] = useState(false);
  const ingredients = splitIngredients(product.ingredients);
  const off = discount(product);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const close = () => {
    setClosing(true);
    setTimeout(onClose, 220);
  };

  const add = () => {
    addToCart(product.id, qty);
    close();
  };

  return (
    <div className={closing ? 'sheet-overlay closing' : 'sheet-overlay'} onClick={close}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <button className="sheet-close" onClick={close} aria-label="Yopish">
          ✕
        </button>

        <div className="sheet-scroll">
          <div className="sheet-img">
            <img src={product.imageUrl} alt={product.name} />
          </div>

          <div className="sheet-content">
            {product.category && <span className="badge gray">{product.category}</span>}
            <h2>{product.name}</h2>
            <div className="prices big">
              {product.oldPrice > product.newPrice && <span className="price-old">{price(product.oldPrice)}</span>}
              <span className="price-new">{price(product.newPrice)}</span>
              {off > 0 && <span className="badge red">−{off}%</span>}
            </div>
            {product.description && <p className="muted">{product.description}</p>}

            {ingredients.length > 0 && (
              <>
                <h4>Tarkibi</h4>
                <ul className="ingredients">
                  {ingredients.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </>
            )}

            <div className="qty-row">
              <span>Soni</span>
              <div className="stepper">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => q + 1)}>+</button>
              </div>
            </div>
          </div>
        </div>

        <div className="sheet-cta">
          <button className="btn btn-primary btn-xl" onClick={add}>
            Savatchaga qo'shish — {price(product.newPrice * qty)}
          </button>
        </div>
      </div>
    </div>
  );
}
