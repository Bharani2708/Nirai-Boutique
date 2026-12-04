import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { apiFetch } from '../utils/api'
import { buildWhatsAppOrderUrl } from '../utils/whatsapp'
import { CheckIcon, CloseIcon, MapPinIcon, PackageIcon, SparklesIcon, WhatsAppIcon } from './Icons'

function getInitialCheckoutState(user) {
  const addresses = user?.addresses || []
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0]

  if (defaultAddr) {
    return {
      selectedAddressId: defaultAddr.id,
      form: {
        fullName: defaultAddr.fullName || user?.name || '',
        email: user?.email || '',
        mobile: defaultAddr.mobile || user?.mobile || '',
        addressLine1: defaultAddr.addressLine1 || '',
        addressLine2: defaultAddr.addressLine2 || '',
        city: defaultAddr.city || '',
        state: defaultAddr.state || '',
        postalCode: defaultAddr.postalCode || '',
        country: defaultAddr.country || 'India',
        giftNote: '',
        saveAddress: false,
        addressLabel: 'Home',
      },
    }
  }

  return {
    selectedAddressId: 'new',
    form: {
      fullName: user?.name || '',
      email: user?.email || '',
      mobile: user?.mobile || '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      giftNote: '',
      saveAddress: true,
      addressLabel: 'Home',
    },
  }
}

function CheckoutModalInner({
  items,
  promoCode = '',
  discountRate = 0,
  storeConfig,
  onClose,
  onOrderSuccess,
}) {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()

  const [initialState] = useState(() => getInitialCheckoutState(user))
  const [selectedAddressId, setSelectedAddressId] = useState(initialState.selectedAddressId)
  const [form, setForm] = useState(initialState.form)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)
  const [whatsappNumber, setWhatsappNumber] = useState(storeConfig?.whatsappNumber || '')

  const shippingThreshold = storeConfig?.complimentaryShippingThreshold ?? 450
  const standardShippingFee = storeConfig?.standardShippingFee ?? 25

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const discount = Math.round(subtotal * discountRate)
  const discountedSubtotal = subtotal - discount
  const shipping = discountedSubtotal >= shippingThreshold ? 0 : standardShippingFee
  const total = discountedSubtotal + shipping

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id)
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      email: user?.email || prev.email,
      mobile: addr.mobile,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || '',
      city: addr.city,
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      country: addr.country || 'India',
      saveAddress: false,
    }))
  }

  const handleUseNewAddress = () => {
    setSelectedAddressId('new')
    setForm((prev) => ({
      ...prev,
      fullName: user?.name || '',
      email: user?.email || '',
      mobile: user?.mobile || '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'India',
      saveAddress: true,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const data = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer: {
            fullName: form.fullName,
            email: form.email,
            mobile: form.mobile,
            addressLine1: form.addressLine1,
            addressLine2: form.addressLine2,
            city: form.city,
            state: form.state,
            postalCode: form.postalCode,
            country: form.country,
          },
          giftNote: form.giftNote,
          promoCode,
          saveAddress: selectedAddressId === 'new' && form.saveAddress,
          addressLabel: form.addressLabel,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
          })),
        }),
      })

      setConfirmedOrder(data.order)
      setWhatsappNumber(data.whatsappNumber || storeConfig?.whatsappNumber || '')
      onOrderSuccess()
      await refreshUser()
    } catch (err) {
      setError(err.message || 'Could not place order. Please ensure backend is running.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSendWhatsApp = async () => {
    if (!confirmedOrder) return
    const waUrl = buildWhatsAppOrderUrl(confirmedOrder, whatsappNumber)
    window.open(waUrl, '_blank', 'noopener,noreferrer')
    try {
      await apiFetch(`/api/orders/${confirmedOrder.orderNumber}/whatsapp-shared`, {
        method: 'PATCH',
      })
    } catch {
      // Non-blocking
    }
  }

  return (
    <div className="backdrop modal-center" onClick={onClose} role="dialog" aria-modal="true">
      <div className="checkout-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close checkout"
        >
          <CloseIcon size={18} />
        </button>

        {confirmedOrder ? (
          <div className="order-confirmation-box">
            <div className="confirmation-seal">
              <CheckIcon size={28} />
            </div>

            <div className="confirm-status-pill">
              <SparklesIcon size={13} />
              <span>Order Recorded · Pending Verification</span>
            </div>

            <h2 className="confirm-title">
              Thank You, {confirmedOrder.customer.fullName.split(' ')[0]}!
            </h2>

            <p className="confirm-subtitle">
              Your order is saved to your <strong>Vetrii Boutique</strong> account. Send your order
              details on <strong>WhatsApp</strong> below for quick verification and parcel dispatch.
            </p>

            <div className="confirm-dossier-card">
              <div className="confirm-dossier-row">
                <div>
                  <span className="eyebrow">Order Reference</span>
                  <div className="confirm-order-number">{confirmedOrder.orderNumber}</div>
                </div>
                <span className="confirm-badge-pending">{confirmedOrder.status}</span>
              </div>

              <div className="confirm-dossier-divider" />

              <div className="confirm-dossier-row">
                <span style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
                  {(confirmedOrder.items || []).reduce((s, it) => s + (it.quantity || 1), 0)} piece(s) ·{' '}
                  {confirmedOrder.customer.city}
                </span>
                <span className="confirm-total-amount">
                  ₹{confirmedOrder.pricing.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="confirm-actions">
              <button type="button" className="btn-whatsapp" onClick={handleSendWhatsApp}>
                <WhatsAppIcon size={17} />
                Send Order Details on WhatsApp
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  onClose()
                  navigate('/orders')
                }}
              >
                <PackageIcon size={16} />
                Track Order &amp; History
              </button>
            </div>
          </div>
        ) : (
          <>
            <span className="eyebrow">Private Client Checkout · No Online Payment</span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.05rem',
                fontWeight: 400,
                margin: '0.35rem 0 0',
              }}
            >
              Delivery Details &amp; WhatsApp Dispatch
            </h2>

            {user?.addresses?.length > 0 && (
              <div style={{ marginTop: '1.25rem' }}>
                <span className="eyebrow" style={{ display: 'block', marginBottom: '0.6rem' }}>
                  Choose Saved Address
                </span>
                <div className="saved-address-picker">
                  {user.addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      className={`saved-addr-chip ${selectedAddressId === addr.id ? 'active' : ''}`}
                      onClick={() => handleSelectSavedAddress(addr)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, fontSize: '0.78rem' }}>
                        <MapPinIcon size={14} />
                        <span>{addr.label}</span>
                        {addr.isDefault && <span className="badge-soft">Default</span>}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '0.25rem' }}>
                        {addr.fullName} · {addr.city}
                      </div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                        {addr.addressLine1}
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`saved-addr-chip ${selectedAddressId === 'new' ? 'active' : ''}`}
                    onClick={handleUseNewAddress}
                  >
                    <div style={{ fontWeight: 600, fontSize: '0.78rem' }}>+ Use New Address</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>
                      Enter another delivery location
                    </div>
                  </button>
                </div>
              </div>
            )}

            <div className="checkout-grid">
              <form className="form-grid" onSubmit={handleSubmit}>
                <div className="form-field full">
                  <label htmlFor="chk-name">Full Name *</label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="chk-email">Gmail / Email ID *</label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="chk-mobile">Mobile / WhatsApp Number *</label>
                  <input
                    id="chk-mobile"
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  />
                </div>

                <div className="form-field full">
                  <label htmlFor="chk-address">Street Address *</label>
                  <input
                    id="chk-address"
                    type="text"
                    required
                    placeholder="House / Flat No., Street, Area"
                    value={form.addressLine1}
                    onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                  />
                </div>

                <div className="form-field full">
                  <label htmlFor="chk-address2">Landmark / Apartment (Optional)</label>
                  <input
                    id="chk-address2"
                    type="text"
                    placeholder="Near landmark, floor, building"
                    value={form.addressLine2}
                    onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="chk-city">City *</label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="chk-state">State / Province</label>
                  <input
                    id="chk-state"
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="chk-postal">Postal / PIN Code</label>
                  <input
                    id="chk-postal"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="chk-country">Country</label>
                  <input
                    id="chk-country"
                    type="text"
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                  />
                </div>

                {selectedAddressId === 'new' && (
                  <div className="form-field full" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textTransform: 'none', letterSpacing: 0, fontSize: '0.84rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={form.saveAddress}
                        onChange={(e) => setForm({ ...form, saveAddress: e.target.checked })}
                      />
                      Save this address to my account
                    </label>
                    {form.saveAddress && (
                      <input
                        type="text"
                        placeholder="Label (Home, Studio)"
                        value={form.addressLabel}
                        onChange={(e) => setForm({ ...form, addressLabel: e.target.value })}
                        style={{ maxWidth: 180, padding: '0.45rem 0.7rem' }}
                      />
                    )}
                  </div>
                )}

                <div className="form-field full">
                  <label htmlFor="chk-note">Complimentary Handwritten Linen Card (Optional)</label>
                  <textarea
                    id="chk-note"
                    rows={2}
                    placeholder="Add a personal message or parcel instruction…"
                    value={form.giftNote}
                    onChange={(e) => setForm({ ...form, giftNote: e.target.value })}
                  />
                </div>

                {error && (
                  <div
                    className="form-field full"
                    style={{ color: '#9E2A2B', fontSize: '0.84rem' }}
                  >
                    {error}
                  </div>
                )}

                <div className="form-field full" style={{ marginTop: '0.4rem' }}>
                  <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting
                      ? 'Submitting Order…'
                      : `Place Order & Continue to WhatsApp · ₹${total.toLocaleString('en-IN')}`}
                  </button>
                </div>
              </form>

              <div className="checkout-summary-box">
                <span className="eyebrow">Order Dossier</span>
                <div style={{ marginTop: '1rem', display: 'grid', gap: '0.85rem' }}>
                  {items.map((item) => (
                    <div
                      key={item.key}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        fontSize: '0.85rem',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 500 }}>{item.name}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                          {item.color} · {item.size} × {item.quantity}
                        </div>
                      </div>
                      <span>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border-hairline)',
                    marginTop: '1.15rem',
                    paddingTop: '1rem',
                  }}
                >
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  {discount > 0 && (
                    <div className="summary-row" style={{ color: 'var(--accent-bronze-dark)' }}>
                      <span>Privilege ({promoCode})</span>
                      <span>−₹{discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>Courier</span>
                    <span>{shipping === 0 ? 'Complimentary' : `₹${shipping}`}</span>
                  </div>
                  <div className="summary-row total" style={{ marginBottom: '0.75rem' }}>
                    <span>Order Total</span>
                    <span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--ink-muted)', lineHeight: 1.5 }}>
                    No online payment is charged here. After placing the order, send your details
                    via WhatsApp and track parcel dispatch &amp; transport bill in your Orders page.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export function CheckoutModal(props) {
  if (!props.isOpen) return null
  return <CheckoutModalInner {...props} />
}
