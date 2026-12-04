import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { MapPinIcon, PackageIcon, UserIcon } from '../components/Icons'

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  mobile: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
}

export function AddressesPage({ onShowToast }) {
  const { user, addAddress, updateAddress, deleteAddress, setDefaultAddress } = useAuth()
  const addresses = user?.addresses || []

  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    fullName: user?.name || '',
    mobile: user?.mobile || '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const startEdit = (addr) => {
    setEditingId(addr.id)
    setError('')
    setForm({
      label: addr.label || 'Home',
      fullName: addr.fullName || '',
      mobile: addr.mobile || '',
      addressLine1: addr.addressLine1 || '',
      addressLine2: addr.addressLine2 || '',
      city: addr.city || '',
      state: addr.state || '',
      postalCode: addr.postalCode || '',
      country: addr.country || 'India',
      isDefault: Boolean(addr.isDefault),
    })
  }

  const resetForm = () => {
    setEditingId(null)
    setError('')
    setForm({
      ...EMPTY_FORM,
      fullName: user?.name || '',
      mobile: user?.mobile || '',
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      if (editingId) {
        await updateAddress(editingId, form)
        onShowToast?.('Address updated')
      } else {
        await addAddress(form)
        onShowToast?.('New address saved')
      }
      resetForm()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteAddress(id)
      if (editingId === id) resetForm()
      onShowToast?.('Address removed')
    } catch (err) {
      onShowToast?.(err.message)
    }
  }

  const handleDefault = async (id) => {
    try {
      await setDefaultAddress(id)
      onShowToast?.('Default address updated')
    } catch (err) {
      onShowToast?.(err.message)
    }
  }

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header-row">
          <div>
            <span className="eyebrow">Private Client Account</span>
            <h1 className="page-title">Saved Addresses</h1>
            <p className="page-subtitle">
              Save home, studio, or gift delivery addresses for effortless WhatsApp order placement.
            </p>
          </div>
        </div>

        <div className="account-nav-strip">
          <Link to="/profile" className="account-nav-pill">
            <UserIcon size={15} /> Profile
          </Link>
          <Link to="/addresses" className="account-nav-pill active">
            <MapPinIcon size={15} /> Saved Addresses ({addresses.length})
          </Link>
          <Link to="/orders" className="account-nav-pill">
            <PackageIcon size={15} /> Order History &amp; Tracking
          </Link>
        </div>

        <div className="account-grid">
          <div className="panel-card">
            <span className="eyebrow">{editingId ? 'Edit Address' : 'Add New Address'}</span>
            <h2 className="panel-title">
              {editingId ? 'Update Delivery Location' : 'Save a Delivery Location'}
            </h2>

            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="addr-label">Address Label *</label>
                <input
                  id="addr-label"
                  type="text"
                  required
                  placeholder="Home, Office, Boutique"
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="addr-mobile">Recipient Mobile *</label>
                <input
                  id="addr-mobile"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="addr-name">Recipient Full Name *</label>
                <input
                  id="addr-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="addr-line1">Street Address *</label>
                <input
                  id="addr-line1"
                  type="text"
                  required
                  placeholder="House / Flat No., Street, Locality"
                  value={form.addressLine1}
                  onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="addr-line2">Landmark / Apartment (Optional)</label>
                <input
                  id="addr-line2"
                  type="text"
                  value={form.addressLine2}
                  onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="addr-city">City *</label>
                <input
                  id="addr-city"
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="addr-state">State</label>
                <input
                  id="addr-state"
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="addr-postal">Postal / PIN Code</label>
                <input
                  id="addr-postal"
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="addr-country">Country</label>
                <input
                  id="addr-country"
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textTransform: 'none', letterSpacing: 0, fontSize: '0.84rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                  />
                  Set as default delivery address
                </label>
              </div>

              {error && <div className="form-field full error-banner">{error}</div>}

              <div className="form-field full" style={{ display: 'flex', flexDirection: 'row', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Update Address' : 'Save Address'}
                </button>
                {editingId && (
                  <button type="button" className="btn-secondary" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
            {addresses.length === 0 ? (
              <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '3rem' }}>
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', margin: '0 0 0.5rem' }}>
                  No saved addresses yet.
                </p>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.88rem', margin: 0 }}>
                  Add your first address on the left for one-tap selection at checkout.
                </p>
              </div>
            ) : (
              addresses.map((addr) => (
                <div key={addr.id} className={`panel-card address-card ${addr.isDefault ? 'default' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <MapPinIcon size={16} />
                      <strong style={{ fontSize: '0.92rem' }}>{addr.label}</strong>
                      {addr.isDefault && <span className="badge-soft">Default</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem' }}>
                      {!addr.isDefault && (
                        <button type="button" className="text-link-muted" onClick={() => handleDefault(addr.id)}>
                          Set Default
                        </button>
                      )}
                      <button type="button" className="text-link-muted" onClick={() => startEdit(addr)}>
                        Edit
                      </button>
                      <button type="button" className="text-link-muted" onClick={() => handleDelete(addr.id)}>
                        Delete
                      </button>
                    </div>
                  </div>

                  <div style={{ marginTop: '0.85rem', fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--ink-secondary)' }}>
                    <div style={{ fontWeight: 500, color: 'var(--ink-primary)' }}>{addr.fullName}</div>
                    <div>{addr.addressLine1}</div>
                    {addr.addressLine2 && <div>{addr.addressLine2}</div>}
                    <div>
                      {[addr.city, addr.state, addr.postalCode].filter(Boolean).join(', ')}
                    </div>
                    <div>{addr.country}</div>
                    <div style={{ marginTop: '0.25rem' }}>Mobile: {addr.mobile}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
