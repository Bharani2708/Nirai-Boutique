import { ArrowRightIcon, AwardIcon, DiamondIcon, ShieldCheckIcon, SparklesIcon } from './Icons'

export function AtelierStory({ onExploreShop }) {
  return (
    <section id="atelier-story" className="story-section">
      <div className="container story-grid">
        <div className="story-image-wrap" data-reveal>
          <img
            src="/images/boutique-display.jpg"
            alt="Nirai Boutique store counter displaying anti-tarnish stainless steel chains, clover bracelets, ankle chains, stud cards, and hair accessories"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div data-reveal style={{ '--reveal-delay': '100ms' }}>
          <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <SparklesIcon size={13} /> Inside Our Boutique · Fashion &amp; Accessories
          </span>
          <h2 className="story-title">
            Everyday <em>Anti-Tarnish</em> Accessories &amp; Hair Styling Staples.
          </h2>
          <p className="story-body">
            From viral Korean pastel hair claws, floral clips, and pearl hairpins to 316L
            anti-tarnish stainless steel pendant chains, clover cuffs, delicate anklets, and multi-pair
            ear stud cards — Nirai Boutique curates trendy, skin-friendly accessories for every look.
          </p>

          <div className="story-pillars">
            <div className="story-pillar">
              <span className="story-pillar-badge amber">
                <AwardIcon size={17} />
              </span>
              <div data-reveal style={{ '--reveal-delay': '100ms' }}>
                <h4>316L Waterproof Stainless Steel</h4>
                <p>Anti-tarnish chains, bracelets, rings &amp; cuffs built for sweat-proof daily wear.</p>
              </div>
            </div>

            <div className="story-pillar">
              <span className="story-pillar-badge rose">
                <DiamondIcon size={17} />
              </span>
              <div data-reveal style={{ '--reveal-delay': '100ms' }}>
                <h4>Hair Claws, Anklets &amp; Korean Studs</h4>
                <p>Pastel floral clips, scrunchies, pearl hair pins, leg chains, and multi-stud sets.</p>
              </div>
            </div>

            <div className="story-pillar">
              <span className="story-pillar-badge violet">
                <ShieldCheckIcon size={17} />
              </span>
              <div data-reveal style={{ '--reveal-delay': '100ms' }}>
                <h4>Direct WhatsApp &amp; Parcel Dispatch</h4>
                <p>Quick personal WhatsApp order confirmation and downloadable parcel transport receipts.</p>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <button type="button" className="btn-primary" onClick={onExploreShop}>
              Browse All Accessories <ArrowRightIcon size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
