import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CloseIcon, DiamondIcon, SearchIcon, SparklesIcon } from '../components/Icons'
import { ProductCard } from '../components/ProductCard'

const CATEGORY_PATHS = {
  All: '/shop',
  'Bracelets & Cuffs': '/bracelets',
  'Chains & Pendants': '/chains',
  'Rings & Anklets': '/rings',
  'Earrings & Hair Clips': '/earrings',
  'Hair Accessories': '/hair-accessories',
}

const CATEGORY_ALIASES = {
  'Bangles & Bracelets': 'Bracelets & Cuffs',
  Necklaces: 'Chains & Pendants',
  Rings: 'Rings & Anklets',
  Anklets: 'Rings & Anklets',
  Earrings: 'Earrings & Hair Clips',
}

const CATEGORY_MATCHERS = {
  'Bracelets & Cuffs': ['Bracelets & Cuffs', 'Bangles & Bracelets'],
  'Chains & Pendants': ['Chains & Pendants', 'Necklaces'],
  'Rings & Anklets': ['Rings & Anklets', 'Rings', 'Anklets'],
  'Earrings & Hair Clips': ['Earrings & Hair Clips', 'Earrings', 'Hair Accessories'],
  'Hair Accessories': ['Hair Accessories'],
}

const PRICE_BUCKETS = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-250', label: 'Under ₹250', min: 0, max: 249 },
  { id: '250-500', label: '₹250 – ₹500', min: 250, max: 500 },
  { id: 'above-500', label: 'Above ₹500', min: 501, max: Infinity },
]

const CATEGORIES = [
  'All',
  'Bracelets & Cuffs',
  'Chains & Pendants',
  'Rings & Anklets',
  'Earrings & Hair Clips',
  'Hair Accessories',
]

export function ShopPage({
  presetCategory = '',
  products,
  loading,
  searchQuery,
  onSearchChange,
  wishlistIds,
  onToggleSave,
  onQuickAdd,
  onOpenDetail,
}) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = presetCategory || searchParams.get('category') || 'All'
  const activeCategory = CATEGORY_ALIASES[rawCategory] || rawCategory
  const urlSearchQuery = searchParams.get('q') || ''
  const lastUrlQueryRef = useRef('')

  useEffect(() => {
    if (urlSearchQuery !== lastUrlQueryRef.current) {
      lastUrlQueryRef.current = urlSearchQuery
      if (urlSearchQuery) {
        onSearchChange(urlSearchQuery)
      }
    }
  }, [urlSearchQuery, onSearchChange])

  const [priceBucket, setPriceBucket] = useState('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [selectedColors, setSelectedColors] = useState([])
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortOrder, setSortOrder] = useState('featured')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const setCategory = (cat) => {
    const targetPath = CATEGORY_PATHS[cat] || '/shop'
    const next = new URLSearchParams(searchParams)
    next.delete('category')
    const qs = next.toString()
    navigate(qs ? `${targetPath}?${qs}` : targetPath)
  }

  const allColors = useMemo(() => {
    const map = new Map()
    products.forEach((p) => {
      ;(p.colors || []).forEach((c) => {
        if (c.name && !map.has(c.name)) {
          map.set(c.name, c.hex || '#D4B06A')
        }
      })
    })
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }))
  }, [products])

  const categoryCounts = useMemo(() => {
    const counts = { All: products.length }
    CATEGORIES.slice(1).forEach((c) => {
      const allowed = CATEGORY_MATCHERS[c] || [c]
      counts[c] = products.filter((p) => allowed.includes(p.category)).length
    })
    return counts
  }, [products])

  const toggleColor = (colorName) => {
    setSelectedColors((prev) =>
      prev.includes(colorName) ? prev.filter((c) => c !== colorName) : [...prev, colorName]
    )
  }

  const clearSearch = () => {
    onSearchChange('')
    if (searchParams.has('q')) {
      const next = new URLSearchParams(searchParams)
      next.delete('q')
      setSearchParams(next)
    }
  }

  const clearAllFilters = () => {
    navigate('/shop')
    onSearchChange('')
    setPriceBucket('all')
    setMinPrice('')
    setMaxPrice('')
    setSelectedColors([])
    setInStockOnly(false)
    setSortOrder('featured')
  }

  const filteredProducts = useMemo(() => {
    let list = [...products]

    if (activeCategory !== 'All') {
      const allowed = CATEGORY_MATCHERS[activeCategory] || [activeCategory]
      list = list.filter((p) => allowed.includes(p.category))
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
      )
    }

    const bucket = PRICE_BUCKETS.find((b) => b.id === priceBucket)
    if (bucket && bucket.id !== 'all') {
      list = list.filter((p) => p.price >= bucket.min && p.price <= bucket.max)
    }

    if (minPrice !== '') {
      list = list.filter((p) => p.price >= Number(minPrice))
    }
    if (maxPrice !== '') {
      list = list.filter((p) => p.price <= Number(maxPrice))
    }

    if (selectedColors.length > 0) {
      list = list.filter((p) =>
        (p.colors || []).some((c) => selectedColors.includes(c.name))
      )
    }

    if (inStockOnly) {
      list = list.filter((p) => (p.stock ?? 1) > 0)
    }

    if (sortOrder === 'price-asc') {
      list.sort((a, b) => a.price - b.price)
    } else if (sortOrder === 'price-desc') {
      list.sort((a, b) => b.price - a.price)
    } else if (sortOrder === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name))
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured))
    }

    return list
  }, [
    products,
    activeCategory,
    searchQuery,
    priceBucket,
    minPrice,
    maxPrice,
    selectedColors,
    inStockOnly,
    sortOrder,
  ])

  const activeFilterCount =
    (activeCategory !== 'All' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (priceBucket !== 'all' || minPrice !== '' || maxPrice !== '' ? 1 : 0) +
    selectedColors.length +
    (inStockOnly ? 1 : 0)

  const hasActiveFilters = activeFilterCount > 0

  return (
    <section className="shop-shell">
      <div className="container">
        {/* Top Flipkart-style Search & Sort Bar */}
        <div className="shop-topbar-card">
          <h1 className="shop-page-heading">
            {activeCategory === 'All'
              ? 'All Fashion & Accessories'
              : `${activeCategory} — Nirai Boutique`}
          </h1>
          <div className="shop-search-row">
            <div className="shop-search-input-wrap">
              <SearchIcon size={18} />
              <input
                type="search"
                placeholder="Search anti-tarnish chains, bracelets, hair claws, anklets, rings, earrings…"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Search all boutique accessories"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="text-link-muted"
                  onClick={clearSearch}
                >
                  Clear
                </button>
              )}
            </div>

            <button
              type="button"
              className="btn-secondary shop-mobile-filter-btn"
              onClick={() => setMobileFiltersOpen((v) => !v)}
            >
              {mobileFiltersOpen
                ? 'Hide Filters'
                : activeFilterCount > 0
                  ? `Filters (${activeFilterCount})`
                  : 'Filters'}
            </button>
          </div>

          <div className="shop-sort-strip">
            <div className="shop-results-count">
              <SparklesIcon size={14} />
              <span>
                Showing <strong>{filteredProducts.length}</strong> of {products.length} pieces
                {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
              </span>
            </div>

            <div className="shop-sort-tabs" role="tablist" aria-label="Sort products">
              <span className="shop-sort-label">Sort By</span>
              {[
                { id: 'featured', label: 'Popularity' },
                { id: 'price-asc', label: 'Price -- Low to High' },
                { id: 'price-desc', label: 'Price -- High to Low' },
                { id: 'name-asc', label: 'Name A–Z' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={sortOrder === tab.id}
                  className={`shop-sort-tab ${sortOrder === tab.id ? 'active' : ''}`}
                  onClick={() => setSortOrder(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Flipkart-style 2-Column Sidebar + Products Grid */}
        <div className="shop-layout">
          {mobileFiltersOpen && (
            <div
              className="shop-filter-backdrop"
              onClick={() => setMobileFiltersOpen(false)}
              aria-hidden="true"
            />
          )}

          <aside className={`shop-filters-panel ${mobileFiltersOpen ? 'open' : ''}`} aria-label="Product Filters">
            <div className="shop-filter-head">
              <span style={{ fontWeight: 700, fontSize: '0.95rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <DiamondIcon size={15} /> Filters
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
                {hasActiveFilters && (
                  <button type="button" className="text-link-muted" onClick={clearAllFilters}>
                    Clear All
                  </button>
                )}
                <button
                  type="button"
                  className="shop-filter-close-btn"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                >
                  <CloseIcon size={17} />
                </button>
              </div>
            </div>

            {/* Category Filter */}
            <div className="shop-filter-group">
              <div className="shop-filter-title">Category</div>
              <div className="shop-filter-list">
                {CATEGORIES.map((cat) => (
                  <label key={cat} className="shop-filter-option">
                    <input
                      type="radio"
                      name="shop-category"
                      checked={activeCategory === cat}
                      onChange={() => setCategory(cat)}
                    />
                    <span style={{ flex: 1 }}>{cat}</span>
                    <span className="shop-filter-count">{categoryCounts[cat] ?? 0}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="shop-filter-group">
              <div className="shop-filter-title">Price (₹)</div>
              <div className="shop-filter-list">
                {PRICE_BUCKETS.map((b) => (
                  <label key={b.id} className="shop-filter-option">
                    <input
                      type="radio"
                      name="shop-price"
                      checked={priceBucket === b.id}
                      onChange={() => {
                        setPriceBucket(b.id)
                        setMinPrice('')
                        setMaxPrice('')
                      }}
                    />
                    <span>{b.label}</span>
                  </label>
                ))}
              </div>
              <div className="shop-price-custom">
                <input
                  type="number"
                  min={0}
                  placeholder="Min ₹"
                  value={minPrice}
                  onChange={(e) => {
                    setPriceBucket('all')
                    setMinPrice(e.target.value)
                  }}
                />
                <span>to</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Max ₹"
                  value={maxPrice}
                  onChange={(e) => {
                    setPriceBucket('all')
                    setMaxPrice(e.target.value)
                  }}
                />
              </div>
            </div>

            {/* Finish / Color Filter */}
            {allColors.length > 0 && (
              <div className="shop-filter-group">
                <div className="shop-filter-title">Finish &amp; Tone</div>
                <div className="shop-filter-list">
                  {allColors.map((col) => (
                    <label key={col.name} className="shop-filter-option">
                      <input
                        type="checkbox"
                        checked={selectedColors.includes(col.name)}
                        onChange={() => toggleColor(col.name)}
                      />
                      <span
                        className="swatch-dot"
                        style={{ backgroundColor: col.hex, width: 12, height: 12 }}
                      />
                      <span>{col.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Availability */}
            <div className="shop-filter-group" style={{ borderBottom: 'none', paddingBottom: 0, marginBottom: 0 }}>
              <div className="shop-filter-title">Availability</div>
              <label className="shop-filter-option">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                />
                <span>In Stock Only</span>
              </label>
            </div>

            <button
              type="button"
              className="btn-primary shop-mobile-apply-btn"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
            </button>
          </aside>

          {/* Right Product Results */}
          <div>
            {hasActiveFilters && (
              <div className="active-chips-bar">
                {activeCategory !== 'All' && (
                  <button type="button" className="active-chip" onClick={() => setCategory('All')}>
                    <span>Category: {activeCategory}</span>
                    <CloseIcon size={12} />
                  </button>
                )}
                {searchQuery.trim() && (
                  <button type="button" className="active-chip" onClick={clearSearch}>
                    <span>Search: &ldquo;{searchQuery.trim()}&rdquo;</span>
                    <CloseIcon size={12} />
                  </button>
                )}
                {priceBucket !== 'all' && (
                  <button type="button" className="active-chip" onClick={() => setPriceBucket('all')}>
                    <span>{PRICE_BUCKETS.find((b) => b.id === priceBucket)?.label}</span>
                    <CloseIcon size={12} />
                  </button>
                )}
                {(minPrice !== '' || maxPrice !== '') && (
                  <button
                    type="button"
                    className="active-chip"
                    onClick={() => {
                      setMinPrice('')
                      setMaxPrice('')
                    }}
                  >
                    <span>
                      ₹{minPrice || '0'} – ₹{maxPrice || 'Any'}
                    </span>
                    <CloseIcon size={12} />
                  </button>
                )}
                {selectedColors.map((c) => (
                  <button key={c} type="button" className="active-chip" onClick={() => toggleColor(c)}>
                    <span>{c}</span>
                    <CloseIcon size={12} />
                  </button>
                ))}
                {inStockOnly && (
                  <button type="button" className="active-chip" onClick={() => setInStockOnly(false)}>
                    <span>In Stock Only</span>
                    <CloseIcon size={12} />
                  </button>
                )}
              </div>
            )}

            {loading ? (
              <div className="shop-empty-card">Loading Nirai Boutique accessories…</div>
            ) : filteredProducts.length === 0 ? (
              <div className="shop-empty-card"> 
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', margin: '0 0 0.5rem' }}>
                  No matching accessories found.
                </p>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', marginBottom: '1.35rem' }}>
                  Try adjusting your search keywords, price range, or category filters.
                </p>
                <button type="button" className="btn-primary" onClick={clearAllFilters}>
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="shop-products-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSaved={wishlistIds.includes(product.id)}
                    onToggleSave={onToggleSave}
                    onQuickAdd={onQuickAdd}
                    onOpenDetail={onOpenDetail}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
