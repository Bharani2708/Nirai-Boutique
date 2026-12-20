import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  AwardIcon,
  DiamondIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
  WhatsAppIcon,
} from './Icons'

const CATEGORY_META = [
  {
    name: 'Bangles & Bracelets',
    path: '/bangles',
    count: 'Editions',
    mediaKey: 'cat-bangles',
    caption: 'Hammered gold cuffs & festive stacking trios',
    tone: 'amber',
  },
  {
    name: 'Necklaces',
    path: '/necklaces',
    count: 'Editions',
    mediaKey: 'cat-necklaces',
    caption: 'Medallion chains & freshwater pearl collars',
    tone: 'rose',
  },
  {
    name: 'Rings',
    path: '/rings',
    count: 'Editions',
    mediaKey: 'cat-rings',
    caption: 'Statement signets & gemstone solitaires',
    tone: 'violet',
  },
  {
    name: 'Earrings',
    path: '/earrings',
    count: 'Editions',
    mediaKey: 'cat-earrings',
    caption: 'Brushed gold drops & pearl arches',
    tone: 'emerald',
  },
]

export function CategoryEditorial({ media = {}, products = [] }) {
  return (
    <>
      <div className="atelier-ribbon">
        <div className="container atelier-ribbon-grid">
          <div className="atelier-ribbon-item amber">
            <span className="ribbon-icon"><AwardIcon size={16} /></span>
            <span>Handcrafted in India</span>
          </div>
          <div className="atelier-ribbon-item emerald">
            <span className="ribbon-icon"><WhatsAppIcon size={16} /></span>
            <span>Direct WhatsApp Ordering</span>
          </div>
          <div className="atelier-ribbon-item sky">
            <span className="ribbon-icon"><TruckIcon size={16} /></span>
            <span>Pan-India Parcel &amp; Bill</span>
          </div>
          <div className="atelier-ribbon-item rose">
            <span className="ribbon-icon"><ShieldCheckIcon size={16} /></span>
            <span>Trusted Quality &amp; Care</span>
          </div>
        </div>
      </div>

      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <DiamondIcon size={13} /> Jewellery Collections
              </span>
              <h2 className="section-title">Bangles, Necklaces, Rings &amp; Drops</h2>
            </div>
            <p className="section-subtitle">
              Every piece at Nirai Boutique is crafted for daily grace, festive celebrations, and
              effortless Indian styling.
            </p>
          </div>

          <div className="categories-grid">
            {CATEGORY_META.map((cat) => {
              const catProducts = products.filter((p) => p.category === cat.name)
              const imgSrc = media[cat.mediaKey] || catProducts[0]?.image || ''
              const countLabel =
                catProducts.length > 0
                  ? `${catProducts.length} ${catProducts.length === 1 ? 'Design' : 'Designs'}`
                  : cat.count

              return (
                <Link
                  key={cat.name}
                  to={cat.path}
                  className={`category-card tone-${cat.tone}`}
                >
                  <div className="category-card-img-wrap">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={`${cat.name} — Nirai Boutique handcrafted Indian jewellery`}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="media-placeholder">Loading…</div>
                    )}
                    <span className="category-card-pill">
                      <SparklesIcon size={11} /> {countLabel}
                    </span>
                  </div>
                  <div className="category-card-meta">
                    <span className="category-card-title">{cat.name}</span>
                    <span className="category-card-arrow">
                      <ArrowRightIcon size={14} />
                    </span>
                  </div>
                  <span className="category-card-caption">{cat.caption}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
