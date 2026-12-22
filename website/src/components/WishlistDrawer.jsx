import { CloseIcon } from './Icons'

export function WishlistDrawer({
  isOpen,
  items,
  onClose,
  onRemove,
  onMoveToBag,
  onInspect,
}) {
  if (!isOpen) return null

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Saved Pieces">
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <span className="eyebrow">Private Archive</span>
            <h2 className="drawer-title">Saved Pieces ({items.length})</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close saved pieces">
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', paddingTop: '4.5rem' }}>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.55rem',
                  margin: '0 0 0.65rem',
                }}
              >
                No pieces saved yet.
              </p>
              <p style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
                Tap the heart icon on any bracelet, chain, anklet, earring, or hair clip to curate your personal collection.
              </p>
            </div>
          ) : (
            items.map((product) => (
              <div key={product.id} className="cart-item">
                <img
                  src={product.image}
                  alt={product.name}
                  className="cart-item-img"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    onClose()
                    onInspect(product)
                  }}
                />
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <h3 className="cart-item-title">{product.name}</h3>
                    <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="cart-item-meta">{product.subtitle}</div>
                  <div className="cart-item-actions">
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '0.45rem 0.9rem', fontSize: '0.68rem' }}
                      onClick={() => {
                        onMoveToBag(
                          product,
                          product.sizes[0],
                          product.colors[0]?.name || 'Signature'
                        )
                      }}
                    >
                      Add to Bag
                    </button>
                    <button
                      type="button"
                      className="text-link-muted"
                      onClick={() => onRemove(product)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  )
}
