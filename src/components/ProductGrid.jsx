import ProductCard from './ProductCard.jsx';

function ProductGrid({ products, selectedSizes, onSizeChange, onAddToCart }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <h3>Nenhuma peca encontrada</h3>
        <p>Tente trocar a categoria ou o tamanho para ver mais opcoes.</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          selectedSize={selectedSizes[product.id]}
          onSizeChange={onSizeChange}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}

export default ProductGrid;
