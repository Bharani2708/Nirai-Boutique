import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { apiFetch, subscribeCustomerOrderEvents } from '../utils/api'
import { buildWhatsAppOrderUrl } from '../utils/whatsapp'
import {
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  MapPinIcon,
  PackageIcon,
  UserIcon,
  WhatsAppIcon,
} from '../components/Icons'

const TRACKING_STEPS = ['Pending Verification', 'Verified', 'Packed', 'Dispatched']

function downloadBase64File(base64Data, fileName, mimeType) {
  const link = document.createElement('a')
  link.href = base64Data
  const ext = mimeType?.includes('pdf')
    ? 'pdf'
    : mimeType?.includes('png')
      ? 'png'
      : mimeType?.includes('webp')
        ? 'webp'
        : 'jpg'
  link.download = fileName?.includes('.') ? fileName : `${fileName || 'transport-bill'}.${ext}`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function OrdersPage({ storeConfig }) {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [selectedOrderNumber, setSelectedOrderNumber] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState(storeConfig?.whatsappNumber || '')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [previewBillOrder, setPreviewBillOrder] = useState(null)

  const fetchOrders = useCallback(async () => {
    const data = await apiFetch('/api/orders/my')
    setOrders(data.orders || [])
    if (data.whatsappNumber) setWhatsappNumber(data.whatsappNumber)
  }, [])

  useEffect(() => {
    let active = true

    const loadMyOrders = () => {
      apiFetch('/api/orders/my')
        .then((data) => {
          if (!active) return
          setOrders(data.orders || [])
          if (data.whatsappNumber) setWhatsappNumber(data.whatsappNumber)
        })
        .catch((err) => {
          if (active) setError(err.message)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    loadMyOrders()

    const unsubscribe = subscribeCustomerOrderEvents((eventType, payload) => {
      if (!active) return
      if (payload?.order) {
        setOrders((prev) => {
          const exists = prev.some((o) => o.orderNumber === payload.order.orderNumber)
          if (exists) {
            return prev.map((o) =>
              o.orderNumber === payload.order.orderNumber ? payload.order : o
            )
          }
          return eventType === 'order:created' ? [payload.order, ...prev] : prev
        })
        setPreviewBillOrder((prev) =>
          prev && prev.orderNumber === payload.order.orderNumber ? payload.order : prev
        )
      } else {
        loadMyOrders()
      }
    })

    const onVisible = () => {
      if (document.visibilityState === 'visible') loadMyOrders()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      active = false
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const handleRefresh = async () => {
    setLoading(true)
    setError('')
    try {
      await fetchOrders()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenWhatsApp = async (order) => {
    const url = buildWhatsAppOrderUrl(order, whatsappNumber)
    window.open(url, '_blank', 'noopener,noreferrer')
    try {
      await apiFetch(`/api/orders/${order.orderNumber}/whatsapp-shared`, { method: 'PATCH' })
    } catch {
      // Ignore non-critical tracking
    }
  }

  const selectedOrder = orders.find((o) => o.orderNumber === selectedOrderNumber) || null

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="eyebrow">Nirai Boutique · Client Account</span>
            <h1 className="page-title">Order History &amp; Live Tracking</h1>
            <p className="page-subtitle">
              {selectedOrder
                ? `Viewing full tracking and parcel details for ${selectedOrder.orderNumber}.`
                : 'Select any order below to view status updates, parcel tracking, and transport bill.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            {selectedOrder && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedOrderNumber('')}
              >
                ← Back to All Orders
              </button>
            )}
            <button type="button" className="btn-secondary" onClick={handleRefresh}>
              Refresh Status
            </button>
          </div>
        </div>

        <div className="account-nav-strip">
          <Link to="/profile" className="account-nav-pill">
            <UserIcon size={15} /> Profile
          </Link>
          <Link to="/addresses" className="account-nav-pill">
            <MapPinIcon size={15} /> Saved Addresses ({user?.addresses?.length || 0})
          </Link>
          <Link to="/orders" className="account-nav-pill active">
            <PackageIcon size={15} /> Order History &amp; Tracking
          </Link>
        </div>

        {loading ? (
          <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '4rem' }}>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', margin: 0 }}>
              Loading your orders…
            </p>
          </div>
        ) : error ? (
          <div className="panel-card error-banner">{error}</div>
        ) : orders.length === 0 ? (
          <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '4rem' }}>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', margin: '0 0 0.65rem' }}>
              You haven&apos;t placed an order yet.
            </p>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Explore our anti-tarnish accessories &amp; hair styling collection to place your first WhatsApp order.
            </p>
            <Link to="/" className="btn-primary">
              Explore Collection
            </Link>
          </div>
        ) : selectedOrder ? (
          (() => {
            const order = selectedOrder
            const isCancelled = order.status === 'Cancelled'
            const currentStepIdx = TRACKING_STEPS.indexOf(order.status)
            const hasBill = Boolean(order.transportBill?.base64Data)

            return (
              <article className="panel-card order-track-card">
                <div className="order-card-head">
                  <div>
                    <span className="eyebrow">Order Reference</span>
                    <h2 style={{ fontFamily: 'var(--font-sans)', fontSize: '1.35rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em', margin: '0.2rem 0 0.25rem' }}>
                      {order.orderNumber}
                    </h2>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      Placed on {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <span className={`status-pill status-${order.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {order.status}
                    </span>
                    <button
                      type="button"
                      className="btn-whatsapp btn-sm"
                      onClick={() => handleOpenWhatsApp(order)}
                    >
                      <WhatsAppIcon size={15} /> Send via WhatsApp
                    </button>
                  </div>
                </div>

                {isCancelled ? (
                  <div className="error-banner" style={{ marginBlock: '1.25rem' }}>
                    This order has been cancelled. Contact Nirai Boutique on WhatsApp if you need assistance.
                  </div>
                ) : (
                  <div className="tracking-stepper">
                    {TRACKING_STEPS.map((step, idx) => {
                      const completed = idx <= currentStepIdx
                      const active = idx === currentStepIdx
                      return (
                        <div
                          key={step}
                          className={`tracking-step ${completed ? 'completed' : ''} ${active ? 'current' : ''}`}
                        >
                          <div className="tracking-dot">
                            {completed ? <CheckIcon size={12} /> : idx + 1}
                          </div>
                          <div className="tracking-label">{step}</div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {(order.parcelDetails?.serviceName || order.parcelDetails?.trackingNumber || hasBill) && (
                  <div className="parcel-box">
                    <div style={{ display: 'grid', gap: '0.35rem' }}>
                      <span className="eyebrow">Parcel Service &amp; Transport Bill</span>
                      {order.parcelDetails?.serviceName && (
                        <div style={{ fontSize: '0.88rem' }}>
                          <strong>Parcel Service:</strong> {order.parcelDetails.serviceName}
                        </div>
                      )}
                      {order.parcelDetails?.trackingNumber && (
                        <div style={{ fontSize: '0.88rem' }}>
                          <strong>Tracking / LR No.:</strong> {order.parcelDetails.trackingNumber}
                        </div>
                      )}
                      {order.parcelDetails?.notes && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                          {order.parcelDetails.notes}
                        </div>
                      )}
                    </div>

                    {hasBill && (
                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ padding: '0.6rem 1rem', fontSize: '0.72rem' }}
                          onClick={() => setPreviewBillOrder(order)}
                        >
                          View Transport Bill
                        </button>
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ padding: '0.6rem 1rem', fontSize: '0.72rem' }}
                          onClick={() =>
                            downloadBase64File(
                              order.transportBill.base64Data,
                              order.transportBill.fileName || `${order.orderNumber}-transport-bill`,
                              order.transportBill.mimeType
                            )
                          }
                        >
                          <DownloadIcon size={14} /> Download Bill
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="order-detail-split">
                  <div>
                    <span className="eyebrow" style={{ display: 'block', marginBottom: '0.75rem' }}>
                      Ordered Pieces ({order.items?.length || 0})
                    </span>
                    <div style={{ display: 'grid', gap: '0.85rem' }}>
                      {(order.items || []).map((item, idx) => (
                        <div key={`${item.productId}-${idx}`} className="order-item-row">
                          {item.image && (
                            <img src={item.image} alt={item.name} className="order-item-thumb" />
                          )}
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 500, fontSize: '0.92rem' }}>{item.name}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                              {item.color} · {item.size} × {item.quantity}
                            </div>
                          </div>
                          <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>
                            ₹{Number(item.lineTotal || item.price * item.quantity).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="order-meta-box">
                    <span className="eyebrow">Shipping Address &amp; Summary</span>
                    <div style={{ fontSize: '0.85rem', marginTop: '0.65rem', lineHeight: 1.6, color: 'var(--ink-secondary)' }}>
                      <strong style={{ color: 'var(--ink-primary)' }}>{order.customer?.fullName}</strong>
                      <div>{order.customer?.email} · {order.customer?.mobile}</div>
                      <div>
                        {[
                          order.customer?.addressLine1,
                          order.customer?.addressLine2,
                          order.customer?.city,
                          order.customer?.state,
                          order.customer?.postalCode,
                          order.customer?.country,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-hairline)', marginTop: '0.9rem', paddingTop: '0.85rem' }}>
                      <div className="summary-row">
                        <span>Subtotal</span>
                        <span>₹{Number(order.pricing?.subtotal || 0).toLocaleString('en-IN')}</span>
                      </div>
                      {order.pricing?.discount > 0 && (
                        <div className="summary-row">
                          <span>Discount</span>
                          <span>−₹{Number(order.pricing.discount).toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      <div className="summary-row">
                        <span>Courier</span>
                        <span>{order.pricing?.shipping === 0 ? 'Complimentary' : `₹${order.pricing?.shipping}`}</span>
                      </div>
                      <div className="summary-row total" style={{ marginBottom: 0 }}>
                        <span>Total</span>
                        <span>₹{Number(order.pricing?.total || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {order.statusHistory?.length > 0 && (
                      <div style={{ borderTop: '1px solid var(--border-hairline)', marginTop: '1rem', paddingTop: '0.85rem' }}>
                        <span className="eyebrow" style={{ display: 'block', marginBottom: '0.5rem' }}>
                          Tracking Updates
                        </span>
                        <ul className="timeline-list">
                          {[...order.statusHistory].reverse().map((h, i) => (
                            <li key={i}>
                              <strong>{h.status}</strong> — {h.note}
                              <div className="timeline-date">
                                {new Date(h.updatedAt).toLocaleString()}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            )
          })()
        ) : (
          <div className="orders-list-stack">
            {orders.map((order) => {
              const firstItem = order.items?.[0]
              const totalCount = (order.items || []).reduce((s, it) => s + (it.quantity || 1), 0)
              const hasBill = Boolean(order.transportBill?.base64Data)

              return (
                <button
                  key={order.orderNumber}
                  type="button"
                  className="panel-card order-list-row-card"
                  onClick={() => setSelectedOrderNumber(order.orderNumber)}
                >
                  <div className="order-list-row-left">
                    {firstItem?.image && (
                      <img src={firstItem.image} alt={firstItem.name} className="order-list-row-thumb" />
                    )}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '1.05rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
                          {order.orderNumber}
                        </span>
                        <span className={`status-pill status-${order.status.toLowerCase().replace(/\s+/g, '-')}`}>
                          {order.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: '0.25rem' }}>
                        {firstItem?.name}
                        {order.items?.length > 1 ? ` + ${order.items.length - 1} more` : ''} · {totalCount}{' '}
                        {totalCount === 1 ? 'item' : 'items'}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                        {hasBill ? ' · Transport Bill Ready' : ''}
                      </div>
                    </div>
                  </div>

                  <div className="order-list-row-right">
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--jewel-emerald)' }}>
                        ₹{Number(order.pricing?.total || 0).toLocaleString('en-IN')}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--accent-bronze)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.25rem' }}>
                        View Details <ArrowRightIcon size={13} />
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {previewBillOrder && previewBillOrder.transportBill?.base64Data && (
        <div
          className="backdrop modal-center"
          onClick={() => setPreviewBillOrder(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="bill-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
              <div>
                <span className="eyebrow">Transport Bill · {previewBillOrder.orderNumber}</span>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: '0.2rem 0 0' }}>
                  {previewBillOrder.transportBill.fileName || 'Parcel Receipt'}
                </h3>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '0.6rem 1.1rem', fontSize: '0.72rem' }}
                  onClick={() =>
                    downloadBase64File(
                      previewBillOrder.transportBill.base64Data,
                      previewBillOrder.transportBill.fileName || `${previewBillOrder.orderNumber}-transport-bill`,
                      previewBillOrder.transportBill.mimeType
                    )
                  }
                >
                  <DownloadIcon size={14} /> Download
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '0.6rem 1rem', fontSize: '0.72rem' }}
                  onClick={() => setPreviewBillOrder(null)}
                >
                  Close
                </button>
              </div>
            </div>

            <div className="bill-preview-frame">
              {previewBillOrder.transportBill.mimeType?.includes('pdf') ? (
                <iframe
                  title="Transport Bill PDF"
                  src={previewBillOrder.transportBill.base64Data}
                  style={{ width: '100%', height: '70vh', border: 'none' }}
                />
              ) : (
                <img
                  src={previewBillOrder.transportBill.base64Data}
                  alt={`Transport bill for ${previewBillOrder.orderNumber}`}
                  style={{ maxHeight: '72vh', width: 'auto', margin: '0 auto' }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
