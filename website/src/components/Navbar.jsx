import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  ArrowRightIcon,
  BagIcon,
  CloseIcon,
  HeartIcon,
  MapPinIcon,
  MenuIcon,
  PackageIcon,
  SearchIcon,
  SparklesIcon,
  UserIcon,
} from './Icons'

const COLLECTION_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop All Accessories', to: '/shop' },
  { label: 'Bracelets & Cuffs', to: '/bracelets' },
  { label: 'Chains & Pendants', to: '/chains' },
  { label: 'Rings & Anklets', to: '/rings' },
  { label: 'Earrings & Studs', to: '/earrings' },
  { label: 'Hair Clips & Claws', to: '/hair-accessories' },
]

export function Navbar({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
}) {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileMenuOpen])

  const closeMenu = () => setMobileMenuOpen(false)

  return (
    <>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <div className="nav-left-group">
            <button
              type="button"
              className="nav-menu-trigger"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <MenuIcon size={20} />
            </button>

            <Link
              to="/"
              className="brand-wordmark"
              onClick={() => {
                closeMenu()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              <span className="brand-emblem">
                <img
                  src="/images/nirai-crest.jpg"
                  alt="Nirai Boutique logo"
                  className="brand-logo-img"
                />
              </span>
              <span className="brand-text">
                <span className="brand-wordmark-main">Nirai Boutique</span>
                <span className="brand-wordmark-sub">Fashion &amp; Accessories</span>
              </span>
            </Link>
          </div>

          <nav className="nav-right" aria-label="Main Navigation">
            <Link
              to="/shop"
              className={`nav-action-pill ${location.pathname === '/shop' ? 'active' : ''}`}
              aria-label="Search accessories"
            >
              <SearchIcon size={16} />
              <span className="nav-label-hide">Search</span>
            </Link>

            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              className={`nav-action-pill nav-desktop-only ${
                location.pathname === '/profile' ||
                location.pathname === '/addresses' ||
                location.pathname === '/login'
                  ? 'active'
                  : ''
              }`}
              aria-label={isAuthenticated ? 'Profile' : 'Sign In'}
            >
              <UserIcon size={16} />
              <span className="nav-label-hide">
                {isAuthenticated ? user?.name?.split(' ')[0] || 'Profile' : 'Profile'}
              </span>
            </Link>

            <Link
              to="/orders"
              className={`nav-action-pill nav-desktop-only ${location.pathname === '/orders' ? 'active' : ''}`}
              aria-label="Orders"
            >
              <PackageIcon size={16} />
              <span className="nav-label-hide">Orders</span>
            </Link>

            <button
              type="button"
              className="nav-action-pill nav-desktop-only"
              onClick={onOpenWishlist}
              aria-label={`Saved (${wishlistCount})`}
            >
              <HeartIcon size={16} filled={wishlistCount > 0} />
              <span className="nav-label-hide">Saved</span>
              {wishlistCount > 0 && <span className="count-pill">{wishlistCount}</span>}
            </button>

            <button
              type="button"
              className="nav-action-pill bag-pill"
              onClick={onOpenCart}
              aria-label={`Bag (${cartCount})`}
            >
              <BagIcon size={16} />
              <span className="nav-label-hide">Bag</span>
              <span className="count-pill count-pill-light">{cartCount}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile Navigation Side Panel */}
      {mobileMenuOpen && (
        <div
          className="backdrop mobile-nav-backdrop"
          onClick={closeMenu}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <aside className="mobile-side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-side-header">
              <div className="brand-wordmark">
                <span className="brand-emblem">
                  <img
                    src="/images/nirai-crest.jpg"
                    alt="Nirai Boutique logo"
                    className="brand-logo-img"
                  />
                </span>
                <span className="brand-text">
                  <span className="brand-wordmark-main" style={{ fontSize: '1.1rem' }}>
                    Nirai Boutique
                  </span>
                  <span className="brand-wordmark-sub">Fashion &amp; Accessories</span>
                </span>
              </div>
              <button
                type="button"
                className="mobile-side-close"
                onClick={closeMenu}
                aria-label="Close navigation menu"
              >
                <CloseIcon size={19} />
              </button>
            </div>

            <div className="mobile-side-body">
              <Link
                to={isAuthenticated ? '/profile' : '/login'}
                className="mobile-account-banner"
                onClick={closeMenu}
              >
                <div className="mobile-account-avatar">
                  <UserIcon size={18} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="mobile-account-title">
                    {isAuthenticated ? `Hi, ${user?.name || 'Guest'}` : 'Sign In or Register'}
                  </div>
                  <div className="mobile-account-sub">
                    {isAuthenticated
                      ? 'Manage profile, addresses & orders'
                      : 'Save addresses & track parcel bills'}
                  </div>
                </div>
                <ArrowRightIcon size={15} />
              </Link>

              <div className="mobile-side-section">
                <div className="mobile-side-label">Collections</div>
                <div className="mobile-side-links">
                  {COLLECTION_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`mobile-side-link ${location.pathname === item.to ? 'active' : ''}`}
                      onClick={closeMenu}
                    >
                      <span>{item.label}</span>
                      <ArrowRightIcon size={14} />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mobile-side-section">
                <div className="mobile-side-label">My Boutique</div>
                <div className="mobile-side-links">
                  <Link
                    to="/orders"
                    className={`mobile-side-link ${location.pathname === '/orders' ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <span className="mobile-side-link-icon">
                      <PackageIcon size={16} /> Order History &amp; Tracking
                    </span>
                    <ArrowRightIcon size={14} />
                  </Link>

                  <Link
                    to="/addresses"
                    className={`mobile-side-link ${location.pathname === '/addresses' ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <span className="mobile-side-link-icon">
                      <MapPinIcon size={16} /> Saved Addresses
                    </span>
                    <ArrowRightIcon size={14} />
                  </Link>

                  <button
                    type="button"
                    className="mobile-side-link"
                    onClick={() => {
                      closeMenu()
                      onOpenWishlist()
                    }}
                  >
                    <span className="mobile-side-link-icon">
                      <HeartIcon size={16} filled={wishlistCount > 0} /> Saved Pieces
                    </span>
                    {wishlistCount > 0 ? (
                      <span className="count-pill">{wishlistCount}</span>
                    ) : (
                      <ArrowRightIcon size={14} />
                    )}
                  </button>

                  <button
                    type="button"
                    className="mobile-side-link"
                    onClick={() => {
                      closeMenu()
                      onOpenCart()
                    }}
                  >
                    <span className="mobile-side-link-icon">
                      <BagIcon size={16} /> Shopping Bag
                    </span>
                    <span className="count-pill">{cartCount}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mobile-side-footer">
              <SparklesIcon size={14} />
              <span>Anti-Tarnish Pieces · Pan-India Parcel</span>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
