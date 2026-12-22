import { useCallback, useEffect, useMemo, useState } from 'react'
import { Route, Routes, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AtelierStory } from './components/AtelierStory'
import { BoutiqueIntro } from './components/BoutiqueIntro'
import { CartDrawer } from './components/CartDrawer'
import { CatalogSection } from './components/CatalogSection'
import { CategoryEditorial } from './components/CategoryEditorial'
import { CheckoutModal } from './components/CheckoutModal'
import { Footer } from './components/Footer'
import { HeroSection } from './components/HeroSection'
import { CheckIcon } from './components/Icons'
import { Navbar } from './components/Navbar'
import { ProductModal } from './components/ProductModal'
import { ProtectedRoute } from './components/ProtectedRoute'
import { SeoManager } from './components/SeoManager'
import { StoreFaqSection } from './components/StoreFaqSection'
import { WishlistDrawer } from './components/WishlistDrawer'
import { useAuth } from './context/useAuth'
import { INITIAL_PRODUCTS, INITIAL_SITE_MEDIA } from './data/initialStoreData'
import { AddressesPage } from './pages/AddressesPage'
import { LoginPage } from './pages/LoginPage'
import { OrdersPage } from './pages/OrdersPage'
import { ProfilePage } from './pages/ProfilePage'
import { ShopPage } from './pages/ShopPage'
import { apiFetch, subscribeStoreEvents } from './utils/api'
import { useScrollReveal } from './utils/useScrollReveal'

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [products, setProducts] = useState(INITIAL_PRODUCTS)
  const [siteMedia, setSiteMedia] = useState(INITIAL_SITE_MEDIA)
  const [storeConfig, setStoreConfig] = useState({
    whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210',
    complimentaryShippingThreshold: 450,
    standardShippingFee: 25,
  })
  const [loading, setLoading] = useState(false)
  const [catalogError, setCatalogError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')

  const [rawCart, setRawCart] = useState(() => {
    const saved = readStorage('maison_selene_bag', [])
    return Array.isArray(saved) ? saved : []
  })
  const [wishlistIds, setWishlistIds] = useState(() => {
    const saved = readStorage('maison_selene_wishlist', [])
    return Array.isArray(saved) ? saved : []
  })

  const [cartOpen, setCartOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [inspectedProduct, setInspectedProduct] = useState(null)
  const [inspectedColor, setInspectedColor] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    let active = true
    async function loadStoreData() {
      setCatalogError('')
      try {
        const [productsRes, mediaRes, configRes] = await Promise.all([
          apiFetch('/api/products'),
          apiFetch('/api/media').catch(() => ({ media: {} })),
          apiFetch('/api/config').catch(() => null),
        ])

        if (!active) return
        if (Array.isArray(productsRes.products) && productsRes.products.length > 0) {
          setProducts(productsRes.products)
        }
        if (mediaRes?.media && Object.keys(mediaRes.media).length > 0) {
          setSiteMedia((prev) => ({ ...prev, ...mediaRes.media }))
        }
        if (configRes) {
          setStoreConfig((prev) => ({ ...prev, ...configRes }))
        }
      } catch (err) {
        if (active) {
          console.warn('Live boutique API unavailable, serving bundled catalog:', err.message)
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    loadStoreData()

    const unsubscribe = subscribeStoreEvents((eventType) => {
      if (!active) return
      if (eventType === 'catalog:updated') {
        apiFetch('/api/products')
          .then((res) => {
            if (active && Array.isArray(res.products)) setProducts(res.products)
          })
          .catch(() => {})
      } else if (eventType === 'media:updated') {
        apiFetch('/api/media')
          .then((res) => {
            if (active && res?.media) setSiteMedia(res.media)
          })
          .catch(() => {})
      } else if (eventType === 'settings:updated') {
        apiFetch('/api/config')
          .then((res) => {
            if (active && res) setStoreConfig((prev) => ({ ...prev, ...res }))
          })
          .catch(() => {})
      }
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    const stripped = rawCart.map(({ key, productId, name, price, size, color, quantity }) => ({
      key,
      productId,
      name,
      price,
      size,
      color,
      quantity,
    }))
    localStorage.setItem('maison_selene_bag', JSON.stringify(stripped))
  }, [rawCart])

  useEffect(() => {
    localStorage.setItem('maison_selene_wishlist', JSON.stringify(wishlistIds))
  }, [wishlistIds])

  const showToast = useCallback((msg) => {
    setToast(msg)
    window.clearTimeout(window.__boutiqueToastTimer)
    window.__boutiqueToastTimer = window.setTimeout(() => setToast(''), 3000)
  }, [])

  const cart = useMemo(() => {
    const byId = new Map(products.map((p) => [p.id, p]))
    return rawCart.map((item) => {
      const live = byId.get(item.productId)
      return {
        ...item,
        name: live?.name || item.name,
        price: live?.price ?? item.price,
        image: live?.image || '',
      }
    })
  }, [rawCart, products])

  // Front page shows 4 featured highlights; full catalog & filters live on /shop
  const featuredPreview = useMemo(() => {
    const featured = products.filter((p) => p.featured)
    return (featured.length >= 4 ? featured : products).slice(0, 4)
  }, [products])

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  )

  const handleToggleSave = (product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id)
      showToast(exists ? `Removed ${product.name} from saved` : `Saved ${product.name} to archive`)
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id]
    })
  }

  const handleAddToCart = (product, size, color, quantity = 1) => {
    const chosenSize = size || product.sizes[0] || 'One Size'
    const chosenColor = color || product.colors[0]?.name || 'Signature'
    const key = `${product.id}__${chosenSize}__${chosenColor}`

    setRawCart((prev) => {
      const existing = prev.find((item) => item.key === key)
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
            : item
        )
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          price: product.price,
          size: chosenSize,
          color: chosenColor,
          quantity,
        },
      ]
    })

    showToast(`Added ${product.name} (${chosenSize}) to bag`)
    setCartOpen(true)
  }

  const handleUpdateQty = (key, nextQty) => {
    if (nextQty <= 0) {
      setRawCart((prev) => prev.filter((item) => item.key !== key))
      return
    }
    setRawCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(10, nextQty) } : item
      )
    )
  }

  const handleRemoveItem = (key) => {
    setRawCart((prev) => prev.filter((item) => item.key !== key))
  }

  const handleProceedToCheckout = () => {
    setCartOpen(false)
    if (!isAuthenticated) {
      showToast('Please sign in or register with your Gmail, mobile & name to checkout')
      navigate('/login?redirect=checkout')
      return
    }
    setCheckoutOpen(true)
  }

  const handleOrderSuccess = () => {
    setRawCart([])
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  useScrollReveal(`${location.pathname}:${products.length}`)

  return (
    <div>
      {location.pathname === '/' && <BoutiqueIntro />}
      <SeoManager products={products} />
      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlistProducts.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <>
                {catalogError && (
                  <div className="container" style={{ paddingTop: '1.25rem' }}>
                    <div className="error-banner">
                      Unable to reach the boutique server ({catalogError}). Start the backend server to load catalog &amp; photos.
                    </div>
                  </div>
                )}

                <HeroSection
                  heroImage={siteMedia['hero-jewelry']}
                  featuredProduct={products[0]}
                  onExplore={() => navigate('/shop')}
                  onOpenFeatured={() => {
                    const featuredPiece = products[0]
                    if (featuredPiece) {
                      setInspectedProduct(featuredPiece)
                      setInspectedColor(featuredPiece.colors[0]?.name || null)
                    }
                  }}
                />

                <CategoryEditorial media={siteMedia} products={products} />

                <CatalogSection
                  products={featuredPreview}
                  totalCount={products.length}
                  loading={loading}
                  wishlistIds={wishlistIds}
                  onToggleSave={handleToggleSave}
                  onQuickAdd={handleAddToCart}
                  onOpenDetail={(product, color) => {
                    setInspectedProduct(product)
                    setInspectedColor(color)
                  }}
                />

                <AtelierStory
                  onExploreShop={() => navigate('/shop')}
                />

                <StoreFaqSection />
              </>
            }
          />

          <Route
            path="/shop"
            element={
              <ShopPage
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/bracelets"
            element={
              <ShopPage
                presetCategory="Bracelets & Cuffs"
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/bangles"
            element={
              <ShopPage
                presetCategory="Bracelets & Cuffs"
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/chains"
            element={
              <ShopPage
                presetCategory="Chains & Pendants"
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/necklaces"
            element={
              <ShopPage
                presetCategory="Chains & Pendants"
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/rings"
            element={
              <ShopPage
                presetCategory="Rings & Anklets"
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/anklets"
            element={
              <ShopPage
                presetCategory="Rings & Anklets"
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/hair-accessories"
            element={
              <ShopPage
                presetCategory="Hair Accessories"
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/earrings"
            element={
              <ShopPage
                presetCategory="Earrings"
                products={products}
                loading={loading}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleSave={handleToggleSave}
                onQuickAdd={handleAddToCart}
                onOpenDetail={(product, color) => {
                  setInspectedProduct(product)
                  setInspectedColor(color)
                }}
              />
            }
          />

          <Route
            path="/login"
            element={
              <LoginPage
                onShowToast={showToast}
                onTriggerCheckout={() => {
                  window.setTimeout(() => setCheckoutOpen(true), 80)
                }}
              />
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage onShowToast={showToast} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/addresses"
            element={
              <ProtectedRoute>
                <AddressesPage onShowToast={showToast} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <OrdersPage storeConfig={storeConfig} />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      {inspectedProduct && (
        <ProductModal
          product={inspectedProduct}
          initialColor={inspectedColor}
          isSaved={wishlistIds.includes(inspectedProduct.id)}
          onClose={() => setInspectedProduct(null)}
          onToggleSave={handleToggleSave}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleProceedToCheckout}
      />

      <WishlistDrawer
        isOpen={wishlistOpen}
        items={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onRemove={handleToggleSave}
        onMoveToBag={(product, size, color) => {
          setWishlistOpen(false)
          handleAddToCart(product, size, color, 1)
        }}
        onInspect={(product) => {
          setInspectedProduct(product)
          setInspectedColor(product.colors[0]?.name || null)
        }}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        items={cart}
        storeConfig={storeConfig}
        onClose={() => setCheckoutOpen(false)}
        onOrderSuccess={handleOrderSuccess}
      />

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          <CheckIcon size={15} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
