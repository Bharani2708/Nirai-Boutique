import { useEffect, useState } from 'react'
import { CloseIcon, HeartIcon, MinusIcon, PlusIcon } from './Icons'

export function ProductModal({
  product,
  initialColor,
  isSaved,
  onClose,
  onToggleSave,
  onAddToCart,
}) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0])
  const [selectedColor, setSelectedColor] = useState(
    initialColor || product.colors[0]?.name || 'Signature'
  )
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="backdrop modal-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="product-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close detail view"
        >
          <CloseIcon size={18} />
        </button>

        <div className="product-modal-media">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-modal-content">
          <span className="eyebrow">{product.category}</span>
          <h2 className="product-modal-title">{product.name}</h2>
          <div className="product-modal-price">₹{product.price.toLocaleString('en-IN')}</div>
          <p className="product-modal-desc">{product.description}</p>

          <div className="option-group">
            <span className="option-label">Colorway — {selectedColor}</span>
            <div className="swatch-row">
              {product.colors.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  className={`swatch-dot ${selectedColor === color.name ? 'selected' : ''}`}
                  style={{ width: 22, height: 22, backgroundColor: color.hex }}
                  title={color.name}
                  onClick={() => setSelectedColor(color.name)}
                />
              ))}
            </div>
          </div>

          <div className="option-group">
            <span className="option-label">Size</span>
            <div className="size-pills">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`size-pill ${selectedSize === size ? 'active' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="option-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="qty-stepper" style={{ height: 48 }}>
              <button
                type="button"
                style={{ width: 38, height: '100%' }}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <MinusIcon size={14} />
              </button>
              <span style={{ minWidth: 32 }}>{quantity}</span>
              <button
                type="button"
                style={{ width: 38, height: '100%' }}
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
              >
                <PlusIcon size={14} />
              </button>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ flex: 1, height: 48 }}
              onClick={() => {
                onAddToCart(product, selectedSize, selectedColor, quantity)
                onClose()
              }}
            >
              Add to Bag · ₹{(product.price * quantity).toLocaleString('en-IN')}
            </button>

            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '0 0.95rem', height: 48 }}
              onClick={() => onToggleSave(product)}
              aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              <HeartIcon size={18} filled={isSaved} />
            </button>
          </div>

          <div className="detail-specs">
            <div>
              <strong>Composition:</strong> {product.material}
            </div>
            <div>
              <strong>Provenance:</strong> {product.origin}
            </div>
            <div>
              <strong>Care:</strong> {product.care}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
