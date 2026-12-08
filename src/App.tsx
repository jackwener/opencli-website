import { Routes, Route } from 'react-router-dom'
import ParticleBackground from './ParticleBackground'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { Features } from './components/Features'
import { Platforms } from './components/Platforms'
import { HowItWorks } from './components/HowItWorks'
import { FAQ } from './components/FAQ'
import { CTA, Footer } from './components/CTA'
import { PluginsPage } from './pages/PluginsPage'
import { PluginDetailPage } from './pages/PluginDetailPage'
import { BlogPage } from './pages/BlogPage'
import { BlogPostPage } from './pages/BlogPostPage'
import { DownloadPage } from './pages/DownloadPage'
import { ComparePage } from './pages/ComparePage'
import { UseCasesPage } from './pages/UseCasesPage'
import { usePageMeta } from './hooks/usePageMeta'

function HomePage() {
  usePageMeta({
    title: 'OpenCLI — Turn Any Website into a CLI & Automate Chrome for AI Agents',
    description:
      'Open-source browser automation CLI (32k+ GitHub stars). Reuse your logged-in Chrome across 170+ built-in site adapters or any webpage — zero cookie setup, built for Claude Code, Cursor, and AI agents.',
    canonicalPath: '/',
  })

  return (
    <>
      <Hero />
      <div className="main-content">
        <Features />
        <Platforms />
        <HowItWorks />
        <FAQ />
        <CTA />
        <Footer />
      </div>
    </>
  )
}

export default function App() {
  return (
    <>
      <ParticleBackground />
      <div className="noise-overlay" />
      <Nav />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/use-cases" element={<UseCasesPage />} />
        <Route path="/plugins" element={<PluginsPage />} />
        <Route path="/plugins/:slug" element={<PluginDetailPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/download" element={<DownloadPage />} />
      </Routes>
    </>
  )
}
