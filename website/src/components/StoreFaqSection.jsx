import { SparklesIcon } from './Icons'

const STORE_FAQS = [
  {
    q: 'What jewellery does Nirai Boutique craft?',
    a: 'Nirai Boutique crafts 18k gold bangles & bracelets, medallion necklaces, freshwater pearl collars, sculpted signet & solitaire rings, and gold drop earrings across workshops in Coimbatore, Jaipur, Thrissur, Hyderabad, and Chennai.',
  },
  {
    q: 'How does Pan-India WhatsApp ordering & parcel delivery work?',
    a: 'Add your chosen pieces to your bag, complete checkout, and share your order summary directly with Nirai Boutique on WhatsApp. After verification, we dispatch via insured courier and upload your downloadable parcel transport bill inside your Orders page.',
  },
  {
    q: 'Are Nirai Boutique pieces solid gold, 18k gold vermeil, and natural pearls?',
    a: 'Each product listing specifies exact materials—including 100% recycled 18k solid gold, 18k gold vermeil over sterling silver core, and AA-grade hand-knotted natural freshwater baroque pearls.',
  },
  {
    q: 'How should I care for 18k gold and pearl jewellery?',
    a: 'Wear jewellery after applying perfumes or skincare, wipe gently with a soft chamois or linen cloth after use, and store bangles, rings, necklaces, and earrings separately in a dry lined pouch.',
  },
]

export function StoreFaqSection() {
  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '2rem' }}>
          <div>
            <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <SparklesIcon size={13} /> Boutique Guide
            </span>
            <h2 id="faq-heading" className="section-title">
              Jewellery Care, Materials &amp; Delivery
            </h2>
          </div>
          <p className="section-subtitle">
            Everything you need to know about Nirai Boutique craftsmanship, Pan-India parcel shipping,
            and WhatsApp concierge orders.
          </p>
        </div>

        <div className="faq-grid">
          {STORE_FAQS.map((item) => (
            <article key={item.q} className="faq-card">
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
