import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  BagIcon,
  DiamondIcon,
  HeartIcon,
  PackageIcon,
  SearchIcon,
  UserIcon,
} from './Icons'

export function Navbar({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
}) {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link
          to="/"
          className="brand-wordmark"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        >
          <span className="brand-emblem">
            <DiamondIcon size={18} />
          </span>
          <span className="brand-text">
            <span className="brand-wordmark-main">Vetrii Boutique</span>
            <span className="brand-wordmark-sub">Indian Fine Jewellery</span>
          </span>
        </Link>

        <nav className="nav-right" aria-label="Main Navigation">
          <Link
            to="/shop"
            className={`nav-action-pill ${location.pathname === '/shop' ? 'active' : ''}`}
            aria-label="Search jewellery"
          >
            <SearchIcon size={16} />
            <span className="nav-label-hide">Search</span>
          </Link>

          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            className={`nav-action-pill ${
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
            className={`nav-action-pill ${location.pathname === '/orders' ? 'active' : ''}`}
            aria-label="Orders"
          >
            <PackageIcon size={16} />
            <span className="nav-label-hide">Orders</span>
          </Link>

          <button
            type="button"
            className="nav-action-pill"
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
  )
}
