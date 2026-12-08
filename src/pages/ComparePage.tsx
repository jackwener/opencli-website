import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import aeo from '../data/aeo.json'
import { Footer } from '../components/CTA'
import { usePageMeta } from '../hooks/usePageMeta'

export function ComparePage() {
  usePageMeta({
    title: 'OpenCLI vs browser-use, Playwright MCP, agent-browser & Firecrawl',
    description:
      'Objective mechanism-level comparison of OpenCLI vs browser-use, Playwright MCP, agent-browser, and Firecrawl: logged-in Chrome reuse, token cost, 170+ adapters, and best-fit scenarios.',
    canonicalPath: '/compare',
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="aeo-page">
      <div className="container">
        <header className="aeo-hero">
          <span className="section-label">Comparison</span>
          <h1 className="aeo-title">{aeo.comparison.headline}</h1>
          <p className="aeo-lead">{aeo.comparison.summary}</p>
          <div className="aeo-hero-actions">
            <a href="/compare.md" className="btn-secondary">
              View Markdown (.md)
            </a>
            <a href="/docs/guide/agent-browser-alternative.html" className="btn-secondary">
              agent-browser Migration Guide →
            </a>
            <Link to="/use-cases" className="btn-primary">
              Explore Use Cases
            </Link>
          </div>
        </header>

        <section className="aeo-section" aria-labelledby="comparison-table-heading">
          <h2 id="comparison-table-heading" className="aeo-h2">
            Mechanism-by-mechanism comparison
          </h2>
          <p className="aeo-direct-answer">
            Each tool solves a different layer of web automation. OpenCLI focuses on reusing your local logged-in Chrome session with deterministic site adapters and low-overhead browser primitives.
          </p>
          <div className="aeo-table-wrap">
            <table className="aeo-table">
              <thead>
                <tr>
                  {aeo.comparison.columns.map((col, idx) => (
                    <th key={col} className={idx === 1 ? 'aeo-col-highlight' : undefined}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {aeo.comparison.rows.map((row) => (
                  <tr key={row.dimension}>
                    <td className="aeo-dim-cell">{row.dimension}</td>
                    {row.values.map((val, idx) => (
                      <td key={idx} className={idx === 0 ? 'aeo-col-highlight' : undefined}>
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {aeo.comparison.sections.map((sec) => (
          <section key={sec.id} id={sec.id} className="aeo-section">
            <h2 className="aeo-h2">{sec.question}</h2>
            <p className="aeo-direct-answer">{sec.directAnswer}</p>
            <div className="aeo-code-grid">
              <div className="terminal">
                <div className="terminal-header">
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-title">commands</span>
                </div>
                <pre className="aeo-pre"><code>{sec.command}</code></pre>
              </div>
              <div className="terminal">
                <div className="terminal-header">
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-dot" />
                  <span className="terminal-title">json output</span>
                </div>
                <pre className="aeo-pre"><code>{sec.sampleOutput}</code></pre>
              </div>
            </div>
          </section>
        ))}

        <section className="aeo-section" id="compare-faq">
          <h2 className="aeo-h2">Frequently asked questions</h2>
          <div className="faq-list">
            {aeo.faq.map((item) => (
              <details key={item.question} className="faq-item" open>
                <summary className="faq-question">{item.question}</summary>
                <p className="faq-answer">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </main>
  )
}
