import { useNavigate } from 'react-router-dom'
import { ArrowRightIcon, DiamondIcon, SparklesIcon } from './Icons'
import { ProductCard } from './ProductCard'

export function CatalogSection({
  products,
  totalCount,
  loading,
  wishlistIds,
  onToggleSave,
  onQuickAdd,
  onOpenDetail,
}) {
  const navigate = useNavigate()

  return (
    <section id="catalog" className="catalog-section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: '2.25rem' }} data-reveal>
          <div>
            <span className="eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <SparklesIcon size={13} /> Trending Picks
            </span>
            <h2 className="section-title">Featured Fashion &amp; Accessories</h2>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate('/shop')}
          >
            <DiamondIcon size={15} />
            View All Accessories ({totalCount})
            <ArrowRightIcon size={15} />
          </button>
        </div>

        {loading ? (
          <div
            style={{
              paddingBlock: '4rem',
              textAlign: 'center',
              color: 'var(--ink-muted)',
              fontFamily: 'var(--font-serif)',
              fontSize: '1.35rem',
            }}
          >
            Loading boutique accessories…
          </div>
        ) : (
          <>
            <div className="products-grid" data-reveal>
              {products.map((product) => (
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

            <div style={{ textAlign: 'center', marginTop: '2.75rem' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate('/shop')}
              >
                Explore All {totalCount} Designs &amp; Filters <ArrowRightIcon size={15} />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
