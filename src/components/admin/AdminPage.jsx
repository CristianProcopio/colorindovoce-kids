import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  LogOut,
  PackagePlus,
  Pencil,
  Save,
  Trash2,
} from 'lucide-react';
import {
  fetchAdminData,
  getFallbackCatalog,
  removeProduct,
  saveHeroSettings,
  saveProduct,
  saveSiteSettings,
  uploadCatalogImage,
} from '../../services/catalog.js';
import { isSupabaseConfigured, supabase } from '../../services/supabase.js';
import { formatCurrency } from '../../utils/formatters.js';

const emptyProduct = {
  id: '',
  name: '',
  category: 'Vestidos',
  price: '',
  sizesText: '2, 4, 6',
  imageUrl: '',
  badge: 'Novidade',
  isActive: true,
  sortOrder: 0,
};

function parseSizes(value) {
  return value
    .split(',')
    .map((size) => size.trim())
    .filter(Boolean);
}

function toProductForm(product) {
  return {
    id: product.id || '',
    name: product.name || '',
    category: product.category || 'Vestidos',
    price: String(product.price || ''),
    sizesText: (product.sizes || []).join(', '),
    imageUrl: product.imageUrl || product.image || '',
    badge: product.badge || '',
    isActive: product.isActive !== false,
    sortOrder: product.sortOrder || 0,
  };
}

function AdminPage() {
  const fallbackCatalog = getFallbackCatalog();
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState(fallbackCatalog.products);
  const [hero, setHero] = useState(fallbackCatalog.hero);
  const [siteSettings, setSiteSettings] = useState(fallbackCatalog.siteSettings);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const productOptions = useMemo(
    () => products.map((product) => ({ id: product.id, name: product.name })),
    [products],
  );

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let subscription;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const authListener = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    subscription = authListener.data.subscription;

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session && isSupabaseConfigured) return;
    loadAdminData();
  }, [session]);

  async function loadAdminData() {
    try {
      const data = await fetchAdminData();
      setProducts(data.products);
      setHero(data.hero);
      setSiteSettings(data.siteSettings);
      setError('');
    } catch (adminError) {
      setError(adminError.message);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) setError(loginError.message);

    setIsSaving(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  function updateProductForm(field, value) {
    setProductForm((current) => ({ ...current, [field]: value }));
  }

  function updateHeroForm(field, value) {
    setHero((current) => ({ ...current, [field]: value }));
  }

  function updateSiteSettings(field, value) {
    setSiteSettings((current) => ({ ...current, [field]: value }));
  }

  async function handleProductImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsSaving(true);
    setStatus('Enviando imagem do produto...');
    setError('');

    try {
      const imageUrl = await uploadCatalogImage(file, 'products');
      updateProductForm('imageUrl', imageUrl);
      setStatus('Imagem do produto enviada.');
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleHeroImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsSaving(true);
    setStatus('Enviando imagem do Look do Dia...');
    setError('');

    try {
      const imageUrl = await uploadCatalogImage(file, 'hero');
      updateHeroForm('imageUrl', imageUrl);
      setStatus('Imagem do Look do Dia enviada.');
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLogoUpload(event, field) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsSaving(true);
    setStatus('Enviando logo...');
    setError('');

    try {
      const imageUrl = await uploadCatalogImage(file, 'brand');
      updateSiteSettings(field, imageUrl);
      setStatus('Logo enviada.');
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleProductSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      await saveProduct({
        ...productForm,
        price: Number(productForm.price),
        sizes: parseSizes(productForm.sizesText),
      });
      setStatus('Produto salvo com sucesso.');
      setProductForm(emptyProduct);
      await loadAdminData();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleHeroSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      const savedHero = await saveHeroSettings(hero);
      setHero(savedHero);
      setStatus('Look do Dia salvo com sucesso.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSiteSettingsSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      const savedSettings = await saveSiteSettings(siteSettings);
      setSiteSettings(savedSettings);
      setStatus('Configuracoes salvas com sucesso.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleProduct(product) {
    setIsSaving(true);
    setError('');

    try {
      await saveProduct({ ...product, isActive: !product.isActive });
      await loadAdminData();
      setStatus(product.isActive ? 'Produto desativado.' : 'Produto ativado.');
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemoveProduct(product) {
    const confirmed = window.confirm(`Excluir ${product.name}?`);
    if (!confirmed) return;

    setIsSaving(true);
    setError('');

    try {
      await removeProduct(product.id);
      await loadAdminData();
      setStatus('Produto excluido.');
    } catch (removeError) {
      setError(removeError.message);
    } finally {
      setIsSaving(false);
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <main className="admin-page">
        <section className="admin-auth-card">
          <span className="admin-kicker">Configuracao pendente</span>
          <h1>Conecte o Supabase para ativar o admin</h1>
          <p>
            O catalogo continua funcionando com exemplos locais. Para salvar produtos, imagens e o
            Look do Dia, preencha as variaveis em um arquivo <code>.env</code>.
          </p>
          <pre>{`VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica`}</pre>
          <a className="admin-link-button" href="/">
            Voltar para a loja
          </a>
        </section>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="admin-page">
        <form className="admin-auth-card" onSubmit={handleLogin}>
          <span className="admin-kicker">ColorindoVoce Kids</span>
          <h1>Entrar no admin</h1>
          <label htmlFor="admin-email">
            E-mail
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="voce@email.com"
              required
            />
          </label>
          <label htmlFor="admin-password">
            Senha
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Sua senha"
              required
            />
          </label>
          {error && <p className="admin-message error">{error}</p>}
          <button className="admin-primary-button" type="submit" disabled={isSaving}>
            Entrar
          </button>
          <a className="admin-secondary-link" href="/">
            Ver loja
          </a>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <div>
          <span className="admin-kicker">Painel</span>
          <h1>ColorindoVoce Kids</h1>
        </div>
        <div className="admin-topbar-actions">
          <a className="admin-link-button" href="/">
            Ver loja
          </a>
          <button className="admin-icon-button" type="button" onClick={handleLogout} aria-label="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {(status || error) && (
        <div className={`admin-message ${error ? 'error' : 'success'}`}>
          {!error && <CheckCircle2 size={18} />}
          {error || status}
        </div>
      )}

      <section className="admin-layout">
        <form className="admin-panel" onSubmit={handleProductSubmit}>
          <div className="admin-panel-heading">
            <div>
              <span className="admin-kicker">Produtos</span>
              <h2>{productForm.id ? 'Editar produto' : 'Novo produto'}</h2>
            </div>
            <button className="admin-icon-button" type="button" onClick={() => setProductForm(emptyProduct)}>
              <PackagePlus size={18} />
            </button>
          </div>

          <label htmlFor="product-name">
            Nome
            <input
              id="product-name"
              value={productForm.name}
              onChange={(event) => updateProductForm('name', event.target.value)}
              required
            />
          </label>
          <div className="admin-two-columns">
            <label htmlFor="product-category">
              Categoria
              <input
                id="product-category"
                value={productForm.category}
                onChange={(event) => updateProductForm('category', event.target.value)}
                required
              />
            </label>
            <label htmlFor="product-price">
              Preco
              <input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                value={productForm.price}
                onChange={(event) => updateProductForm('price', event.target.value)}
                required
              />
            </label>
          </div>
          <label htmlFor="product-sizes">
            Tamanhos
            <input
              id="product-sizes"
              value={productForm.sizesText}
              onChange={(event) => updateProductForm('sizesText', event.target.value)}
              placeholder="2, 4, 6, 8"
              required
            />
          </label>
          <div className="admin-two-columns">
            <label htmlFor="product-badge">
              Selo
              <input
                id="product-badge"
                value={productForm.badge}
                onChange={(event) => updateProductForm('badge', event.target.value)}
                placeholder="Novidade"
              />
            </label>
            <label htmlFor="product-order">
              Ordem
              <input
                id="product-order"
                type="number"
                value={productForm.sortOrder}
                onChange={(event) => updateProductForm('sortOrder', event.target.value)}
              />
            </label>
          </div>
          <label htmlFor="product-image-url">
            URL da imagem
            <input
              id="product-image-url"
              value={productForm.imageUrl}
              onChange={(event) => updateProductForm('imageUrl', event.target.value)}
              placeholder="https://..."
            />
          </label>
          <label className="admin-upload" htmlFor="product-image-file">
            <ImagePlus size={18} />
            Enviar imagem do produto
            <input id="product-image-file" type="file" accept="image/*" onChange={handleProductImageUpload} />
          </label>
          {productForm.imageUrl && (
            <img className="admin-preview-image" src={productForm.imageUrl} alt="Preview do produto" />
          )}
          <label className="admin-checkbox" htmlFor="product-active">
            <input
              id="product-active"
              type="checkbox"
              checked={productForm.isActive}
              onChange={(event) => updateProductForm('isActive', event.target.checked)}
            />
            Produto ativo na loja
          </label>
          <button className="admin-primary-button" type="submit" disabled={isSaving}>
            <Save size={18} />
            Salvar produto
          </button>
        </form>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-kicker">Catalogo</span>
              <h2>{products.length} produtos</h2>
            </div>
          </div>
          <div className="admin-product-list">
            {products.map((product) => (
              <article className="admin-product-row" key={product.id}>
                <img src={product.imageUrl || product.image} alt={product.name} />
                <div>
                  <strong>{product.name}</strong>
                  <span>{product.category}</span>
                  <small>{formatCurrency(product.price)}</small>
                  <small>{product.isActive ? 'Ativo' : 'Oculto'}</small>
                </div>
                <div className="admin-row-actions">
                  <button
                    className="admin-icon-button"
                    type="button"
                    onClick={() => setProductForm(toProductForm(product))}
                    aria-label="Editar produto"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="admin-small-button"
                    type="button"
                    onClick={() => handleToggleProduct(product)}
                  >
                    {product.isActive ? 'Ocultar' : 'Ativar'}
                  </button>
                  <button
                    className="admin-icon-button danger"
                    type="button"
                    onClick={() => handleRemoveProduct(product)}
                    aria-label="Excluir produto"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>

      <form className="admin-panel hero-admin-panel" onSubmit={handleHeroSubmit}>
        <div className="admin-panel-heading">
          <div>
            <span className="admin-kicker">Vitrine</span>
            <h2>Look do Dia</h2>
          </div>
        </div>

        <div className="admin-two-columns">
          <label htmlFor="hero-eyebrow">
            Chamada pequena
            <input
              id="hero-eyebrow"
              value={hero.eyebrow}
              onChange={(event) => updateHeroForm('eyebrow', event.target.value)}
            />
          </label>
          <label htmlFor="hero-tag">
            Etiqueta da imagem
            <input
              id="hero-tag"
              value={hero.tag}
              onChange={(event) => updateHeroForm('tag', event.target.value)}
            />
          </label>
        </div>
        <label htmlFor="hero-title">
          Titulo
          <input
            id="hero-title"
            value={hero.title}
            onChange={(event) => updateHeroForm('title', event.target.value)}
          />
        </label>
        <label htmlFor="hero-description">
          Descricao
          <textarea
            id="hero-description"
            rows="3"
            value={hero.description}
            onChange={(event) => updateHeroForm('description', event.target.value)}
          />
        </label>
        <div className="admin-two-columns">
          <label htmlFor="hero-button">
            Texto do botao
            <input
              id="hero-button"
              value={hero.buttonLabel}
              onChange={(event) => updateHeroForm('buttonLabel', event.target.value)}
            />
          </label>
          <label htmlFor="hero-product">
            Produto do look
            <select
              id="hero-product"
              value={hero.featuredProductId || ''}
              onChange={(event) => updateHeroForm('featuredProductId', event.target.value)}
            >
              <option value="">Nenhum</option>
              {productOptions.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label htmlFor="hero-image-url">
          URL da imagem do Look do Dia
          <input
            id="hero-image-url"
            value={hero.imageUrl}
            onChange={(event) => updateHeroForm('imageUrl', event.target.value)}
            placeholder="https://..."
          />
        </label>
        <label className="admin-upload" htmlFor="hero-image-file">
          <ImagePlus size={18} />
          Enviar imagem do Look do Dia
          <input id="hero-image-file" type="file" accept="image/*" onChange={handleHeroImageUpload} />
        </label>
        {hero.imageUrl && <img className="admin-preview-image wide" src={hero.imageUrl} alt="Look do Dia" />}
        <button className="admin-primary-button" type="submit" disabled={isSaving}>
          <Save size={18} />
          Salvar Look do Dia
        </button>
      </form>

      <form className="admin-panel hero-admin-panel" onSubmit={handleSiteSettingsSubmit}>
        <div className="admin-panel-heading">
          <div>
            <span className="admin-kicker">Configuracao</span>
            <h2>Marca e redes sociais</h2>
          </div>
        </div>

        <div className="admin-two-columns">
          <label htmlFor="settings-logo-url">
            Logo do cabecalho
            <input
              id="settings-logo-url"
              value={siteSettings.logoUrl}
              onChange={(event) => updateSiteSettings('logoUrl', event.target.value)}
              placeholder="https://..."
            />
          </label>
          <label htmlFor="settings-footer-logo-url">
            Logo do rodape
            <input
              id="settings-footer-logo-url"
              value={siteSettings.footerLogoUrl}
              onChange={(event) => updateSiteSettings('footerLogoUrl', event.target.value)}
              placeholder="https://..."
            />
          </label>
        </div>
        <div className="admin-two-columns">
          <label className="admin-upload" htmlFor="settings-logo-file">
            <ImagePlus size={18} />
            Enviar logo do cabecalho
            <input
              id="settings-logo-file"
              type="file"
              accept="image/*"
              onChange={(event) => handleLogoUpload(event, 'logoUrl')}
            />
          </label>
          <label className="admin-upload" htmlFor="settings-footer-logo-file">
            <ImagePlus size={18} />
            Enviar logo do rodape
            <input
              id="settings-footer-logo-file"
              type="file"
              accept="image/*"
              onChange={(event) => handleLogoUpload(event, 'footerLogoUrl')}
            />
          </label>
        </div>
        <div className="admin-two-columns">
          {siteSettings.logoUrl && (
            <img className="admin-logo-preview" src={siteSettings.logoUrl} alt="Logo do cabecalho" />
          )}
          {siteSettings.footerLogoUrl && (
            <img className="admin-logo-preview" src={siteSettings.footerLogoUrl} alt="Logo do rodape" />
          )}
        </div>

        <label htmlFor="settings-footer-text">
          Texto do rodape
          <textarea
            id="settings-footer-text"
            rows="3"
            value={siteSettings.footerText}
            onChange={(event) => updateSiteSettings('footerText', event.target.value)}
          />
        </label>

        <div className="admin-two-columns">
          <label htmlFor="settings-instagram">
            Instagram
            <input
              id="settings-instagram"
              value={siteSettings.instagramUrl}
              onChange={(event) => updateSiteSettings('instagramUrl', event.target.value)}
              placeholder="https://instagram.com/sua-loja"
            />
          </label>
          <label htmlFor="settings-facebook">
            Facebook
            <input
              id="settings-facebook"
              value={siteSettings.facebookUrl}
              onChange={(event) => updateSiteSettings('facebookUrl', event.target.value)}
              placeholder="https://facebook.com/sua-loja"
            />
          </label>
        </div>
        <div className="admin-two-columns">
          <label htmlFor="settings-tiktok">
            TikTok
            <input
              id="settings-tiktok"
              value={siteSettings.tiktokUrl}
              onChange={(event) => updateSiteSettings('tiktokUrl', event.target.value)}
              placeholder="https://tiktok.com/@sua-loja"
            />
          </label>
          <label htmlFor="settings-whatsapp">
            WhatsApp
            <input
              id="settings-whatsapp"
              value={siteSettings.whatsappUrl}
              onChange={(event) => updateSiteSettings('whatsappUrl', event.target.value)}
              placeholder="https://wa.me/5527999109795"
            />
          </label>
        </div>
        <button className="admin-primary-button" type="submit" disabled={isSaving}>
          <Save size={18} />
          Salvar configuracoes
        </button>
      </form>
    </main>
  );
}

export default AdminPage;
