import { Plus, Shirt } from 'lucide-react';
import { formatCurrency } from '../utils/formatters.js';

function ProductCard({ product, selectedSize, onSizeChange, onAddToCart }) {
  const sizeSelectId = `product-size-${product.id}`;

  return (
    <article className="product-card">
      <div className="product-media">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-badge">{product.badge}</span>
      </div>

      <div className="product-info">
        <span className="product-category">
          <Shirt size={15} />
          {product.category}
        </span>
        <h3>{product.name}</h3>
        <strong>{formatCurrency(product.price)}</strong>

        <label htmlFor={sizeSelectId}>
          Tamanho
          <select
            id={sizeSelectId}
            value={selectedSize || ''}
            onChange={(event) => onSizeChange(product.id, event.target.value)}
          >
            <option value="" disabled>
              Escolha
            </option>
            {product.sizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <button type="button" onClick={() => onAddToCart(product)}>
          <Plus size={18} />
          Adicionar
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
