import { useEffect, useState } from 'react'

const INTRO_STORAGE_KEY = 'nirai_boutique_intro_played'

export function BoutiqueIntro() {
  const [phase, setPhase] = useState(() => {
    try {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        return 'done'
      }
      return sessionStorage.getItem(INTRO_STORAGE_KEY) ? 'done' : 'rolling'
    } catch {
      return 'rolling'
    }
  })

  useEffect(() => {
    if (phase === 'done') return

    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, '1')
    } catch {
      // Ignore storage errors in private browsing
    }

    const revealTimer = window.setTimeout(() => setPhase('opening'), 1550)
    const doneTimer = window.setTimeout(() => setPhase('done'), 2250)

    return () => {
      window.clearTimeout(revealTimer)
      window.clearTimeout(doneTimer)
    }
  }, [phase])

  if (phase === 'done') return null

  return (
    <div
      className={`boutique-intro-overlay ${phase === 'opening' ? 'is-opening' : ''}`}
      role="presentation"
      aria-hidden="true"
    >
      <div className="intro-curtain-left" />
      <div className="intro-curtain-right" />

      <div className="intro-stage">
        <div className="intro-track">
          <div className="intro-track-line" />
        </div>

        <div className="intro-bangle-roller">
          <svg
            className="intro-bangle-svg"
            viewBox="0 0 120 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="bangleGold" x1="12" y1="12" x2="108" y2="108" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="35%" stopColor="#D97706" />
                <stop offset="68%" stopColor="#7C2D12" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
              <linearGradient id="bangleInner" x1="25" y1="25" x2="95" y2="95" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#FCD34D" />
              </linearGradient>
            </defs>
            {/* Outer metallic bangle rim */}
            <circle cx="60" cy="60" r="48" stroke="url(#bangleGold)" strokeWidth="11" />
            {/* Inner bevel ring */}
            <circle cx="60" cy="60" r="42" stroke="url(#bangleInner)" strokeWidth="2.5" strokeDasharray="6 4" />
            {/* Signature terracotta & pearl motif studs around bangle */}
            <circle cx="60" cy="12" r="4.5" fill="#FAF7F2" stroke="#7C2D12" strokeWidth="1.5" />
            <circle cx="108" cy="60" r="4.5" fill="#FAF7F2" stroke="#7C2D12" strokeWidth="1.5" />
            <circle cx="60" cy="108" r="4.5" fill="#FAF7F2" stroke="#7C2D12" strokeWidth="1.5" />
            <circle cx="12" cy="60" r="4.5" fill="#FAF7F2" stroke="#7C2D12" strokeWidth="1.5" />
          </svg>

          <img
            src="/images/nirai-crest.jpg"
            alt=""
            className="intro-crest-reveal"
          />
        </div>

        <div className="intro-brand-lockup">
          <div className="intro-brand-name">Nirai Boutique</div>
          <div className="intro-brand-tag">Fashion &amp; Accessories</div>
        </div>
      </div>

      <button
        type="button"
        className="intro-skip-btn"
        onClick={() => setPhase('done')}
      >
        Skip
      </button>
    </div>
  )
}
