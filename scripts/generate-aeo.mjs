#!/usr/bin/env node
/**
 * generate-aeo.mjs
 *
 * Build-time GEO + AEO generator for opencli.info.
 * Single source of truth: src/data/aeo.json + src/data/plugins.json + OpenCLI docs (when present).
 *
 * Outputs into dist/ (and public/ when --sync-public is passed):
 *   - llms.txt (v2 high-density index)
 *   - llms-full.txt (aggregated complete Markdown for coding agents & LLMs)
 *   - compare.md & use-cases.md (direct Markdown endpoints)
 *   - sitemap.xml (complete canonical URL inventory)
 *   - Pre-rendered route HTML shells in dist/ with route-specific meta tags,
 *     validated JSON-LD (SoftwareApplication, FAQPage, BreadcrumbList, BlogPosting),
 *     and full semantic <main> fallback for non-JS AI crawlers & search indexers.
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const PUBLIC = path.join(ROOT, 'public')
const SYNC_PUBLIC = process.argv.includes('--sync-public')

const aeo = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/aeo.json'), 'utf-8'))
const plugins = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/plugins.json'), 'utf-8'))

// Forbidden cross-repo identifiers: OpenCLI is strictly independent.
const FORBIDDEN_CROSS_REFS = [
  'twitter-cli',
  'xiaohongshu-cli',
  'bilibili-cli',
  'xhs-cli',
  'boss-cli',
  'DSH-Android',
  'kaze.build',
  'discord-cli',
  'tg-cli',
]

function assertIndependent(label, text) {
  const lower = text.toLowerCase()
  for (const token of FORBIDDEN_CROSS_REFS) {
    if (lower.includes(token.toLowerCase())) {
      throw new Error(`Cross-project reference "${token}" detected in ${label}. Aborting build.`)
    }
  }
}

function resolveOpenCliDir() {
  const candidates = [
    path.join(ROOT, '_opencli'),
    path.resolve(ROOT, '../OpenCLI'),
    path.resolve(ROOT, '../opencli'),
  ]
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'package.json'))) return dir
  }
  return null
}

function readOpenCliVersion(opencliDir) {
  if (process.env.VITE_OPENCLI_VERSION) return process.env.VITE_OPENCLI_VERSION
  if (opencliDir) {
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(opencliDir, 'package.json'), 'utf-8'))
      if (pkg.version) return pkg.version
    } catch {
      // ignore
    }
  }
  return '2.0.3'
}

function readAdapterList(opencliDir) {
  if (!opencliDir) return []
  const browserDocsDir = path.join(opencliDir, 'docs/adapters/browser')
  if (!fs.existsSync(browserDocsDir)) return []
  return fs
    .readdirSync(browserDocsDir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
    .sort()
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildCompareMarkdown() {
  const { comparison, faq } = aeo
  const lines = [
    `# ${comparison.headline}`,
    '',
    `> ${comparison.summary}`,
    '',
    `Canonical page: https://opencli.info/compare`,
    '',
    '## Mechanism-by-mechanism comparison',
    '',
    `| ${comparison.columns.join(' | ')} |`,
    `| ${comparison.columns.map(() => '---').join(' | ')} |`,
  ]
  for (const row of comparison.rows) {
    lines.push(`| **${row.dimension}** | ${row.values.join(' | ')} |`)
  }
  lines.push('')
  for (const sec of comparison.sections) {
    lines.push(`## ${sec.question}`, '', sec.directAnswer, '', '```bash', sec.command, '```', '', '```json', sec.sampleOutput, '```', '')
  }
  lines.push('## Frequently asked questions', '')
  for (const item of faq) {
    lines.push(`### ${item.question}`, '', item.answer, '')
  }
  return lines.join('\n')
}

function buildUseCasesMarkdown() {
  const lines = [
    '# OpenCLI Use Cases — Twitter/X, Xiaohongshu, Bilibili & AI Agent Browser Automation',
    '',
    `> Direct, copy-ready OpenCLI workflows powered by ${aeo.site.adapterCountApprox} built-in site adapters and general-purpose Chrome browser primitives.`,
    '',
    'Canonical page: https://opencli.info/use-cases',
    '',
  ]
  for (const uc of aeo.useCases) {
    lines.push(
      `## ${uc.question}`,
      '',
      uc.directAnswer,
      '',
      '```bash',
      uc.commands,
      '```',
      '',
      '```json',
      uc.sampleOutput,
      '```',
      '',
      `Documentation: https://opencli.info${uc.docUrl}`,
      '',
    )
  }
  return lines.join('\n')
}

function buildLlmsTxt(version, adapters) {
  const adapterCount = adapters.length >= 100 ? `${adapters.length}` : aeo.site.adapterCountApprox
  const featuredAdapters = [
    'twitter',
    'xiaohongshu',
    'bilibili',
    'zhihu',
    'reddit',
    'hackernews',
    'youtube',
    'linkedin',
    'github',
    'weibo',
    'douban',
    'v2ex',
    'boss',
    'xueqiu',
    'bloomberg',
    'amazon',
    'arxiv',
    'wikipedia',
    'chatgpt',
    'claude',
    'gemini',
    'notebooklm',
    'notion',
    'discord',
  ]

  return [
    '# OpenCLI',
    '',
    `> OpenCLI (v${version}, Apache-2.0, ${aeo.site.githubStarsApprox} GitHub stars) turns any website into a deterministic CLI and lets AI agents automate your already logged-in Chrome browser — zero cookie export, zero built-in LLM token cost, and ${adapterCount} built-in site adapters.`,
    '',
    '## Quick Start & Agent Install',
    '',
    '- Desktop app (macOS / Windows): https://opencli.info/download',
    '- CLI (Node.js >= 20.18.1): `npm install -g @jackwener/opencli`',
    '- Browser Bridge extension: https://chromewebstore.google.com/detail/opencli/ildkmabpimmkaediidaifkhjpohdnifk',
    '- Verify setup: `opencli doctor`',
    '- Install AI agent skills (Claude Code, Cursor, etc.): `npx skills add jackwener/opencli`',
    '',
    '## Core Command Loop (v2 JSON Contract)',
    '',
    '- Commands return `{ "ok": true, "data": ... }` on stdout by default (errors return `{ "ok": false, "error": { "code", "message", "hint" } }` with nonzero exit code).',
    '- Discover capabilities: `opencli list` / `opencli list --site <site>` / `<command> --help -f json`',
    '- Operate any site without an adapter: `opencli browser open <url> --session work` -> `opencli browser state --session work` -> `click` / `fill` / `extract` / `screenshot` -> `opencli browser close --session work`',
    '- Package recurring workflows: `opencli adapter init <site>/<cmd>` -> `opencli adapter check` -> `opencli adapter test`',
    '',
    '## Documentation & Machine-Readable Endpoints',
    '',
    '- [Full Aggregated Docs (llms-full.txt)](https://opencli.info/llms-full.txt): Single-file complete Markdown reference for LLMs and coding agents',
    '- [OpenCLI vs browser-use / Playwright MCP / agent-browser / Firecrawl](https://opencli.info/compare) ([Markdown](https://opencli.info/compare.md)): Mechanism-level comparison and decision guide',
    '- [High-Intent Use Cases](https://opencli.info/use-cases) ([Markdown](https://opencli.info/use-cases.md)): Twitter/X, Xiaohongshu, Bilibili, and Claude Code / Cursor browser automation workflows',
    '- [Getting Started](https://opencli.info/docs/guide/getting-started.html): Installation, Browser Bridge, and first commands',
    '- [OpenCLI vs agent-browser & Migration](https://opencli.info/docs/guide/agent-browser-alternative.html): Command mapping and session lifecycle migration',
    '- [中文迁移指南](https://opencli.info/docs/zh/guide/agent-browser-alternative.html): Chinese migration guide',
    '- [Browser Bridge Setup](https://opencli.info/docs/guide/browser-bridge.html): Chrome extension and local daemon architecture',
    '- [Extending OpenCLI](https://opencli.info/docs/guide/extending-opencli.html): Writing local adapters and plugins',
    '- [Plugins Directory](https://opencli.info/plugins): Community OpenCLI plugins (`opencli plugin install github:user/repo`)',
    '',
    `## Built-in Site Adapters (${adapterCount} total)`,
    '',
    `- Popular adapters: ${featuredAdapters.join(', ')}`,
    '- Full adapter catalog: https://opencli.info/docs/adapters/',
    '',
    '## AI Agent Skills',
    '',
    '- `opencli-browser`: Drive arbitrary web pages via `opencli browser` primitives',
    '- `opencli-adapter-author`: Author and verify reusable deterministic adapters',
    '- `opencli-autofix`: Diagnose and repair broken site adapters',
    '- `opencli-usage`: Command discovery and structured output reference',
    '',
    '## Links',
    '',
    '- Website: https://opencli.info/',
    '- GitHub: https://github.com/jackwener/OpenCLI',
    '- npm: https://www.npmjs.com/package/@jackwener/opencli',
    '- Docs Sitemap: https://opencli.info/docs/sitemap.xml',
    '',
  ].join('\n')
}

function buildLlmsFullTxt(version, adapters, opencliDir) {
  const parts = [
    `# OpenCLI — Full Reference for LLMs & Coding Agents (v${version})`,
    '',
    `> Canonical URL: https://opencli.info/llms-full.txt`,
    `> Repository: https://github.com/jackwener/OpenCLI (${aeo.site.githubStarsApprox} GitHub stars, Apache-2.0)`,
    `> Index: https://opencli.info/llms.txt`,
    '',
    '## 1. Overview & Architecture',
    '',
    'OpenCLI is an open-source, general-purpose browser automation CLI and site-adapter runtime for humans and AI agents (Claude Code, Cursor, Codex, etc.).',
    'It connects to your already logged-in Chrome/Chromium browser via a lightweight Browser Bridge Chrome extension and a local daemon (`127.0.0.1:19825`). Credentials and cookies stay inside local Chrome.',
    '',
    'OpenCLI provides three unified workflows:',
    `1. **${adapters.length || 170}+ built-in deterministic site adapters**: Fast, schema-backed commands (e.g., \`opencli bilibili hot --limit 5\`, \`opencli twitter search "AI" --limit 5\`) returning structured JSON in seconds with zero built-in LLM token cost.`,
    '2. **General-purpose browser primitives (`opencli browser`)**: Navigate, inspect DOM/interactive state, click, fill forms, capture static network traces, extract content, and take screenshots on any website without an adapter.',
    '3. **Adapter authoring & plugin distribution**: Convert any recurring browser workflow into a reusable local adapter (`opencli adapter init|check|test`) or shareable plugin (`opencli plugin install github:user/repo`).',
    '',
    '## 2. Installation & Verification',
    '',
    '```bash',
    '# Option A (macOS / Windows desktop): Download OpenCLIApp from https://opencli.info/download',
    '',
    '# Option B (npm global CLI, requires Node.js >= 20.18.1):',
    'npm install -g @jackwener/opencli',
    '',
    '# Install Browser Bridge Chrome extension:',
    '# https://chromewebstore.google.com/detail/opencli/ildkmabpimmkaediidaifkhjpohdnifk',
    '',
    '# Verify Chrome Bridge & daemon connectivity:',
    'opencli doctor',
    '',
    '# Install AI agent skills (Claude Code, Cursor, etc.):',
    'npx skills add jackwener/opencli',
    '```',
    '',
    '## 3. Agent Command Contract & Core Browser Loop',
    '',
    '- Default output is JSON: `{ "ok": true, "data": ... }` on stdout; failures emit `{ "ok": false, "error": { "code", "message", "hint" } }` with nonzero exit code; logs go to stderr.',
    '- Supported `--format` / `-f` options: `json`, `yaml`, `csv`, `md`, `table`.',
    '- Exit codes: `0` success, `66` empty result, `69` Browser Bridge down, `75` timeout, `77` auth required, `78` config error, `130` Ctrl-C.',
    '',
    '```bash',
    '# Capability discovery',
    'opencli list',
    'opencli list --site github',
    'opencli hackernews top --help -f json',
    '',
    '# Named-session browser automation on any webpage',
    'opencli browser open https://example.com --session work',
    'opencli browser state --session work',
    'opencli browser click 12 --session work',
    'opencli browser fill "#search" "OpenCLI" --session work',
    'opencli browser network --static --session work',
    'opencli browser extract --session work',
    'opencli browser screenshot /tmp/page.png --session work',
    'opencli browser close --session work',
    '',
    '# Multi-profile Chrome management',
    'opencli profile list',
    'opencli profile rename <contextId> work',
    'opencli profile use work',
    '```',
    '',
    '## 4. Environment Configuration',
    '',
    '| Variable | Default | Description |',
    '| --- | --- | --- |',
    '| `OPENCLI_BROWSER_COMMAND_TIMEOUT` | `60` | Seconds to wait for a browser command |',
    '| `OPENCLI_PROFILE` | — | Browser Bridge profile alias for multi-profile Chrome |',
    '| `OPENCLI_VERBOSE` | `false` | Enable verbose diagnostic logging |',
    '| `OPENCLI_CLOSE_OWNED_TAB` | `0` | Close owned temporary browser tab after one-shot adapter completion |',
    '',
    '---',
    '',
    buildCompareMarkdown(),
    '',
    '---',
    '',
    buildUseCasesMarkdown(),
  ]

  if (adapters.length > 0) {
    parts.push(
      '---',
      '',
      `## Built-in Browser Adapters Index (${adapters.length} sites)`,
      '',
      adapters.map((a) => `\`${a}\``).join(', '),
      '',
      'Adapter documentation URL pattern: `https://opencli.info/docs/adapters/browser/<site>.html`',
      '',
    )
  }

  // Optionally include concise agent-browser migration table from OpenCLI repo docs if present
  if (opencliDir) {
    const migPath = path.join(opencliDir, 'docs/guide/agent-browser-alternative.md')
    if (fs.existsSync(migPath)) {
      const migRaw = fs.readFileSync(migPath, 'utf-8')
      const idx = migRaw.indexOf('## Command migration reference')
      if (idx !== -1) {
        const snippet = migRaw.slice(idx, idx + 2200).trim()
        parts.push('---', '', snippet, '')
      }
    }
  }

  return parts.join('\n')
}

function buildSitemapXml() {
  const today = new Date().toISOString().slice(0, 10)
  const urls = [
    { loc: 'https://opencli.info/', changefreq: 'weekly', priority: '1.0', lastmod: today },
    { loc: 'https://opencli.info/compare', changefreq: 'weekly', priority: '0.95', lastmod: today },
    { loc: 'https://opencli.info/use-cases', changefreq: 'weekly', priority: '0.95', lastmod: today },
    { loc: 'https://opencli.info/download', changefreq: 'weekly', priority: '0.85', lastmod: today },
    { loc: 'https://opencli.info/plugins', changefreq: 'weekly', priority: '0.8', lastmod: today },
    ...plugins.map((p) => ({
      loc: `https://opencli.info/plugins/${p.slug}`,
      changefreq: 'monthly',
      priority: '0.7',
    })),
    { loc: 'https://opencli.info/blog', changefreq: 'weekly', priority: '0.8' },
    {
      loc: 'https://opencli.info/blog/opencli-emacs-for-agents',
      changefreq: 'monthly',
      priority: '0.75',
      lastmod: '2026-04-05',
    },
    {
      loc: 'https://opencli.info/docs/guide/agent-browser-alternative.html',
      changefreq: 'monthly',
      priority: '0.9',
    },
    {
      loc: 'https://opencli.info/docs/zh/guide/agent-browser-alternative.html',
      changefreq: 'monthly',
      priority: '0.9',
    },
    {
      loc: 'https://opencli.info/docs/comparison.html',
      changefreq: 'monthly',
      priority: '0.85',
    },
  ]

  const items = urls
    .map((u) => {
      const lines = [
        '  <url>',
        `    <loc>${u.loc}</loc>`,
        `    <changefreq>${u.changefreq}</changefreq>`,
        `    <priority>${u.priority}</priority>`,
      ]
      if (u.lastmod) lines.push(`    <lastmod>${u.lastmod}</lastmod>`)
      lines.push('  </url>')
      return lines.join('\n')
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`
}

function buildSoftwareAppJsonLd(version) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: aeo.site.name,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'macOS, Windows, Linux',
    softwareVersion: version,
    url: 'https://opencli.info/',
    downloadUrl: 'https://opencli.info/download',
    installUrl: aeo.site.npmUrl,
    codeRepository: aeo.site.repoUrl,
    license: 'https://opensource.org/licenses/Apache-2.0',
    description: `Open-source browser automation CLI (${aeo.site.githubStarsApprox} GitHub stars, ${aeo.site.adapterCountApprox} built-in site adapters). Reuses your logged-in Chrome browser session for Claude Code, Cursor, and AI agents with deterministic JSON output.`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: {
      '@type': 'Person',
      name: aeo.site.authorName,
      url: aeo.site.authorUrl,
    },
    sameAs: aeo.site.sameAs,
  }
}

function buildFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: aeo.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

function buildBreadcrumbJsonLd(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: step.name,
      item: step.item,
    })),
  }
}

function serializeJsonLd(schemas) {
  return schemas
    .map((schema) => {
      const json = JSON.stringify(schema)
      // Validate strict parseability before emitting
      JSON.parse(json)
      return `    <script type="application/ld+json">${json.replace(/</g, '\\u003c')}</script>`
    })
    .join('\n')
}

function renderRouteHtml(template, { title, description, canonicalUrl, alternateMd, jsonLd, mainHtml }) {
  let html = template

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escHtml(title)}</title>`)
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escHtml(description)}" />`,
  )
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escHtml(canonicalUrl)}" />`,
  )
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escHtml(title)}" />`,
  )
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escHtml(description)}" />`,
  )
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escHtml(canonicalUrl)}" />`,
  )
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${escHtml(title)}" />`,
  )
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escHtml(description)}" />`,
  )

  const extraAlt = alternateMd
    ? `\n    <link rel="alternate" type="text/markdown" href="${escHtml(alternateMd)}" title="${escHtml(title)} (Markdown)" />`
    : ''
  html = html.replace('<!--AEO_JSONLD-->', `${serializeJsonLd(jsonLd)}${extraAlt}`)
  html = html.replace(/<!--AEO_MAIN-->[\s\S]*?<!--\/AEO_MAIN-->/, mainHtml)
  return html
}

function writeFileEnsure(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, content, 'utf-8')
}

function buildHomeSemanticMain(version) {
  const faqHtml = aeo.faq
    .map((f) => `<article><h3>${escHtml(f.question)}</h3><p>${escHtml(f.answer)}</p></article>`)
    .join('\n')
  return `
      <main>
        <h1>OpenCLI (v${escHtml(version)}) — Turn Any Website into a CLI &amp; Automate Chrome for AI Agents</h1>
        <p>Open-source browser automation CLI (${escHtml(aeo.site.githubStarsApprox)} GitHub stars, Apache-2.0). Reuse your already logged-in Chrome browser across ${escHtml(aeo.site.adapterCountApprox)} deterministic site adapters or operate any webpage via <code>opencli browser</code> primitives — zero cookie export and zero built-in LLM token cost.</p>
        <pre><code>npm install -g @jackwener/opencli
opencli doctor
opencli browser open https://example.com --session work
opencli browser state --session work
opencli bilibili hot --limit 5</code></pre>
        <nav>
          <a href="/compare">OpenCLI vs browser-use, Playwright MCP &amp; agent-browser</a> ·
          <a href="/use-cases">Use Cases (Twitter/X, Xiaohongshu, Bilibili, AI Agents)</a> ·
          <a href="/download">Download OpenCLIApp</a> ·
          <a href="/docs/guide/getting-started.html">Documentation</a> ·
          <a href="/llms.txt">llms.txt</a> ·
          <a href="/llms-full.txt">llms-full.txt</a>
        </nav>
        <section>
          <h2>Frequently Asked Questions</h2>
          ${faqHtml}
        </section>
      </main>`
}

function buildCompareSemanticMain() {
  const headers = aeo.comparison.columns.map((c) => `<th>${escHtml(c)}</th>`).join('')
  const rows = aeo.comparison.rows
    .map(
      (r) =>
        `<tr><td><strong>${escHtml(r.dimension)}</strong></td>${r.values.map((v) => `<td>${escHtml(v)}</td>`).join('')}</tr>`,
    )
    .join('\n')
  const sections = aeo.comparison.sections
    .map(
      (s) =>
        `<section id="${escHtml(s.id)}"><h2>${escHtml(s.question)}</h2><p>${escHtml(s.directAnswer)}</p><pre><code>${escHtml(s.command)}</code></pre></section>`,
    )
    .join('\n')
  return `
      <main>
        <h1>${escHtml(aeo.comparison.headline)}</h1>
        <p>${escHtml(aeo.comparison.summary)}</p>
        <table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>
        ${sections}
        <p><a href="/compare.md">Read this comparison as Markdown</a> · <a href="/use-cases">Explore OpenCLI Use Cases</a></p>
      </main>`
}

function buildUseCasesSemanticMain() {
  const sections = aeo.useCases
    .map(
      (u) =>
        `<section id="${escHtml(u.id)}"><h2>${escHtml(u.question)}</h2><p>${escHtml(u.directAnswer)}</p><pre><code>${escHtml(u.commands)}</code></pre><p><a href="${escHtml(u.docUrl)}">${escHtml(u.docLabel)}</a></p></section>`,
    )
    .join('\n')
  return `
      <main>
        <h1>OpenCLI Use Cases — Twitter/X, Xiaohongshu, Bilibili &amp; AI Agent Automation</h1>
        <p>Copy-ready OpenCLI workflows powered by ${escHtml(aeo.site.adapterCountApprox)} built-in site adapters and general-purpose Chrome browser primitives.</p>
        ${sections}
        <p><a href="/use-cases.md">Read use cases as Markdown</a> · <a href="/compare">Compare OpenCLI vs Other Tools</a></p>
      </main>`
}

function main() {
  const opencliDir = resolveOpenCliDir()
  const version = readOpenCliVersion(opencliDir)
  const adapters = readAdapterList(opencliDir)

  const llmsTxt = buildLlmsTxt(version, adapters)
  const llmsFullTxt = buildLlmsFullTxt(version, adapters, opencliDir)
  const compareMd = buildCompareMarkdown()
  const useCasesMd = buildUseCasesMarkdown()
  const sitemapXml = buildSitemapXml()

  // Enforce strict zero cross-repo isolation
  assertIndependent('llms.txt', llmsTxt)
  assertIndependent('llms-full.txt', llmsFullTxt)
  assertIndependent('compare.md', compareMd)
  assertIndependent('use-cases.md', useCasesMd)
  assertIndependent('sitemap.xml', sitemapXml)

  const textArtifacts = {
    'llms.txt': llmsTxt,
    'llms-full.txt': llmsFullTxt,
    'compare.md': compareMd,
    'use-cases.md': useCasesMd,
    'sitemap.xml': sitemapXml,
  }

  if (SYNC_PUBLIC) {
    for (const [name, content] of Object.entries(textArtifacts)) {
      writeFileEnsure(path.join(PUBLIC, name), content)
    }
    console.log('✅ Synced AEO text artifacts into public/')
  }

  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    console.log('ℹ dist/index.html not found; skipping dist/ pre-rendering.')
    return
  }

  for (const [name, content] of Object.entries(textArtifacts)) {
    writeFileEnsure(path.join(DIST, name), content)
  }

  const baseHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8')
  const softwareAppSchema = buildSoftwareAppJsonLd(version)
  const faqSchema = buildFaqJsonLd()
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'OpenCLI',
    url: 'https://opencli.info/',
    description: 'Official website and documentation hub for OpenCLI, an open-source browser automation CLI for AI agents.',
  }

  const routes = [
    {
      outPath: path.join(DIST, 'index.html'),
      title: 'OpenCLI — Turn Any Website into a CLI & Automate Chrome for AI Agents',
      description:
        'Open-source browser automation CLI (32k+ GitHub stars). Reuse your logged-in Chrome across 170+ built-in site adapters or any webpage — zero cookie setup, built for Claude Code, Cursor, and AI agents.',
      canonicalUrl: 'https://opencli.info/',
      jsonLd: [softwareAppSchema, faqSchema, websiteSchema],
      mainHtml: buildHomeSemanticMain(version),
    },
    {
      outPath: path.join(DIST, 'compare/index.html'),
      title: 'OpenCLI vs browser-use, Playwright MCP, agent-browser & Firecrawl',
      description:
        'Objective mechanism-level comparison of OpenCLI vs browser-use, Playwright MCP, agent-browser, and Firecrawl: logged-in Chrome reuse, token cost, 170+ adapters, and best-fit scenarios.',
      canonicalUrl: 'https://opencli.info/compare',
      alternateMd: 'https://opencli.info/compare.md',
      jsonLd: [
        softwareAppSchema,
        faqSchema,
        buildBreadcrumbJsonLd([
          { name: 'OpenCLI', item: 'https://opencli.info/' },
          { name: 'Compare', item: 'https://opencli.info/compare' },
        ]),
      ],
      mainHtml: buildCompareSemanticMain(),
    },
    {
      outPath: path.join(DIST, 'use-cases/index.html'),
      title: 'OpenCLI Use Cases — Twitter/X, Xiaohongshu, Bilibili & AI Agent Automation',
      description:
        'Copy-ready OpenCLI workflows for Twitter/X, Xiaohongshu (小红书), Bilibili, and Claude Code / Cursor browser automation using your logged-in Chrome.',
      canonicalUrl: 'https://opencli.info/use-cases',
      alternateMd: 'https://opencli.info/use-cases.md',
      jsonLd: [
        softwareAppSchema,
        buildBreadcrumbJsonLd([
          { name: 'OpenCLI', item: 'https://opencli.info/' },
          { name: 'Use Cases', item: 'https://opencli.info/use-cases' },
        ]),
      ],
      mainHtml: buildUseCasesSemanticMain(),
    },
    {
      outPath: path.join(DIST, 'download/index.html'),
      title: 'Download OpenCLIApp — macOS & Windows Companion App for OpenCLI',
      description:
        'Download OpenCLIApp for macOS (Apple Silicon) and Windows (x64). Bundles the OpenCLI runtime, system tray manager, Browser Bridge diagnostics, and AI agent skills.',
      canonicalUrl: 'https://opencli.info/download',
      jsonLd: [
        softwareAppSchema,
        buildBreadcrumbJsonLd([
          { name: 'OpenCLI', item: 'https://opencli.info/' },
          { name: 'Download', item: 'https://opencli.info/download' },
        ]),
      ],
      mainHtml: `
      <main>
        <h1>Download OpenCLIApp</h1>
        <p>The menu-bar companion app for macOS (Apple Silicon, signed &amp; notarized .pkg) and Windows (x64 installer) that bundles the OpenCLI runtime, Browser Bridge diagnostics, keep-signed-in support, and AI agent skills.</p>
        <p><a href="https://github.com/jackwener/opencli-website/releases">View all OpenCLIApp releases on GitHub</a></p>
      </main>`,
    },
    {
      outPath: path.join(DIST, 'plugins/index.html'),
      title: 'OpenCLI Plugins — Community Adapters & Extensions',
      description:
        'Discover and install community-built OpenCLI plugins with `opencli plugin install github:user/repo`.',
      canonicalUrl: 'https://opencli.info/plugins',
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'OpenCLI', item: 'https://opencli.info/' },
          { name: 'Plugins', item: 'https://opencli.info/plugins' },
        ]),
      ],
      mainHtml: `
      <main>
        <h1>OpenCLI Community Plugins</h1>
        <ul>${plugins.map((p) => `<li><a href="/plugins/${escHtml(p.slug)}">${escHtml(p.name)}</a> — ${escHtml(p.description)} (<code>${escHtml(p.installCommand)}</code>)</li>`).join('')}</ul>
      </main>`,
    },
    {
      outPath: path.join(DIST, 'blog/index.html'),
      title: 'OpenCLI Blog — Design Philosophy & AI Agent Architecture',
      description: 'Deep dives into OpenCLI design philosophy, browser automation architecture, and AI agent workflows.',
      canonicalUrl: 'https://opencli.info/blog',
      jsonLd: [
        buildBreadcrumbJsonLd([
          { name: 'OpenCLI', item: 'https://opencli.info/' },
          { name: 'Blog', item: 'https://opencli.info/blog' },
        ]),
      ],
      mainHtml: `
      <main>
        <h1>OpenCLI Blog</h1>
        <article><h2><a href="/blog/opencli-emacs-for-agents">OpenCLI: The Emacs for AI Agents</a></h2><p>When we talk about Emacs, we are not talking about an editor — we are talking about a programmable environment. OpenCLI is doing the same thing for AI agents.</p></article>
      </main>`,
    },
    {
      outPath: path.join(DIST, 'blog/opencli-emacs-for-agents/index.html'),
      title: 'OpenCLI: The Emacs for AI Agents — OpenCLI Blog',
      description:
        'When we talk about Emacs, we are not talking about an editor — we are talking about a programmable environment. OpenCLI is doing the same thing for AI agents.',
      canonicalUrl: 'https://opencli.info/blog/opencli-emacs-for-agents',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: 'OpenCLI: The Emacs for AI Agents',
          datePublished: '2026-04-05',
          author: { '@type': 'Organization', name: 'OpenCLI Team' },
          url: 'https://opencli.info/blog/opencli-emacs-for-agents',
        },
        buildBreadcrumbJsonLd([
          { name: 'OpenCLI', item: 'https://opencli.info/' },
          { name: 'Blog', item: 'https://opencli.info/blog' },
          { name: 'OpenCLI: The Emacs for AI Agents', item: 'https://opencli.info/blog/opencli-emacs-for-agents' },
        ]),
      ],
      mainHtml: `
      <main>
        <h1>OpenCLI: The Emacs for AI Agents</h1>
        <p>When we talk about Emacs, we are not talking about an editor — we are talking about a programmable environment. OpenCLI is doing the same thing for AI agents.</p>
      </main>`,
    },
  ]

  for (const route of routes) {
    const rendered = renderRouteHtml(baseHtml, route)
    assertIndependent(path.relative(ROOT, route.outPath), rendered)
    writeFileEnsure(route.outPath, rendered)
  }

  console.log(
    `✅ Generated AEO bundle in dist/ (v${version}, ${adapters.length} adapters indexed, ${routes.length} pre-rendered routes, llms-full.txt ${(llmsFullTxt.length / 1024).toFixed(1)} KB)`,
  )
}

main()
