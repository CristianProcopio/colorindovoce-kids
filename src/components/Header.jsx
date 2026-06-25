import { Menu, ShoppingBag } from 'lucide-react';

function Header({ cartCount, logoUrl }) {
  return (
    <header className="site-header">
      <a className="brand" href="#catalogo" aria-label="ColorindoVoce Kids">
        <img className="brand-logo" src={logoUrl} alt="ColorindoVoce Kids" />
      </a>

      <nav className="header-nav" aria-label="Navegacao principal">
        <details className="mobile-menu">
          <summary aria-label="Abrir menu">
            <Menu size={19} />
          </summary>
          <div className="mobile-menu-panel">
            <a href="#catalogo">Catalogo</a>
            <a href="#pedido">Pedido</a>
            <a href="/admin">Admin</a>
          </div>
        </details>
        <a href="#catalogo">Catalogo</a>
        <a href="#pedido">Pedido</a>
        <a href="/admin">Admin</a>
        <a className="cart-pill" href="#pedido" aria-label={`${cartCount} itens no carrinho`}>
          <ShoppingBag size={18} />
          {cartCount}
        </a>
      </nav>
    </header>
  );
}

export default Header;
