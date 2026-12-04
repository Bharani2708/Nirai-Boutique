import { useEffect, useState } from 'react'
import { CheckCircleIcon, WhatsAppIcon } from '../components/AdminIcons'
import { adminFetch } from '../utils/adminApi'

export function SettingsAdminPage({ onShowToast }) {
  const [form, setForm] = useState({
    whatsappNumber: '',
    storeName: 'Vetrii Boutique',
    complimentaryShippingThreshold: 450,
    standardShippingFee: 25,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    adminFetch('/api/admin/settings')
      .then((data) => {
        if (active && data.settings) {
          setForm({
            whatsappNumber: data.settings.whatsappNumber || '',
            storeName: data.settings.storeName || 'Vetrii Boutique',
            complimentaryShippingThreshold: data.settings.complimentaryShippingThreshold ?? 450,
            standardShippingFee: data.settings.standardShippingFee ?? 25,
          })
        }
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          whatsappNumber: form.whatsappNumber,
          storeName: form.storeName,
          complimentaryShippingThreshold: Number(form.complimentaryShippingThreshold),
          standardShippingFee: Number(form.standardShippingFee),
        }),
      })
      setForm({
        whatsappNumber: res.settings.whatsappNumber,
        storeName: res.settings.storeName,
        complimentaryShippingThreshold: res.settings.complimentaryShippingThreshold,
        standardShippingFee: res.settings.standardShippingFee,
      })
      onShowToast?.('WhatsApp number & store settings updated')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const cleanedPreview = form.whatsappNumber.replace(/[^\d]/g, '')

  return (
    <div>
      <div className="admin-header">
        <div>
          <span className="eyebrow">Concierge &amp; Store Configuration</span>
          <h2 className="admin-title">WhatsApp &amp; Store Settings</h2>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading store settings…</div>
      ) : (
        <div className="card" style={{ maxWidth: 680 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ width: 46, height: 46, borderRadius: '12px', backgroundColor: '#D1FAE5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <WhatsAppIcon size={24} />
            </div>
            <div>
              <span className="eyebrow" style={{ color: '#059669' }}>Order Dispatch Number</span>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 600, margin: '0.1rem 0 0' }}>
                Configure Customer WhatsApp Destination
              </h3>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleSave}>
            <div className="form-field full">
              <label htmlFor="set-wa">WhatsApp Number (with Country Code, digits only) *</label>
              <input
                id="set-wa"
                type="text"
                required
                placeholder="919876543210"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              />
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Include country code without + (e.g., <strong>919876543210</strong> for India). Customer order messages will open:{' '}
                <code>https://wa.me/{cleanedPreview || '919876543210'}</code>
              </span>
            </div>

            <div className="form-field full">
              <label htmlFor="set-store">Store Name</label>
              <input
                id="set-store"
                type="text"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="set-thresh">Free Courier Threshold (₹)</label>
              <input
                id="set-thresh"
                type="number"
                min={0}
                value={form.complimentaryShippingThreshold}
                onChange={(e) => setForm({ ...form, complimentaryShippingThreshold: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="set-fee">Standard Courier Fee (₹)</label>
              <input
                id="set-fee"
                type="number"
                min={0}
                value={form.standardShippingFee}
                onChange={(e) => setForm({ ...form, standardShippingFee: e.target.value })}
              />
            </div>

            {error && <div className="form-field full error-banner">{error}</div>}

            <div className="form-field full" style={{ marginTop: '0.35rem' }}>
              <button type="submit" className="btn-emerald" disabled={saving}>
                <CheckCircleIcon size={16} />
                {saving ? 'Saving Settings…' : 'Save WhatsApp & Store Settings'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
