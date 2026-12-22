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
    name: 'Bracelets & Cuffs',
    matchCategories: ['Bracelets & Cuffs', 'Bangles & Bracelets'],
    path: '/bracelets',
    count: 'Trending',
    mediaKey: 'cat-bangles',
    caption: 'Anti-tarnish clover cuffs, nail kadas & beaded bracelets',
    tone: 'amber',
  },
  {
    name: 'Chains & Pendants',
    matchCategories: ['Chains & Pendants', 'Necklaces'],
    path: '/chains',
    count: 'Trending',
    mediaKey: 'cat-necklaces',
    caption: '316L stainless steel butterfly, evil-eye & layered chains',
    tone: 'rose',
  },
  {
    name: 'Rings & Anklets',
    matchCategories: ['Rings & Anklets', 'Rings', 'Anklets'],
    path: '/rings',
    count: 'Trending',
    mediaKey: 'cat-rings',
    caption: 'Minimalist daily rings, crystal studs & stylish anklets',
    tone: 'violet',
  },
  {
    name: 'Earrings & Hair Clips',
    matchCategories: ['Earrings & Hair Clips', 'Earrings', 'Hair Accessories'],
    path: '/earrings',
    count: 'Trending',
    mediaKey: 'cat-earrings',
    caption: 'Korean hoops, stud cards, floral claw clips & scrunchies',
    tone: 'emerald',
  },
]

export function CategoryEditorial({ media = {}, products = [] }) {
  return (
    <>
      <div className="atelier-ribbon" data-reveal>
        <div className="container atelier-ribbon-grid">
          <div className="atelier-ribbon-item amber">
            <span className="ribbon-icon"><AwardIcon size={16} /></span>
            <span>316L Anti-Tarnish Steel</span>
          </div>
          <div className="atelier-ribbon-item emerald">
            <span className="ribbon-icon"><WhatsAppIcon size={16} /></span>
            <span>Direct WhatsApp Ordering</span>
          </div>
          <div className="atelier-ribbon-item sky">
            <span className="ribbon-icon"><TruckIcon size={16} /></span>
            <span>Korean Claws, Anklets &amp; Clips</span>
          </div>
          <div className="atelier-ribbon-item rose">
            <span className="ribbon-icon"><ShieldCheckIcon size={16} /></span>
            <span>Waterproof &amp; Daily Wear</span>
          </div>
        </div>
      </div>

      <section className="section-block">
        <div className="container">
          <div className="section-header" data-reveal>
            <div>
              <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <DiamondIcon size={13} /> Fashion &amp; Accessories
              </span>
              <h2 className="section-title">Chains, Bracelets, Rings, Anklets &amp; Hair Clips</h2>
            </div>
            <p className="section-subtitle">
              Every accessory at Nirai Boutique is curated for everyday college, work, festive
              outfits, and pocket-friendly gifting.
            </p>
          </div>

          <div className="categories-grid">
            {CATEGORY_META.map((cat, idx) => {
              const catProducts = products.filter((p) => cat.matchCategories.includes(p.category))
              const imgSrc = media[cat.mediaKey] || catProducts[0]?.image || ''
              const countLabel =
                catProducts.length > 0
                  ? `${catProducts.length} ${catProducts.length === 1 ? 'Style' : 'Styles'}`
                  : cat.count

              return (
                <Link
                  key={cat.name}
                  to={cat.path}
                  className={`category-card tone-${cat.tone}`}
                  data-reveal
                  style={{ '--reveal-delay': `${idx * 80}ms` }}
                >
                  <div className="category-card-img-wrap">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={`${cat.name} — Nirai Boutique fashion accessories`}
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
