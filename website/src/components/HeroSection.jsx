import {
  ArrowRightIcon,
  AwardIcon,
  DiamondIcon,
  SparklesIcon,
  TruckIcon,
  WhatsAppIcon,
} from './Icons'

export function HeroSection({ heroImage, featuredProduct, onExplore, onOpenFeatured }) {
  return (
    <section id="top" className="hero-section">
      <div className="hero-glow hero-glow-left" aria-hidden="true" />
      <div className="hero-glow hero-glow-right" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-edition-pill">
            <SparklesIcon size={14} />
            <span>Nirai Boutique · Handcrafted Indian Jewellery</span>
          </div>

          <h1 className="hero-title">
            Nirai Boutique — Indian <em>Jewellery</em> in <span className="hero-title-accent">18k Gold &amp; Pearl.</span>
          </h1>

          <p className="hero-description">
            Welcome to Nirai Boutique — discover handcrafted Indian bangles, festive medallion
            necklaces, sculpted signet rings, and freshwater pearl earrings crafted by master
            artisans across India with easy WhatsApp ordering and parcel dispatch.
          </p>

          <div className="hero-actions">
            <button type="button" className="btn-primary" onClick={onExplore}>
              <DiamondIcon size={16} />
              Shop All Jewellery
              <ArrowRightIcon size={15} />
            </button>
            <a href="#atelier-story" className="btn-secondary">
              <AwardIcon size={16} />
              Our Indian Craft
            </a>
          </div>

          <div className="hero-meta-strip">
            <div className="hero-meta-card amber">
              <div className="hero-meta-icon">
                <AwardIcon size={18} />
              </div>
              <div>
                <div className="hero-meta-val">Indian Artisans</div>
                <div className="hero-meta-label">18k gold &amp; fine pearls</div>
              </div>
            </div>

            <div className="hero-meta-card emerald">
              <div className="hero-meta-icon">
                <WhatsAppIcon size={18} />
              </div>
              <div>
                <div className="hero-meta-val">WhatsApp Order</div>
                <div className="hero-meta-label">Instant personal confirmation</div>
              </div>
            </div>

            <div className="hero-meta-card rose">
              <div className="hero-meta-icon">
                <TruckIcon size={18} />
              </div>
              <div>
                <div className="hero-meta-val">Pan-India Parcel</div>
                <div className="hero-meta-label">Track &amp; download transport bill</div>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-frame">
            {heroImage ? (
              <img
                src={heroImage}
                alt="Nirai Boutique handcrafted Indian fine jewellery featuring gold bangles, necklaces, and rings"
                fetchPriority="high"
                decoding="async"
              />
            ) : (
              <div className="media-placeholder">Loading featured jewellery…</div>
            )}
          </div>

          <div className="hero-caption-card">
            <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <SparklesIcon size={12} /> Signature Piece
            </span>
            <h3 className="hero-caption-card-title">
              {featuredProduct?.name || 'Aurore Hammered Cuff'}
            </h3>
            <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--jewel-emerald)' }}>
              {featuredProduct
                ? `₹${featuredProduct.price.toLocaleString('en-IN')} · ${featuredProduct.category}`
                : '₹1,280 · 18k Solid Gold'}
            </div>
            <button
              type="button"
              className="hero-caption-card-link"
              onClick={onOpenFeatured}
            >
              Inspect Piece <ArrowRightIcon size={13} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
