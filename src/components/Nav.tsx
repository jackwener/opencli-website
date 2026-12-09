import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const FALLBACK_STARS = '32.7k'
const STARS_CACHE_KEY = 'opencli_gh_stars'

function formatStars(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`
  return String(count)
}

export function Nav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [stars, setStars] = useState<string>(() => {
    try {
      return sessionStorage.getItem(STARS_CACHE_KEY) || FALLBACK_STARS
    } catch {
      return FALLBACK_STARS
    }
  })
  const closeMenu = () => setMenuOpen(false)
  const location = useLocation()
  const isHome = location.pathname === '/'

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STARS_CACHE_KEY)) return
    } catch {
      // ignore storage errors
    }
    let cancelled = false
    fetch('https://api.github.com/repos/jackwener/OpenCLI', {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stargazers_count?: number } | null) => {
        if (cancelled || !data || typeof data.stargazers_count !== 'number') return
        const formatted = formatStars(data.stargazers_count)
        setStars(formatted)
        try {
          sessionStorage.setItem(STARS_CACHE_KEY, formatted)
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // keep fallback
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <nav className="nav" id="nav">
      <div className="container nav-inner">
        <Link to="/" className="nav-logo">
          <span className="nav-logo-icon">&gt;_</span>
          OpenCLI
        </Link>
        <ul className={`nav-links${menuOpen ? ' open' : ''}`}>
          {isHome ? (
            <>
              <li><a href="#features" onClick={closeMenu}>Features</a></li>
              <li><a href="#platforms" onClick={closeMenu}>Platforms</a></li>
              <li><a href="#how-it-works" onClick={closeMenu}>How It Works</a></li>
            </>
          ) : (
            <li><Link to="/" onClick={closeMenu}>Home</Link></li>
          )}
          <li><Link to="/compare" onClick={closeMenu} className={location.pathname === '/compare' ? 'nav-link-active' : ''}>Compare</Link></li>
          <li><Link to="/use-cases" onClick={closeMenu} className={location.pathname === '/use-cases' ? 'nav-link-active' : ''}>Use Cases</Link></li>
          <li><Link to="/plugins" onClick={closeMenu} className={location.pathname.startsWith('/plugins') ? 'nav-link-active' : ''}>Plugins</Link></li>
          <li><Link to="/blog" onClick={closeMenu} className={location.pathname.startsWith('/blog') ? 'nav-link-active' : ''}>Blog</Link></li>
          <li><a href="/docs/" onClick={closeMenu}>Docs</a></li>
          <li><Link to="/download" onClick={closeMenu} className={location.pathname.startsWith('/download') ? 'nav-link-active' : ''}>Download</Link></li>
        </ul>
        <a
          href="https://github.com/jackwener/OpenCLI"
          target="_blank"
          rel="noopener noreferrer"
          className="nav-cta"
          aria-label={`Star OpenCLI on GitHub (${stars} stars)`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
          <span>Star</span>
          <span className="nav-cta-count">{stars}</span>
        </a>
        <button
          className={`nav-hamburger${menuOpen ? ' open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  )
}
