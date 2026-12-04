import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth()
  const location = useLocation()

  if (authLoading) {
    return (
      <section className="page-shell">
        <div className="container" style={{ textAlign: 'center', paddingBlock: '5rem' }}>
          <span className="eyebrow">Authenticating Session</span>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', marginTop: '0.6rem' }}>
            Restoring your Vetrii Boutique profile…
          </p>
        </div>
      </section>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }

  return children
}
