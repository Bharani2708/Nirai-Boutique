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
          <div className="hero-edition-pill hero-stagger-1">
            <SparklesIcon size={14} />
            <span>Nirai Boutique · Fashion &amp; Accessories</span>
          </div>

          <h1 className="hero-title hero-stagger-2">
            Nirai Boutique — <em>Anti-Tarnish</em> Accessories &amp; <span className="hero-title-accent">Everyday Style.</span>
          </h1>

          <p className="hero-description hero-stagger-3">
            Welcome to Nirai Boutique — shop waterproof 316L stainless steel chains, trendy
            bracelets &amp; cuffs, minimalist rings, Korean studs, anklets, and pastel hair claw
            clips with direct WhatsApp ordering &amp; Pan-India parcel dispatch.
          </p>

          <div className="hero-actions hero-stagger-4">
            <button type="button" className="btn-primary btn-shimmer" onClick={onExplore}>
              <DiamondIcon size={16} />
              Shop All Accessories
              <ArrowRightIcon size={15} />
            </button>
            <a href="#atelier-story" className="btn-secondary">
              <AwardIcon size={16} />
              Inside Our Boutique
            </a>
          </div>

          <div className="hero-meta-strip hero-stagger-5">
            <div className="hero-meta-card amber">
              <div className="hero-meta-icon">
                <AwardIcon size={18} />
              </div>
              <div>
                <div className="hero-meta-val">Anti-Tarnish Steel</div>
                <div className="hero-meta-label">Waterproof everyday wear</div>
              </div>
            </div>

            <div className="hero-meta-card emerald">
              <div className="hero-meta-icon">
                <WhatsAppIcon size={18} />
              </div>
              <div>
                <div className="hero-meta-val">WhatsApp Order</div>
                <div className="hero-meta-label">Fast personal confirmation</div>
              </div>
            </div>

            <div className="hero-meta-card rose">
              <div className="hero-meta-icon">
                <TruckIcon size={18} />
              </div>
              <div>
                <div className="hero-meta-val">Hair &amp; Fashion</div>
                <div className="hero-meta-label">Claws, anklets, cuffs &amp; sets</div>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-visual hero-stagger-visual">
          <svg
            className="hero-orbit-bangle"
            viewBox="0 0 180 180"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="90" cy="90" r="78" stroke="#7C2D12" strokeOpacity="0.16" strokeWidth="2.5" strokeDasharray="10 8" />
            <circle cx="90" cy="90" r="64" stroke="#B45309" strokeOpacity="0.22" strokeWidth="6" />
            <circle cx="90" cy="26" r="5" fill="#FAF7F2" stroke="#7C2D12" strokeWidth="2" />
            <circle cx="154" cy="90" r="5" fill="#FAF7F2" stroke="#B45309" strokeWidth="2" />
          </svg>

          <div className="hero-image-frame">
            {heroImage ? (
              <img
                src={heroImage}
                alt="Young Indian woman wearing Nirai Boutique embroidered kurti, pearl hair clip, Korean pearl earrings, dainty chain, and clover cuff bracelet"
                fetchPriority="high"
                decoding="async"
              />
            ) : (
              <div className="media-placeholder">Loading boutique accessories…</div>
            )}
          </div>

          <div className="hero-caption-card">
            <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <SparklesIcon size={12} /> Trending Pick
            </span>
            <h3 className="hero-caption-card-title">
              {featuredProduct?.name || 'Clover Anti-Tarnish Cuff'}
            </h3>
            <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--accent-bronze)' }}>
              {featuredProduct
                ? `₹${featuredProduct.price.toLocaleString('en-IN')} · ${featuredProduct.category}`
                : '₹249 · 316L Stainless Steel'}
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
