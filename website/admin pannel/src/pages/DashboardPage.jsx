import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircleIcon,
  ClockIcon,
  OrdersIcon,
  ProductsIcon,
  TruckIcon,
  UsersIcon,
  WhatsAppIcon,
} from '../components/AdminIcons'
import { adminFetch, subscribeAdminEvents } from '../utils/adminApi'

export function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadDashboard = () => {
      adminFetch('/api/admin/dashboard')
        .then((res) => {
          if (active) {
            setData(res)
            setError('')
          }
        })
        .catch((err) => {
          if (active) setError(err.message)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    loadDashboard()

    const unsubscribe = subscribeAdminEvents(
      ['order:created', 'order:updated', 'catalog:updated', 'dashboard:update'],
      () => loadDashboard()
    )

    const onVisible = () => {
      if (document.visibilityState === 'visible') loadDashboard()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      active = false
      unsubscribe()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const stats = data?.stats || {}
  const recentOrders = data?.recentOrders || []

  return (
    <div>
      <div className="admin-header">
        <div>
          <span className="eyebrow">Store Operations</span>
          <h2 className="admin-title">Overview</h2>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/orders" className="btn-primary">
            <OrdersIcon size={16} /> Manage Orders
          </Link>
          <Link to="/products" className="btn-secondary">
            <ProductsIcon size={16} /> Edit Catalog
          </Link>
          <Link to="/settings" className="btn-emerald">
            <WhatsAppIcon size={16} /> WhatsApp Number
          </Link>
        </div>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: '1.25rem' }}>{error}</div>}

      {loading ? (
        <div className="card">Loading store metrics…</div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card amber">
              <div>
                <span className="eyebrow" style={{ color: '#B45309' }}>Pending Verify</span>
                <div className="stat-value">{stats.pendingVerification ?? 0}</div>
              </div>
              <div className="stat-icon">
                <ClockIcon size={22} />
              </div>
            </div>

            <div className="stat-card indigo">
              <div>
                <span className="eyebrow" style={{ color: '#4338CA' }}>Verified</span>
                <div className="stat-value">{stats.verifiedOrders ?? 0}</div>
              </div>
              <div className="stat-icon">
                <CheckCircleIcon size={22} />
              </div>
            </div>

            <div className="stat-card violet">
              <div>
                <span className="eyebrow" style={{ color: '#6D28D9' }}>Packed</span>
                <div className="stat-value">{stats.packedOrders ?? 0}</div>
              </div>
              <div className="stat-icon">
                <OrdersIcon size={22} />
              </div>
            </div>

            <div className="stat-card sky">
              <div>
                <span className="eyebrow" style={{ color: '#0369A1' }}>Dispatched</span>
                <div className="stat-value">{stats.dispatchedOrders ?? 0}</div>
              </div>
              <div className="stat-icon">
                <TruckIcon size={22} />
              </div>
            </div>

            <div className="stat-card rose">
              <div>
                <span className="eyebrow" style={{ color: '#BE185D' }}>Total Products</span>
                <div className="stat-value">{stats.totalProducts ?? 0}</div>
              </div>
              <div className="stat-icon">
                <ProductsIcon size={22} />
              </div>
            </div>

            <div className="stat-card emerald">
              <div>
                <span className="eyebrow" style={{ color: '#047857' }}>Clients</span>
                <div className="stat-value">{stats.totalCustomers ?? 0}</div>
              </div>
              <div className="stat-icon">
                <UsersIcon size={22} />
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <span className="eyebrow">Latest Activity</span>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.55rem', fontWeight: 600, margin: '0.15rem 0 0' }}>
                  Recent Orders
                </h3>
              </div>
              <Link to="/orders" className="btn-secondary btn-sm">
                View All Orders
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>No orders placed yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {recentOrders.map((order) => (
                  <div
                    key={order.orderNumber}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      flexWrap: 'wrap',
                      paddingBottom: '0.75rem',
                      borderBottom: '1px solid var(--border-light)',
                    }}
                  >
                    <div>
                      <strong className="order-id-text">{order.orderNumber}</strong> · {order.customer?.fullName} ({order.customer?.mobile})
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        {order.items?.length || 0} item(s) · Total ₹{Number(order.pricing?.total || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <span className={`status-pill status-${order.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {order.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
