import { useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './components/AdminLayout'
import { AdminUnlockPage } from './pages/AdminUnlockPage'
import { DashboardPage } from './pages/DashboardPage'
import { MediaAdminPage } from './pages/MediaAdminPage'
import { OrdersAdminPage } from './pages/OrdersAdminPage'
import { ProductsAdminPage } from './pages/ProductsAdminPage'
import { SettingsAdminPage } from './pages/SettingsAdminPage'
import { adminFetch, getAdminToken, setAdminToken } from './utils/adminApi'

export default function App() {
  const [unlocked, setUnlocked] = useState(false)
  const [checking, setChecking] = useState(() => Boolean(getAdminToken()))
  const [toast, setToast] = useState('')

  const showToast = useCallback((msg) => {
    setToast(msg)
    window.clearTimeout(window.__adminToastTimer)
    window.__adminToastTimer = window.setTimeout(() => setToast(''), 3200)
  }, [])

  useEffect(() => {
    const token = getAdminToken()
    if (!token) return
    let active = true

    adminFetch('/api/admin/verify')
      .then(() => {
        if (active) setUnlocked(true)
      })
      .catch(() => {
        if (active) {
          setAdminToken('')
          setUnlocked(false)
        }
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleLock = () => {
    setAdminToken('')
    setUnlocked(false)
    showToast('Admin panel locked')
  }

  if (checking) {
    return (
      <div className="lock-screen">
        <div className="lock-card" style={{ textAlign: 'center' }}>
          <span className="eyebrow">Verifying Admin Session</span>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', marginTop: '0.5rem' }}>
            Checking authorization…
          </p>
        </div>
      </div>
    )
  }

  if (!unlocked) {
    return (
      <>
        <AdminUnlockPage onUnlock={() => setUnlocked(true)} />
        {toast && <div className="toast-banner">{toast}</div>}
      </>
    )
  }

  return (
    <AdminLayout onLock={handleLock}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/orders" element={<OrdersAdminPage onShowToast={showToast} />} />
        <Route path="/products" element={<ProductsAdminPage onShowToast={showToast} />} />
        <Route path="/media" element={<MediaAdminPage onShowToast={showToast} />} />
        <Route path="/settings" element={<SettingsAdminPage onShowToast={showToast} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {toast && <div className="toast-banner">{toast}</div>}
    </AdminLayout>
  )
}
