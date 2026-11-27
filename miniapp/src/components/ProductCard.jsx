import { useStore } from '../store.jsx';
import { discount, price } from '../utils';

export default function ProductCard({ product, onOpen }) {
  const { addToCart, cart } = useStore();
  const inCart = cart.items[product.id] || 0;
  const off = discount(product);

  return (
    <div className="product-card" onClick={() => onOpen(product)}>
      <div className="product-img">
        <img src={product.imageUrl} alt={product.name} loading="lazy" />
        {off > 0 && <span className="discount">−{off}%</span>}
      </div>
      <div className="product-body">
        <div className="product-name">{product.name}</div>
        <div className="product-bottom">
          <div className="prices">
            {product.oldPrice > product.newPrice && <span className="price-old">{price(product.oldPrice)}</span>}
            <span className="price-new">{price(product.newPrice)}</span>
          </div>
          <button
            className="add-btn"
            aria-label="Savatchaga qo'shish"
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product.id);
            }}
          >
            {inCart > 0 ? inCart : '➕'}
          </button>
        </div>
      </div>
    </div>
  );
}
