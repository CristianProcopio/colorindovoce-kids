import { Sparkles } from 'lucide-react';

function Hero({ hero, featuredProduct, onAddFeaturedToCart }) {
  const hasFeaturedProduct = Boolean(featuredProduct);

  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow">
          <Sparkles size={18} />
          {hero.eyebrow}
        </span>
        <h1>{hero.title}</h1>
        <p>{hero.description}</p>
        <div className="hero-actions">
          <a className="hero-button" href="#catalogo">
            {hero.buttonLabel}
          </a>
          {hasFeaturedProduct && (
            <button className="hero-button hero-button-secondary" type="button" onClick={onAddFeaturedToCart}>
              Adicionar look
            </button>
          )}
        </div>
      </div>

      <div className="hero-showcase" aria-hidden="true">
        {hero.imageUrl ? (
          <img className="hero-look-image" src={hero.imageUrl} alt="" />
        ) : (
          <>
            <div className="sun-shape" />
            <div className="dress-card">
              <span className="hanger" />
              <div className="dress-top" />
              <div className="dress-skirt" />
              <div className="dress-bow" />
            </div>
          </>
        )}
        <div className="floating-tag">{hero.tag}</div>
      </div>
    </section>
  );
}

export default Hero;
