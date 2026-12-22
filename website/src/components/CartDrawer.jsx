import { ArrowRightIcon, CloseIcon, MinusIcon, PlusIcon } from './Icons'

const COMPLIMENTARY_SHIPPING_THRESHOLD = 450
const STANDARD_SHIPPING_FEE = 25

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}) {
  if (!isOpen) return null

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping =
    items.length === 0
      ? 0
      : subtotal >= COMPLIMENTARY_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE
  const total = subtotal + shipping

  const remainingForFreeShipping = Math.max(0, COMPLIMENTARY_SHIPPING_THRESHOLD - subtotal)
  const progressPct = Math.min(100, (subtotal / COMPLIMENTARY_SHIPPING_THRESHOLD) * 100)

  return (
    <div className="backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <span className="eyebrow">Your Selection</span>
            <h2 className="drawer-title">Shopping Bag ({items.reduce((s, i) => s + i.quantity, 0)})</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close bag">
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length > 0 && (
            <div className="shipping-progress-box">
              <div className="shipping-progress-text">
                {remainingForFreeShipping === 0
                  ? 'You have unlocked complimentary parcel dispatch.'
                  : `Add ₹${remainingForFreeShipping.toLocaleString('en-IN')} more for complimentary parcel dispatch.`}
              </div>
              <div className="shipping-progress-track">
                <div className="shipping-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}

          {items.length === 0 ? (
            <div style={{ textAlign: 'center', paddingTop: '4.5rem' }}>
              <p
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.55rem',
                  margin: '0 0 0.65rem',
                }}
              >
                Your shopping bag is currently empty.
              </p>
              <p style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem', marginBottom: '1.75rem' }}>
                Explore our anti-tarnish bracelets, pendant chains, rings, anklets, earrings, and hair claw clips.
              </p>
              <button type="button" className="btn-primary" onClick={onClose}>
                Continue Browsing
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-img" />
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <h3 className="cart-item-title">{item.name}</h3>
                    <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="cart-item-meta">
                    {item.color} · Size {item.size}
                  </div>
                  <div className="cart-item-actions">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <MinusIcon size={12} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <PlusIcon size={12} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="text-link-muted"
                      onClick={() => onRemoveItem(item.key)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="summary-row">
              <span>Courier Shipping</span>
              <span>{shipping === 0 ? 'Complimentary' : `₹${shipping}`}</span>
            </div>
            <div className="summary-row total">
              <span>Estimated Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={onCheckout}
            >
              Proceed to Checkout <ArrowRightIcon size={15} />
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
