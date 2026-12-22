import { SparklesIcon } from './Icons'

const STORE_FAQS = [
  {
    q: 'What fashion & accessories does Nirai Boutique carry?',
    a: 'Nirai Boutique stocks anti-tarnish stainless steel pendant chains, clover & nail bracelets, minimalist rings, ankle chains (anklets), Korean ear studs & hoops, plus pastel floral hair claw clips, scrunchies, and pearl hairpins.',
  },
  {
    q: 'Are Nirai Boutique chains, bracelets, and rings anti-tarnish & waterproof?',
    a: 'Yes! Our stainless steel accessory range uses waterproof, sweat-proof 316L anti-tarnish finishes designed for comfortable everyday wear without losing shine.',
  },
  {
    q: 'How does WhatsApp ordering & Pan-India parcel delivery work?',
    a: 'Add your favourite accessories to your bag, submit checkout with your delivery address, and tap Send Order Details on WhatsApp. Once confirmed, we ship your parcel across India and upload your transport bill to your Orders page.',
  },
  {
    q: 'Do you offer Korean hair claws, clips, and multi-pair earring sets?',
    a: 'Yes — alongside bracelets, chains, rings, and anklets, we carry pastel butterfly & floral hair claw clips, satin scrunchies, bow clips, and 6-pair everyday crystal stud cards.',
  },
]

export function StoreFaqSection() {
  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '2rem' }} data-reveal>
          <div>
            <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <SparklesIcon size={13} /> Boutique Guide
            </span>
            <h2 id="faq-heading" className="section-title">
              Anti-Tarnish Care, Styling &amp; Delivery
            </h2>
          </div>
          <p className="section-subtitle">
            Everything you need to know about Nirai Boutique fashion accessories, hair clips,
            Pan-India parcel shipping, and WhatsApp orders.
          </p>
        </div>

        <div className="faq-grid">
          {STORE_FAQS.map((item, idx) => (
            <article
              key={item.q}
              className="faq-card"
              data-reveal
              style={{ '--reveal-delay': `${idx * 75}ms` }}
            >
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
