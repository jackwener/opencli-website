import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import aeo from '../data/aeo.json'
import { Footer } from '../components/CTA'
import { usePageMeta } from '../hooks/usePageMeta'

export function UseCasesPage() {
  usePageMeta({
    title: 'OpenCLI Use Cases — Twitter/X, Xiaohongshu, Bilibili & AI Agent Automation',
    description:
      'Copy-ready OpenCLI workflows for Twitter/X, Xiaohongshu (小红书), Bilibili, and Claude Code / Cursor browser automation using your logged-in Chrome.',
    canonicalPath: '/use-cases',
  })

  useEffect(() => {
    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1))
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="aeo-page">
      <div className="container">
        <header className="aeo-hero">
          <span className="section-label">Use Cases</span>
          <h1 className="aeo-title">High-intent OpenCLI workflows</h1>
          <p className="aeo-lead">
            Direct, copy-ready commands for popular platforms and AI coding agents — powered by OpenCLI&apos;s {aeo.site.adapterCountApprox} built-in site adapters and general-purpose Chrome browser primitives.
          </p>
          <div className="aeo-anchor-pills">
            {aeo.useCases.map((uc) => (
              <a key={uc.id} href={`#${uc.id}`} className="platform-filter-btn">
                {uc.badge}
              </a>
            ))}
          </div>
          <div className="aeo-hero-actions">
            <a href="/use-cases.md" className="btn-secondary">
              View Markdown (.md)
            </a>
            <Link to="/compare" className="btn-secondary">
              Compare vs Other Tools →
            </Link>
            <a href="/docs/adapters/" className="btn-primary">
              Browse All 170+ Adapters
            </a>
          </div>
        </header>

        {aeo.useCases.map((uc) => (
          <section key={uc.id} id={uc.id} className="aeo-section">
            <span className="section-label">{uc.badge}</span>
            <h2 className="aeo-h2">{uc.question}</h2>
            <p className="aeo-direct-answer">{uc.directAnswer}</p>
            <div className="aeo-code-grid">
              <div className="terminal">
                <div className="terminal-header">
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-title">zsh — opencli</span>
                </div>
                <pre className="aeo-pre"><code>{uc.commands}</code></pre>
              </div>
              <div className="terminal">
                <div className="terminal-header">
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-title">structured json output</span>
                </div>
                <pre className="aeo-pre"><code>{uc.sampleOutput}</code></pre>
              </div>
            </div>
            <p className="aeo-doc-link">
              <a href={uc.docUrl}>{uc.docLabel} →</a>
            </p>
          </section>
        ))}
      </div>
      <Footer />
    </main>
  )
}
