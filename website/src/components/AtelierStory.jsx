import { ArrowRightIcon, AwardIcon, DiamondIcon, ShieldCheckIcon, SparklesIcon } from './Icons'

export function AtelierStory({ atelierImage, onExploreRings }) {
  return (
    <section id="atelier-story" className="story-section">
      <div className="container story-grid">
        <div className="story-image-wrap">
          {atelierImage ? (
            <img
              src={atelierImage}
              alt="Nirai Boutique Indian goldsmith workbench with 18k gold bangles, tools, and freshwater pearls"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="media-placeholder">Loading our story…</div>
          )}
        </div>

        <div>
          <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <SparklesIcon size={13} /> Indian Craftsmanship · Coimbatore, Jaipur &amp; Chennai
          </span>
          <h2 className="story-title">
            Crafted in India, <em>Meant to Become</em> Your Family Heirloom.
          </h2>
          <p className="story-body">
            At Nirai Boutique, every bangle, necklace, ring, and pair of earrings is thoughtfully
            shaped by skilled Indian karigars. Combining timeless Indian artistry with clean
            modern silhouettes, we dispatch each piece across India with direct WhatsApp
            support and uploaded parcel transport bills.
          </p>

          <div className="story-pillars">
            <div className="story-pillar">
              <span className="story-pillar-badge amber">
                <AwardIcon size={17} />
              </span>
              <div>
                <h4>Authentic Indian Karigar Craft</h4>
                <p>Hand-finished 18k gold &amp; fine vermeil crafted across heritage Indian workshops.</p>
              </div>
            </div>

            <div className="story-pillar">
              <span className="story-pillar-badge rose">
                <DiamondIcon size={17} />
              </span>
              <div>
                <h4>Hand-Selected Gemstones &amp; Pearls</h4>
                <p>Natural freshwater pearls, luminous stones, and skin-friendly fine finishes.</p>
              </div>
            </div>

            <div className="story-pillar">
              <span className="story-pillar-badge violet">
                <ShieldCheckIcon size={17} />
              </span>
              <div>
                <h4>Transparent Parcel &amp; WhatsApp Care</h4>
                <p>Personal WhatsApp order verification and downloadable parcel transport receipts.</p>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <button type="button" className="btn-primary" onClick={onExploreRings}>
              Explore Ring Collection <ArrowRightIcon size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
