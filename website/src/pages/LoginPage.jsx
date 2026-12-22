import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function LoginPage({ onShowToast, onTriggerCheckout }) {
  const { isAuthenticated, login, register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirectTarget = searchParams.get('redirect') || ''

  const [mode, setMode] = useState(redirectTarget === 'checkout' ? 'register' : 'login')
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      if (redirectTarget === 'checkout') {
        navigate('/', { replace: true })
        onTriggerCheckout?.()
      } else if (redirectTarget && redirectTarget.startsWith('/')) {
        navigate(redirectTarget, { replace: true })
      } else {
        navigate('/profile', { replace: true })
      }
    }
  }, [isAuthenticated, redirectTarget, navigate, onTriggerCheckout])

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(loginForm)
      onShowToast?.('Signed in successfully (session valid for 7 days)')
      if (redirectTarget === 'checkout') {
        navigate('/', { replace: true })
        onTriggerCheckout?.()
      } else if (redirectTarget && redirectTarget.startsWith('/')) {
        navigate(redirectTarget, { replace: true })
      } else {
        navigate('/profile', { replace: true })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await register(registerForm)
      onShowToast?.('Welcome to Nirai Boutique — Account created')
      if (redirectTarget === 'checkout') {
        navigate('/', { replace: true })
        onTriggerCheckout?.()
      } else if (redirectTarget && redirectTarget.startsWith('/')) {
        navigate(redirectTarget, { replace: true })
      } else {
        navigate('/profile', { replace: true })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-shell">
      <div className="container auth-container">
        <div className="auth-card">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <img
              src="/images/nirai-logo.jpg"
              alt="Nirai Boutique Fashion and Accessories logo"
              className="auth-brand-logo"
            />
            <span className="eyebrow">Nirai Boutique · Client Account</span>
            <h1 className="page-title" style={{ marginTop: '0.45rem' }}>
              {mode === 'login' ? 'Sign In to Nirai Boutique' : 'Create Client Account'}
            </h1>
            <p className="page-subtitle" style={{ marginInline: 'auto' }}>
              {redirectTarget === 'checkout'
                ? 'Please sign in or register with your Gmail ID, mobile number, and name to complete your bag checkout.'
                : 'Access your saved delivery addresses, order history, live parcel tracking, and transport bills.'}
            </p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login')
                setError('')
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register')
                setError('')
              }}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <form className="form-grid" onSubmit={handleLoginSubmit}>
              <div className="form-field full">
                <label htmlFor="login-identifier">Gmail ID or Mobile Number *</label>
                <input
                  id="login-identifier"
                  type="text"
                  required
                  placeholder="yourname@gmail.com or +919876543210"
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="login-password">Password *</label>
                <input
                  id="login-password"
                  type="password"
                  required
                  placeholder="Enter your password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>

              {error && (
                <div className="form-field full error-banner">
                  {error}
                </div>
              )}

              <div className="form-field full">
                <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%' }}>
                  {submitting ? 'Signing In…' : 'Sign In & Continue'}
                </button>
              </div>
            </form>
          ) : (
            <form className="form-grid" onSubmit={handleRegisterSubmit}>
              <div className="form-field full">
                <label htmlFor="reg-name">Full Name *</label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  placeholder="e.g., Ananya Sharma"
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="reg-email">Gmail ID / Email Address *</label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  placeholder="yourname@gmail.com"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="reg-mobile">Mobile Number (WhatsApp) *</label>
                <input
                  id="reg-mobile"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={registerForm.mobile}
                  onChange={(e) => setRegisterForm({ ...registerForm, mobile: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label htmlFor="reg-password">Create Password (min. 6 characters) *</label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                />
              </div>

              {error && (
                <div className="form-field full error-banner">
                  {error}
                </div>
              )}

              <div className="form-field full">
                <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%' }}>
                  {submitting ? 'Creating Account…' : 'Create Account & Continue'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
