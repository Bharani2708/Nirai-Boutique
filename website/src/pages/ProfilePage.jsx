import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { ArrowRightIcon, MapPinIcon, PackageIcon, UserIcon } from '../components/Icons'

export function ProfilePage({ onShowToast }) {
  const { user, updateProfile, logout } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await updateProfile(form)
      onShowToast?.('Profile updated')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    logout()
    onShowToast?.('Signed out')
    navigate('/')
  }

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="eyebrow">Private Client Account</span>
            <h1 className="page-title">Your Profile</h1>
            <p className="page-subtitle">
              Manage your personal contact details, saved delivery addresses, and boutique orders.
            </p>
          </div>
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            Sign Out
          </button>
        </div>

        <div className="account-nav-strip">
          <Link to="/profile" className="account-nav-pill active">
            <UserIcon size={15} /> Profile
          </Link>
          <Link to="/addresses" className="account-nav-pill">
            <MapPinIcon size={15} /> Saved Addresses ({user?.addresses?.length || 0})
          </Link>
          <Link to="/orders" className="account-nav-pill">
            <PackageIcon size={15} /> Order History &amp; Tracking
          </Link>
        </div>

        <div className="account-grid">
          <div className="panel-card">
            <span className="eyebrow">Personal Details</span>
            <h2 className="panel-title">Contact Information</h2>
            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="form-field full">
                <label htmlFor="prof-name">Full Name *</label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="prof-email">Gmail ID / Email Address *</label>
                <input
                  id="prof-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="prof-mobile">Mobile Number (WhatsApp) *</label>
                <input
                  id="prof-mobile"
                  type="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                />
              </div>

              {error && <div className="form-field full error-banner">{error}</div>}

              <div className="form-field full">
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving Changes…' : 'Save Profile Details'}
                </button>
              </div>
            </form>
          </div>

          <div style={{ display: 'grid', gap: '1.25rem', alignContent: 'start' }}>
            <div className="panel-card">
              <span className="eyebrow">Address Book</span>
              <h3 className="panel-title" style={{ fontSize: '1.45rem' }}>
                Saved Delivery Addresses
              </h3>
              <p style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem', margin: '0 0 1.2rem' }}>
                You currently have <strong>{user?.addresses?.length || 0}</strong> saved{' '}
                {(user?.addresses?.length || 0) === 1 ? 'address' : 'addresses'} for faster WhatsApp checkout.
              </p>
              <Link to="/addresses" className="btn-secondary">
                Manage Addresses <ArrowRightIcon size={14} />
              </Link>
            </div>

            <div className="panel-card">
              <span className="eyebrow">Orders &amp; Parcel Bills</span>
              <h3 className="panel-title" style={{ fontSize: '1.45rem' }}>
                Order History &amp; Tracking
              </h3>
              <p style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem', margin: '0 0 1.2rem' }}>
                Track verification status, parcel service dispatches, and view or download uploaded transport bills.
              </p>
              <Link to="/orders" className="btn-primary">
                View Orders &amp; Tracking <ArrowRightIcon size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
