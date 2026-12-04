import { useState } from 'react'
import { LockIcon } from '../components/AdminIcons'
import { adminFetch, setAdminToken } from '../utils/adminApi'

export function AdminUnlockPage({ onUnlock }) {
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const data = await adminFetch('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      })
      setAdminToken(data.token)
      onUnlock()
    } catch (err) {
      setError(err.message || 'Incorrect password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="lock-screen">
      <div className="lock-card">
        <div className="lock-seal">
          <LockIcon size={26} />
        </div>

        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <span className="eyebrow">Vetrii Boutique · Restricted Access</span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 600, margin: '0.35rem 0 0.4rem' }}>
            Vetrii Boutique Admin
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem', margin: 0 }}>
            Enter the administrator password to manage jewelry products, orders, parcel bills, and WhatsApp settings.
          </p>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-field full">
            <label htmlFor="admin-password">Admin Password</label>
            <input
              id="admin-password"
              type="password"
              required
              autoFocus
              placeholder="Enter admin password…"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="form-field full error-banner">{error}</div>}

          <div className="form-field full">
            <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%' }}>
              <LockIcon size={16} />
              {submitting ? 'Verifying Password…' : 'Unlock Admin Panel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
