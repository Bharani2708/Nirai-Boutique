import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-compact-top">
          <div className="footer-brand-wrap">
            <img
              src="/images/nirai-logo.jpg"
              alt="Nirai Boutique official emblem logo"
              className="footer-logo-img"
              loading="lazy"
            />
            <div>
              <h3 className="footer-brand">Nirai Boutique</h3>
              <p className="footer-desc">
                Fashion &amp; Accessories · Anti-tarnish chains, bracelets, hair clips &amp; WhatsApp dispatch.
              </p>
            </div>
          </div>

          <nav className="footer-inline-links" aria-label="Footer Navigation">
            <Link to="/shop">Shop All</Link>
            <Link to="/bracelets">Bracelets</Link>
            <Link to="/chains">Chains</Link>
            <Link to="/rings">Rings &amp; Anklets</Link>
            <Link to="/earrings">Earrings</Link>
            <Link to="/hair-accessories">Hair Clips</Link>
            <Link to="/orders">Orders</Link>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Nirai Boutique · Fashion &amp; Accessories.</span>
          <span>WhatsApp Concierge · Pan-India Parcel</span>
        </div>
      </div>
    </footer>
  )
}
