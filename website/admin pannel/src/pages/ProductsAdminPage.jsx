import { useEffect, useState } from 'react'
import { EditIcon, PlusIcon, TrashIcon, UploadIcon } from '../components/AdminIcons'
import { adminFetch, fileToBase64, subscribeAdminEvents } from '../utils/adminApi'

const CATEGORIES = ['Bangles & Bracelets', 'Necklaces', 'Rings', 'Earrings']

const EMPTY_PRODUCT = {
  id: '',
  name: '',
  subtitle: '',
  category: 'Bangles & Bracelets',
  price: 500,
  badge: '',
  featured: false,
  active: true,
  stock: 10,
  sizesText: 'One Size',
  colors: [{ name: '18k Yellow Gold', hex: '#D4B06A' }],
  material: '',
  origin: '',
  description: '',
  care: '',
  image: '',
}

export function ProductsAdminPage({ onShowToast }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_PRODUCT)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    const loadProducts = () => {
      adminFetch('/api/admin/products')
        .then((data) => {
          if (active) setProducts(data.products || [])
        })
        .catch((err) => {
          if (active) setError(err.message)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    loadProducts()
    const unsubscribe = subscribeAdminEvents(['catalog:updated'], () => loadProducts())

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const openCreateModal = () => {
    setEditingId(null)
    setForm(EMPTY_PRODUCT)
    setModalOpen(true)
  }

  const openEditModal = (product) => {
    setEditingId(product.id)
    setForm({
      id: product.id,
      name: product.name || '',
      subtitle: product.subtitle || '',
      category: product.category || 'Bangles & Bracelets',
      price: product.price ?? 0,
      badge: product.badge || '',
      featured: Boolean(product.featured),
      active: product.active !== false,
      stock: product.stock ?? 10,
      sizesText: (product.sizes || []).join(', '),
      colors:
        product.colors?.length > 0
          ? product.colors
          : [{ name: '18k Yellow Gold', hex: '#D4B06A' }],
      material: product.material || '',
      origin: product.origin || '',
      description: product.description || '',
      care: product.care || '',
      image: product.image || '',
    })
    setModalOpen(true)
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const encoded = await fileToBase64(file)
      setForm((prev) => ({ ...prev, image: encoded }))
      onShowToast?.('Photo ready — save product to publish')
    } catch (err) {
      onShowToast?.(err.message)
    } finally {
      e.target.value = ''
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.image) {
      onShowToast?.('Please upload a product photo.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        name: form.name,
        subtitle: form.subtitle,
        category: form.category,
        price: Number(form.price),
        badge: form.badge,
        featured: form.featured,
        active: form.active,
        stock: Number(form.stock),
        sizes: form.sizesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        colors: form.colors,
        material: form.material,
        origin: form.origin,
        description: form.description,
        care: form.care,
        image: form.image,
      }

      if (editingId) {
        const res = await adminFetch(`/api/admin/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        setProducts((prev) => prev.map((p) => (p.id === editingId ? res.product : p)))
        onShowToast?.(`Updated "${res.product.name}"`)
      } else {
        const res = await adminFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setProducts((prev) => [res.product, ...prev])
        onShowToast?.(`Added "${res.product.name}" to catalog`)
      }
      setModalOpen(false)
    } catch (err) {
      onShowToast?.(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return
    try {
      await adminFetch(`/api/admin/products/${product.id}`, { method: 'DELETE' })
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      onShowToast?.(`Deleted "${product.name}"`)
    } catch (err) {
      onShowToast?.(err.message)
    }
  }

  return (
    <div>
      <div className="admin-header">
        <div>
          <span className="eyebrow">Jewelry Catalog &amp; Pricing</span>
          <h2 className="admin-title">Products ({products.length})</h2>
        </div>
        <button type="button" className="btn-primary" onClick={openCreateModal}>
          <PlusIcon size={16} /> Add New Product
        </button>
      </div>

      {error && <div className="error-banner" style={{ marginBottom: '1rem' }}>{error}</div>}

      {loading ? (
        <div className="card">Loading catalog…</div>
      ) : (
        <div className="products-admin-grid">
          {products.map((product) => (
            <article key={product.id} className="product-admin-card">
              <img src={product.image} alt={product.name} className="product-admin-thumb" />
              <div style={{ padding: '1.1rem', display: 'grid', gap: '0.45rem', flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                  <span className="eyebrow">{product.category}</span>
                  <span style={{ fontWeight: 700, fontSize: '1rem', color: '#059669' }}>
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 600, margin: 0 }}>
                  {product.name}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', margin: 0 }}>
                  {product.subtitle}
                </p>
                <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                  Stock: {product.stock} · {product.active !== false ? 'Visible' : 'Hidden'}
                  {product.featured ? ' · Featured' : ''}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => openEditModal(product)}
                  >
                    <EditIcon size={14} /> Edit Details &amp; Photo
                  </button>
                  <button
                    type="button"
                    className="btn-danger btn-sm"
                    onClick={() => handleDelete(product)}
                    aria-label={`Delete ${product.name}`}
                  >
                    <TrashIcon size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div>
                <span className="eyebrow">{editingId ? 'Edit Jewelry Piece' : 'Create Jewelry Piece'}</span>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', fontWeight: 600, margin: '0.15rem 0 0' }}>
                  {editingId ? form.name : 'New Catalog Entry'}
                </h3>
              </div>
              <button type="button" className="btn-secondary btn-sm" onClick={() => setModalOpen(false)}>
                Close
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSave}>
              <div className="form-field full upload-box">
                <label>Product Photo *</label>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                  {form.image && (
                    <img
                      src={form.image}
                      alt="Product preview"
                      style={{ width: 92, height: 112, objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--border-light)' }}
                    />
                  )}
                  <label className="btn-emerald btn-sm" style={{ cursor: 'pointer' }}>
                    <UploadIcon size={15} />
                    {form.image ? 'Change Product Photo' : 'Upload Product Photo'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                  </label>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="prod-name">Product Name *</label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prod-cat">Category *</label>
                <select
                  id="prod-cat"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field full">
                <label htmlFor="prod-subtitle">Subtitle *</label>
                <input
                  id="prod-subtitle"
                  type="text"
                  required
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prod-price">Price (₹) *</label>
                <input
                  id="prod-price"
                  type="number"
                  min={0}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prod-stock">Stock Count</label>
                <input
                  id="prod-stock"
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prod-badge">Badge (Optional)</label>
                <input
                  id="prod-badge"
                  type="text"
                  placeholder="Signature, New Arrival, Limited"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prod-sizes">Sizes (Comma Separated)</label>
                <input
                  id="prod-sizes"
                  type="text"
                  placeholder="S (56mm), M (60mm), L (64mm)"
                  value={form.sizesText}
                  onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prod-material">Material / Composition</label>
                <input
                  id="prod-material"
                  type="text"
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label htmlFor="prod-origin">Origin / Provenance</label>
                <input
                  id="prod-origin"
                  type="text"
                  value={form.origin}
                  onChange={(e) => setForm({ ...form, origin: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="prod-desc">Full Description *</label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="prod-care">Care Instructions</label>
                <input
                  id="prod-care"
                  type="text"
                  value={form.care}
                  onChange={(e) => setForm({ ...form, care: e.target.value })}
                />
              </div>

              <div className="form-field full" style={{ flexDirection: 'row', gap: '1.5rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', textTransform: 'none', letterSpacing: 0, fontSize: '0.86rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured on Storefront
                </label>

                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', textTransform: 'none', letterSpacing: 0, fontSize: '0.86rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  Active / Visible in Catalog
                </label>
              </div>

              <div className="form-field full" style={{ display: 'flex', flexDirection: 'row', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving Changes…' : editingId ? 'Save Product Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
