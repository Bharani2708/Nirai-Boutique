import { useEffect, useState } from 'react'
import {
  CheckCircleIcon,
  ClockIcon,
  DownloadIcon,
  FileReceiptIcon,
  ProductsIcon,
  RefreshIcon,
  TrashIcon,
  TruckIcon,
  UploadIcon,
  XCircleIcon,
} from '../components/AdminIcons'
import {
  adminFetch,
  downloadBase64File,
  fileToBase64,
  subscribeAdminEvents,
} from '../utils/adminApi'

const STATUS_OPTIONS = [
  'Pending Verification',
  'Verified',
  'Packed',
  'Dispatched',
  'Cancelled',
]

function StatusIcon({ status, size = 15 }) {
  switch (status) {
    case 'Pending Verification':
      return <ClockIcon size={size} />
    case 'Verified':
      return <CheckCircleIcon size={size} />
    case 'Packed':
      return <ProductsIcon size={size} />
    case 'Dispatched':
      return <TruckIcon size={size} />
    case 'Cancelled':
      return <XCircleIcon size={size} />
    default:
      return <ClockIcon size={size} />
  }
}

function OrderDetailPanel({ selectedOrder, onOrderUpdated, onShowToast }) {
  const [nextStatus, setNextStatus] = useState(selectedOrder.status)
  const [statusNote, setStatusNote] = useState('')
  const [serviceName, setServiceName] = useState(selectedOrder.parcelDetails?.serviceName || '')
  const [trackingNumber, setTrackingNumber] = useState(selectedOrder.parcelDetails?.trackingNumber || '')
  const [parcelNotes, setParcelNotes] = useState(selectedOrder.parcelDetails?.notes || '')
  const [savingStatus, setSavingStatus] = useState(false)
  const [uploadingBill, setUploadingBill] = useState(false)

  const handleSaveStatusAndParcel = async (e) => {
    e.preventDefault()
    setSavingStatus(true)
    try {
      const res = await adminFetch(`/api/admin/orders/${selectedOrder.orderNumber}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          note: statusNote,
          serviceName,
          trackingNumber,
          parcelNotes,
        }),
      })
      onOrderUpdated(res.order)
      setStatusNote('')
      onShowToast?.(`Updated ${selectedOrder.orderNumber} to "${res.order.status}"`)
    } catch (err) {
      onShowToast?.(err.message)
    } finally {
      setSavingStatus(false)
    }
  }

  const handleQuickVerify = async () => {
    setSavingStatus(true)
    try {
      const res = await adminFetch(`/api/admin/orders/${selectedOrder.orderNumber}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: 'Verified',
          note: 'Order verified by admin after WhatsApp confirmation.',
        }),
      })
      setNextStatus(res.order.status)
      onOrderUpdated(res.order)
      onShowToast?.(`${selectedOrder.orderNumber} verified`)
    } catch (err) {
      onShowToast?.(err.message)
    } finally {
      setSavingStatus(false)
    }
  }

  const handleUploadBill = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingBill(true)
    try {
      const base64Data = await fileToBase64(file)
      const res = await adminFetch(`/api/admin/orders/${selectedOrder.orderNumber}/transport-bill`, {
        method: 'POST',
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data,
          serviceName,
          trackingNumber,
        }),
      })
      onOrderUpdated(res.order)
      onShowToast?.(`Transport bill photo uploaded for ${selectedOrder.orderNumber}`)
    } catch (err) {
      onShowToast?.(err.message)
    } finally {
      setUploadingBill(false)
      e.target.value = ''
    }
  }

  const handleDeleteBill = async () => {
    try {
      const res = await adminFetch(`/api/admin/orders/${selectedOrder.orderNumber}/transport-bill`, {
        method: 'DELETE',
      })
      onOrderUpdated(res.order)
      onShowToast?.('Transport bill removed')
    } catch (err) {
      onShowToast?.(err.message)
    }
  }

  return (
    <div className="card" style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
        <div>
          <span className="eyebrow">Order Details</span>
          <h3 className="order-id-heading">
            {selectedOrder.orderNumber}
          </h3>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            Placed: {new Date(selectedOrder.createdAt).toLocaleString()}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={`status-pill status-${selectedOrder.status.toLowerCase().replace(/\s+/g, '-')}`}>
            <StatusIcon status={selectedOrder.status} size={13} />
            {selectedOrder.status}
          </span>
          {selectedOrder.status === 'Pending Verification' && (
            <button
              type="button"
              className="btn-emerald btn-sm"
              disabled={savingStatus}
              onClick={handleQuickVerify}
            >
              <CheckCircleIcon size={15} /> Verify Order
            </button>
          )}
        </div>
      </div>

      {/* Client & Shipping Address */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
        <div>
          <span className="eyebrow">Customer</span>
          <div style={{ fontSize: '0.88rem', marginTop: '0.35rem', lineHeight: 1.6 }}>
            <strong>{selectedOrder.customer?.fullName}</strong>
            <div>Gmail: {selectedOrder.customer?.email}</div>
            <div>Mobile: {selectedOrder.customer?.mobile}</div>
          </div>
        </div>
        <div>
          <span className="eyebrow">Shipping Address</span>
          <div style={{ fontSize: '0.86rem', marginTop: '0.35rem', lineHeight: 1.6, color: 'var(--ink-secondary)' }}>
            {[
              selectedOrder.customer?.addressLine1,
              selectedOrder.customer?.addressLine2,
              selectedOrder.customer?.city,
              selectedOrder.customer?.state,
              selectedOrder.customer?.postalCode,
              selectedOrder.customer?.country,
            ]
              .filter(Boolean)
              .join(', ')}
          </div>
          {selectedOrder.giftNote && (
            <div style={{ fontSize: '0.8rem', marginTop: '0.4rem', color: 'var(--brand-rose)' }}>
              Gift Note: &ldquo;{selectedOrder.giftNote}&rdquo;
            </div>
          )}
        </div>
      </div>

      {/* Ordered Items */}
      <div>
        <span className="eyebrow" style={{ display: 'block', marginBottom: '0.65rem' }}>
          Ordered Pieces ({selectedOrder.items?.length || 0}) · Total ₹{Number(selectedOrder.pricing?.total || 0).toLocaleString('en-IN')}
        </span>
        <div style={{ display: 'grid', gap: '0.65rem' }}>
          {(selectedOrder.items || []).map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', paddingBottom: '0.6rem', borderBottom: '1px solid var(--border-light)' }}>
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: 52, height: 64, objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-light)' }}
                />
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                  {item.color} · {item.size} × {item.quantity}
                </div>
              </div>
              <div style={{ fontWeight: 600 }}>₹{Number(item.lineTotal || item.price * item.quantity).toLocaleString('en-IN')}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Status (with Icons) & Parcel Update Form */}
      <form className="form-grid" onSubmit={handleSaveStatusAndParcel} style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-light)' }}>
        <div className="form-field full">
          <label>Order Status</label>
          <div className="status-picker-grid" role="radiogroup" aria-label="Select order status">
            {STATUS_OPTIONS.map((status) => {
              const slug = status.toLowerCase().replace(/\s+/g, '-')
              const isSelected = nextStatus === status
              return (
                <button
                  key={status}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`status-choice-btn status-${slug} ${isSelected ? 'selected' : ''}`}
                  onClick={() => setNextStatus(status)}
                >
                  <StatusIcon status={status} size={16} />
                  <span>{status}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="ord-service">Nearby Parcel Service Name</label>
          <input
            id="ord-service"
            type="text"
            placeholder="e.g., ST Courier, DTDC, Professional"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="ord-tracking">LR / Tracking Number</label>
          <input
            id="ord-tracking"
            type="text"
            placeholder="e.g., LR-98451200"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="ord-note">Status Update Note (Visible to Customer)</label>
          <input
            id="ord-note"
            type="text"
            placeholder="e.g., Packed and handed over to parcel counter"
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="ord-parcel-notes">Parcel Counter Notes</label>
          <input
            id="ord-parcel-notes"
            type="text"
            placeholder="e.g., Dispatched from Coimbatore parcel hub"
            value={parcelNotes}
            onChange={(e) => setParcelNotes(e.target.value)}
          />
        </div>

        <div className="form-field full">
          <button type="submit" className="btn-primary" disabled={savingStatus}>
            <TruckIcon size={16} />
            {savingStatus ? 'Saving Updates…' : 'Save Status & Parcel Details'}
          </button>
        </div>
      </form>

      {/* Clean Transport Bill Photo Upload */}
      <div className="upload-box">
        <div className="upload-trigger-tile">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', backgroundColor: '#EEF2FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FileReceiptIcon size={22} />
            </div>
            <div>
              <span className="eyebrow">Parcel Transport Bill</span>
              <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)', marginTop: '0.15rem' }}>
                Upload a photo (JPG / PNG) or PDF of the parcel receipt for the customer to view &amp; download.
              </div>
            </div>
          </div>

          <label className="btn-emerald btn-sm" style={{ cursor: 'pointer' }}>
            <UploadIcon size={16} />
            {uploadingBill
              ? 'Uploading Photo…'
              : selectedOrder.transportBill?.base64Data
                ? 'Change Bill Photo'
                : 'Upload Bill Photo'}
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleUploadBill}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        {selectedOrder.transportBill?.base64Data && (
          <div style={{ marginTop: '1rem', backgroundColor: '#FFFFFF', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.8rem' }}>
              <div style={{ fontSize: '0.82rem' }}>
                <strong>{selectedOrder.transportBill.fileName}</strong>
                <span style={{ color: 'var(--ink-muted)', marginLeft: '0.5rem' }}>
                  Uploaded {new Date(selectedOrder.transportBill.uploadedAt).toLocaleString()}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() =>
                    downloadBase64File(
                      selectedOrder.transportBill.base64Data,
                      selectedOrder.transportBill.fileName,
                      selectedOrder.transportBill.mimeType
                    )
                  }
                >
                  <DownloadIcon size={14} /> Download
                </button>
                <button type="button" className="btn-danger btn-sm" onClick={handleDeleteBill}>
                  <TrashIcon size={14} /> Remove
                </button>
              </div>
            </div>

            {selectedOrder.transportBill.mimeType?.includes('pdf') ? (
              <iframe
                title="Transport Bill Preview"
                src={selectedOrder.transportBill.base64Data}
                style={{ width: '100%', height: 320, border: '1px solid var(--border-light)', borderRadius: '8px' }}
              />
            ) : (
              <img
                src={selectedOrder.transportBill.base64Data}
                alt="Uploaded transport bill"
                style={{ maxHeight: 320, borderRadius: '8px', border: '1px solid var(--border-light)' }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function OrdersAdminPage({ onShowToast }) {
  const [orders, setOrders] = useState([])
  const [selectedOrderNumber, setSelectedOrderNumber] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    const params = new URLSearchParams()
    if (statusFilter !== 'All') params.set('status', statusFilter)
    if (search.trim()) params.set('search', search.trim())

    const fetchOrders = () => {
      adminFetch(`/api/admin/orders?${params.toString()}`)
        .then((data) => {
          if (!active) return
          const list = data.orders || []
          setOrders(list)
          setError('')
          setSelectedOrderNumber((prev) =>
            prev && list.some((o) => o.orderNumber === prev) ? prev : ''
          )
        })
        .catch((err) => {
          if (active) setError(err.message)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    fetchOrders()

    const unsubscribe = subscribeAdminEvents(['order:created', 'order:updated'], () => {
      fetchOrders()
    })

    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchOrders()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      active = false
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [statusFilter, search, reloadTick])

  const selectedOrder = orders.find((o) => o.orderNumber === selectedOrderNumber) || null

  const handleOrderUpdated = (updated) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === updated.orderNumber ? updated : o))
    )
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <span className="eyebrow">Order Verification &amp; Parcel Dispatch</span>
          <h2 className="admin-title">
            {selectedOrder ? `Order ${selectedOrder.orderNumber}` : 'Customer Orders'}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          {selectedOrder && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSelectedOrderNumber('')}
            >
              ← Back to Orders List
            </button>
          )}
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setLoading(true)
              setReloadTick((t) => t + 1)
            }}
          >
            <RefreshIcon size={15} /> Refresh Orders
          </button>
        </div>
      </div>

      {!selectedOrder && (
        <div className="filter-bar">
          <div className="filter-tabs">
            {['All', ...STATUS_OPTIONS].map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-tab ${statusFilter === status ? 'active' : ''}`}
                onClick={() => {
                  setLoading(true)
                  setStatusFilter(status)
                }}
              >
                {status !== 'All' && <StatusIcon status={status} size={13} />}
                <span>{status}</span>
              </button>
            ))}
          </div>

          <input
            type="search"
            placeholder="Search order #, name, mobile, LR#…"
            value={search}
            onChange={(e) => {
              setLoading(true)
              setSearch(e.target.value)
            }}
            style={{
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              borderRadius: '999px',
              padding: '0.55rem 1rem',
              minWidth: 250,
              fontSize: '0.85rem',
              outline: 'none',
            }}
          />
        </div>
      )}

      {error && <div className="error-banner" style={{ marginBottom: '1rem' }}>{error}</div>}

      {loading ? (
        <div className="card">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', paddingBlock: '3rem' }}>
          No orders match your current filter.
        </div>
      ) : selectedOrder ? (
        <OrderDetailPanel
          key={selectedOrder.orderNumber}
          selectedOrder={selectedOrder}
          onOrderUpdated={handleOrderUpdated}
          onShowToast={onShowToast}
        />
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {orders.map((order) => (
            <button
              key={order.orderNumber}
              type="button"
              className="order-list-item"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
              onClick={() => setSelectedOrderNumber(order.orderNumber)}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <strong className="order-id-text">{order.orderNumber}</strong>
                  <span className={`status-pill status-${order.status.toLowerCase().replace(/\s+/g, '-')}`} style={{ fontSize: '0.65rem', padding: '0.24rem 0.6rem' }}>
                    <StatusIcon status={order.status} size={12} />
                    {order.status}
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', marginTop: '0.35rem', fontWeight: 500 }}>
                  {order.customer?.fullName} · {order.customer?.mobile} · {order.customer?.city}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: '0.22rem' }}>
                  {new Date(order.createdAt).toLocaleString()} · {order.items?.length || 0} item(s)
                  {order.transportBill?.base64Data ? ' · Transport Bill Uploaded' : ''}
                </div>
              </div>

              <div style={{ textAlign: 'right', marginLeft: 'auto' }}>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#059669' }}>
                  ₹{Number(order.pricing?.total || 0).toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--brand-indigo)', marginTop: '0.2rem' }}>
                  Click to view details →
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
