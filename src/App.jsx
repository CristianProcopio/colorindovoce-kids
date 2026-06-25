import { useEffect, useMemo, useState } from 'react';
import AdminPage from './components/admin/AdminPage.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import ProductGrid from './components/ProductGrid.jsx';
import Cart from './components/Cart.jsx';
import Footer from './components/Footer.jsx';
import { fetchPublicCatalog, getFallbackCatalog } from './services/catalog.js';

function App() {
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  const fallbackCatalog = getFallbackCatalog();
  const [products, setProducts] = useState(fallbackCatalog.products);
  const [hero, setHero] = useState(fallbackCatalog.hero);
  const [siteSettings, setSiteSettings] = useState(fallbackCatalog.siteSettings);
  const [isLoading, setIsLoading] = useState(!isAdminRoute);
  const [loadError, setLoadError] = useState('');
  const [category, setCategory] = useState('Todos');
  const [size, setSize] = useState('Todos');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [cartItems, setCartItems] = useState([]);
  const [customer, setCustomer] = useState({ name: '', phone: '', notes: '' });

  useEffect(() => {
    if (isAdminRoute) return;

    let isMounted = true;

    fetchPublicCatalog()
      .then((catalog) => {
        if (!isMounted) return;
        setProducts(catalog.products);
        setHero(catalog.hero);
        setSiteSettings(catalog.siteSettings);
        setLoadError('');
      })
      .catch(() => {
        if (!isMounted) return;
        setLoadError('Nao foi possivel carregar o catalogo online. Mostrando exemplos locais.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isAdminRoute]);

  const categories = useMemo(
    () => ['Todos', ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products],
  );
  const sizes = useMemo(
    () => ['Todos', ...new Set(products.flatMap((product) => product.sizes || []))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = category === 'Todos' || product.category === category;
      const matchesSize = size === 'Todos' || product.sizes.includes(size);
      return matchesCategory && matchesSize;
    });
  }, [category, products, size]);

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const featuredProduct = products.find((product) => String(product.id) === String(hero.featuredProductId));

  function handleSizeChange(productId, productSize) {
    setSelectedSizes((current) => ({ ...current, [productId]: productSize }));
  }

  function handleAddToCart(product) {
    const productSize = selectedSizes[product.id] || product.sizes[0];

    setSelectedSizes((current) => ({ ...current, [product.id]: productSize }));
    setCartItems((current) => {
      const existing = current.find((item) => item.id === product.id && item.size === productSize);

      if (existing) {
        return current.map((item) =>
          item.id === product.id && item.size === productSize
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...current, { ...product, size: productSize, quantity: 1 }];
    });
  }

  function updateQuantity(productId, productSize, amount) {
    setCartItems((current) =>
      current
        .map((item) =>
          item.id === productId && item.size === productSize
            ? { ...item, quantity: item.quantity + amount }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeItem(productId, productSize) {
    setCartItems((current) =>
      current.filter((item) => !(item.id === productId && item.size === productSize)),
    );
  }

  function handleCustomerChange(event) {
    const { name, value } = event.target;
    setCustomer((current) => ({ ...current, [name]: value }));
  }

  if (isAdminRoute) {
    return <AdminPage />;
  }

  return (
    <>
      <Header cartCount={cartCount} logoUrl={siteSettings.logoUrl} />
      <main>
        <Hero
          hero={hero}
          featuredProduct={featuredProduct}
          onAddFeaturedToCart={() => handleAddToCart(featuredProduct)}
        />

        <section className="catalog-section" id="catalogo">
          <div className="section-title">
            <span>Catalogo</span>
            <h2>Escolha as pecas do pedido</h2>
          </div>

          {isLoading && <p className="catalog-notice">Carregando catalogo...</p>}
          {loadError && <p className="catalog-notice warning">{loadError}</p>}

          <div className="filters" aria-label="Filtros do catalogo">
            <label htmlFor="category-filter">
              Categoria
              <select
                id="category-filter"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="size-filter">
              Tamanho
              <select id="size-filter" value={size} onChange={(event) => setSize(event.target.value)}>
                {sizes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="shop-layout">
            <ProductGrid
              products={filteredProducts}
              selectedSizes={selectedSizes}
              onSizeChange={handleSizeChange}
              onAddToCart={handleAddToCart}
            />

            <Cart
              items={cartItems}
              customer={customer}
              onCustomerChange={handleCustomerChange}
              onIncrement={(productId, productSize) => updateQuantity(productId, productSize, 1)}
              onDecrement={(productId, productSize) => updateQuantity(productId, productSize, -1)}
              onRemove={removeItem}
              total={total}
            />
          </div>
        </section>
      </main>
      <Footer settings={siteSettings} />
    </>
  );
}

export default App;
