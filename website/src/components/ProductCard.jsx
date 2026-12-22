import { useState } from 'react'
import { BagIcon, HeartIcon, SparklesIcon } from './Icons'

export function ProductCard({
  product,
  isSaved,
  onToggleSave,
  onQuickAdd,
  onOpenDetail,
}) {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0)
  const activeColor = product.colors[selectedColorIdx]?.name || 'Signature'

  return (
    <article className="product-card">
      <div className="product-media">
        <img
          src={product.image}
          alt={`${product.name} — ${product.category} by Nirai Boutique`}
          loading="lazy"
          decoding="async"
          onClick={() => onOpenDetail(product, activeColor)}
        />

        {product.badge && (
          <span className="product-badge">
            <SparklesIcon size={10} /> {product.badge}
          </span>
        )}

        <button
          type="button"
          className={`wishlist-toggle ${isSaved ? 'saved' : ''}`}
          onClick={() => onToggleSave(product)}
          aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
        >
          <HeartIcon size={16} filled={isSaved} />
        </button>

        <div className="quick-add-tray">
          <div className="quick-add-label">
            <BagIcon size={11} /> Quick Add to Bag
          </div>
          <div className="quick-size-row">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                className="quick-size-btn"
                onClick={() => onQuickAdd(product, size, activeColor)}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="product-info">
        <div className="product-info-top">
          <button
            type="button"
            className="product-name"
            onClick={() => onOpenDetail(product, activeColor)}
          >
            {product.name}
          </button>
          <span className="product-price">₹{product.price.toLocaleString('en-IN')}</span>
        </div>

        <p className="product-subtitle" style={{ margin: 0 }}>
          {product.subtitle}
        </p>

        <div className="swatch-row">
          {product.colors.map((color, idx) => (
            <button
              key={color.name}
              type="button"
              className={`swatch-dot ${selectedColorIdx === idx ? 'selected' : ''}`}
              style={{ backgroundColor: color.hex }}
              title={color.name}
              aria-label={`Select color ${color.name}`}
              onClick={() => setSelectedColorIdx(idx)}
            />
          ))}
          <span className="swatch-name">{activeColor}</span>
        </div>

        <button
          type="button"
          className="mobile-card-cta"
          onClick={() => {
            if ((product.sizes || []).length <= 1) {
              onQuickAdd(product, product.sizes?.[0] || 'One Size', activeColor)
            } else {
              onOpenDetail(product, activeColor)
            }
          }}
        >
          <BagIcon size={13} />
          <span>{(product.sizes || []).length <= 1 ? 'Add to Bag' : 'Select Size'}</span>
        </button>
      </div>
    </article>
  )
}
