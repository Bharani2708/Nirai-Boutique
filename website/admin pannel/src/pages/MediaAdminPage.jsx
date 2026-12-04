import { useEffect, useState } from 'react'
import { UploadIcon } from '../components/AdminIcons'
import { adminFetch, fileToBase64 } from '../utils/adminApi'

export function MediaAdminPage({ onShowToast }) {
  const [mediaItems, setMediaItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingKey, setSavingKey] = useState('')

  useEffect(() => {
    let active = true
    adminFetch('/api/admin/media')
      .then((data) => {
        if (active) setMediaItems(data.media || [])
      })
      .catch((err) => {
        if (active) onShowToast?.(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [onShowToast])

  const handleReplaceImage = async (key, file) => {
    if (!file) return
    setSavingKey(key)
    try {
      const encoded = await fileToBase64(file)
      const res = await adminFetch(`/api/admin/media/${key}`, {
        method: 'PUT',
        body: JSON.stringify({ image: encoded }),
      })
      setMediaItems((prev) => prev.map((m) => (m.key === key ? res.media : m)))
      onShowToast?.(`Updated storefront photo "${res.media.title}"`)
    } catch (err) {
      onShowToast?.(err.message)
    } finally {
      setSavingKey('')
    }
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <span className="eyebrow">Storefront Editorial &amp; Category Visuals</span>
          <h2 className="admin-title">Storefront Photos</h2>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading storefront photos…</div>
      ) : (
        <div className="products-admin-grid">
          {mediaItems.map((item) => (
            <article key={item.key} className="product-admin-card">
              <img src={item.image} alt={item.title} className="product-admin-thumb" />
              <div style={{ padding: '1.1rem', display: 'grid', gap: '0.5rem' }}>
                <span className="eyebrow">{item.section}</span>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', fontWeight: 600, margin: 0 }}>
                  {item.title}
                </h3>
                <label className="btn-primary btn-sm" style={{ cursor: 'pointer', marginTop: '0.4rem' }}>
                  <UploadIcon size={15} />
                  {savingKey === item.key ? 'Uploading Photo…' : 'Change Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ''
                      handleReplaceImage(item.key, file)
                    }}
                  />
                </label>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
