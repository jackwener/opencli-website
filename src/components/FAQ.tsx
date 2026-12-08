import { Link } from 'react-router-dom'
import aeo from '../data/aeo.json'
import { useFadeIn } from './useFadeIn'

export function FAQ() {
  const ref = useFadeIn()

  return (
    <section className="faq-section" id="faq">
      <div className="container">
        <div className="faq-header fade-in" ref={ref}>
          <span className="section-label">FAQ</span>
          <h2 className="section-title">Frequently asked questions</h2>
          <p className="section-desc">
            Direct answers on installation, Chrome session security, AI coding agent skills, and how OpenCLI works.
          </p>
        </div>
        <div className="faq-list">
          {aeo.faq.map((item) => (
            <details key={item.question} className="faq-item" open>
              <summary className="faq-question">{item.question}</summary>
              <p className="faq-answer">{item.answer}</p>
            </details>
          ))}
        </div>
        <div className="faq-footer-links">
          <Link to="/compare" className="btn-secondary">Compare vs browser-use &amp; Playwright MCP →</Link>
          <Link to="/use-cases" className="btn-secondary">Explore CLI Use Cases →</Link>
        </div>
      </div>
    </section>
  )
}
