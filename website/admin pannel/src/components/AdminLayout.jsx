import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  DashboardIcon,
  LogoutIcon,
  OrdersIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  PhotosIcon,
  ProductsIcon,
  WhatsAppIcon,
} from './AdminIcons'

export function AdminLayout({ onLock, children }) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth <= 900
  })

  return (
    <div className={`admin-shell ${collapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}`}>
      <aside className={`admin-sidebar ${collapsed ? 'collapsed' : 'expanded'}`}>
        <div>
          <div className="admin-brand">
            {!collapsed && (
              <div className="admin-brand-copy">
                <h1 className="admin-brand-title">Vetrii Boutique</h1>
                <div className="admin-brand-sub">Indian Jewellery Admin</div>
              </div>
            )}

            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpenIcon size={18} /> : <PanelLeftCloseIcon size={18} />}
            </button>
          </div>

          <nav className="admin-nav" aria-label="Admin Navigation">
            <NavLink
              to="/"
              end
              title="Overview"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon-badge">
                <DashboardIcon size={18} />
              </span>
              {!collapsed && <span className="nav-text">Overview</span>}
            </NavLink>

            <NavLink
              to="/orders"
              title="Orders & Bills"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon-badge">
                <OrdersIcon size={18} />
              </span>
              {!collapsed && <span className="nav-text">Orders &amp; Bills</span>}
            </NavLink>

            <NavLink
              to="/products"
              title="Products"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon-badge">
                <ProductsIcon size={18} />
              </span>
              {!collapsed && <span className="nav-text">Products</span>}
            </NavLink>

            <NavLink
              to="/media"
              title="Storefront Photos"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon-badge">
                <PhotosIcon size={18} />
              </span>
              {!collapsed && <span className="nav-text">Storefront Photos</span>}
            </NavLink>

            <NavLink
              to="/settings"
              title="WhatsApp & Store"
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon-badge">
                <WhatsAppIcon size={18} />
              </span>
              {!collapsed && <span className="nav-text">WhatsApp &amp; Store</span>}
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            type="button"
            className={`sidebar-logout-btn ${collapsed ? 'icon-only' : ''}`}
            onClick={onLock}
            title="Logout"
            aria-label="Logout"
          >
            <span className="nav-icon-badge">
              <LogoutIcon size={17} />
            </span>
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  )
}
