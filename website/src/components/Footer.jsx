import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-compact-top">
          <div>
            <h3 className="footer-brand">Vetrii Boutique</h3>
            <p className="footer-desc">
              Handcrafted Indian fine jewellery · WhatsApp ordering &amp; parcel dispatch.
            </p>
          </div>

          <nav className="footer-inline-links" aria-label="Footer Navigation">
            <Link to="/shop">Shop All</Link>
            <Link to="/profile">Profile</Link>
            <Link to="/addresses">Addresses</Link>
            <Link to="/orders">Orders</Link>
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Vetrii Boutique · Handcrafted in India.</span>
          <span>WhatsApp Concierge · Pan-India Parcel</span>
        </div>
      </div>
    </footer>
  )
}
