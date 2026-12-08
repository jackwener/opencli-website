# OpenCLI vs browser-use, Playwright MCP, agent-browser, and Firecrawl

> OpenCLI combines 170+ deterministic site adapters with general-purpose browser primitives over your already logged-in Chrome session — zero cookie export, zero built-in LLM token overhead per action, and structured JSON output by default.

Canonical page: https://opencli.info/compare

## Mechanism-by-mechanism comparison

| Dimension | OpenCLI | browser-use | Playwright MCP | agent-browser | Firecrawl |
| --- | --- | --- | --- | --- | --- |
| **Core architecture** | Local CLI + Chrome Browser Bridge extension + 170+ deterministic site adapters | Python/Cloud LLM-in-the-loop autonomous browser agent | MCP server exposing Playwright browser tools over stdio/SSE | Headless browser CLI primitives for agent bash loops | Hosted cloud web scraping & crawling REST API |
| **Logged-in Chrome session reuse** | Native real-time reuse via Chrome extension; cookies never leave Chrome | Manual browser profile or CDP attachment required | Fresh isolated context by default; profile/CDP setup manual | Isolated headless session by default; cookies injected manually | No direct access to your local logged-in browser session |
| **Built-in LLM token cost** | None (commands & primitives run deterministically; caller agent reasons only when needed) | High (LLM vision/DOM call on each navigation step) | Medium–High (large accessibility snapshots passed through MCP context) | Low–Medium (compact snapshots; caller agent orchestrates every click) | API credits per page / extract call (optional LLM extraction) |
| **Pre-built site adapters** | 170+ built-in adapters (Twitter/X, Xiaohongshu, Bilibili, Zhihu, Reddit, GitHub, LinkedIn, etc.) | None (general browsing per task) | None (low-level browser tools only) | None (general browser primitives only) | Generic page-to-Markdown & schema extraction |
| **General-purpose unknown sites** | Yes — opencli browser open/state/click/fill/extract/screenshot | Yes — strong on arbitrary multi-step visual flows | Yes — full Playwright DOM/accessibility control | Yes — compact CLI observe-act loop | Read-only scraping & crawling (not interactive logged-in apps) |
| **Structured output contract** | Default JSON envelope { ok, data } + YAML, CSV, Markdown, table | Free-form / Pydantic agent output | MCP tool text/JSON blocks | CLI text / JSON snapshots | Markdown / JSON API responses |
| **Best fit** | Authenticated sites, recurring workflows, Claude Code / Cursor shell agents, global + Chinese platforms | Fully autonomous open-ended exploration on unfamiliar UIs | MCP-only clients needing standard Playwright test/browser control | Stateless CI/headless browser scripting without Chrome extension | High-volume public web crawling into RAG Markdown at cloud scale |

## How does OpenCLI compare to browser-use, Playwright MCP, agent-browser, and Firecrawl?

Choose OpenCLI when your AI agent needs fast, deterministic access to logged-in sites or recurring workflows without burning LLM tokens on every click. OpenCLI connects directly to your existing Chrome session and pairs 170+ built-in site adapters with general-purpose browser primitives.

```bash
npm install -g @jackwener/opencli
opencli doctor
opencli twitter search "AI agents" --limit 5
opencli browser open https://example.com --session research && opencli browser state --session research
```

```json
{
  "ok": true,
  "data": [
    { "author": "@dev", "text": "Automating logged-in Chrome with OpenCLI...", "likes": 142 }
  ]
}
```

## When should you choose OpenCLI over Playwright MCP or browser-use?

Pick OpenCLI when login sessions, anti-bot friction, or token efficiency matter. A single deterministic adapter command returns structured JSON in seconds with zero built-in LLM calls, whereas MCP snapshot loops or vision agents spend tens of seconds and thousands of tokens navigating the same page.

```bash
opencli list --site bilibili
opencli bilibili hot --limit 5
opencli adapter check github/search
```

```json
{
  "ok": true,
  "data": {
    "commands": ["bilibili/hot", "bilibili/search", "bilibili/subtitle", "bilibili/user-videos"],
    "total": 12
  }
}
```

## When are browser-use, Playwright MCP, agent-browser, or Firecrawl a better fit?

Use Firecrawl for large-scale public web crawling in the cloud without a desktop Chrome instance. Use Playwright MCP or agent-browser for ephemeral headless CI sandboxes where installing a Chrome extension is impossible, and browser-use for autonomous visual exploration on unauthenticated UIs.

```bash
# OpenCLI also handles arbitrary pages via named sessions
opencli browser open https://news.ycombinator.com --session hn
opencli browser state --session hn
opencli browser extract --session hn
opencli browser close --session hn
```

```json
{
  "ok": true,
  "data": { "session": "hn", "title": "Hacker News", "elements": 30 }
}
```

## Frequently asked questions

### How do I install OpenCLI?

For macOS and Windows desktop users, download OpenCLIApp from https://opencli.info/download, which bundles the runtime and system tray manager. For CLI-only, Linux, or CI environments (Node.js >= 20.18.1), run `npm install -g @jackwener/opencli`, install the OpenCLI Browser Bridge extension from the Chrome Web Store, and verify with `opencli doctor`.

### Is reusing my logged-in Chrome session safe?

Yes. OpenCLI never asks for your passwords, OAuth secrets, or exported cookie files. The Browser Bridge Chrome extension runs locally and communicates exclusively with a local daemon on 127.0.0.1:19825, so credentials remain inside your local Chrome profile.

### How does OpenCLI integrate with Claude Code, Cursor, and MCP agents?

Run `npx skills add jackwener/opencli` to install the opencli-browser, opencli-adapter-author, opencli-autofix, and opencli-usage skills. Claude Code, Cursor, and other coding agents invoke `opencli` directly through their bash/shell tool and receive compact `{ "ok": true, "data": ... }` JSON envelopes without MCP server setup overhead.

### Does OpenCLI require an LLM API key or charge token costs?

No. OpenCLI is 100% open source (Apache-2.0) and has zero built-in LLM inference. Both built-in site adapters and `opencli browser` primitives run deterministically at zero model cost; only an external AI agent orchestrating multi-step browser tasks uses its own model tokens.

### Can OpenCLI automate websites without a pre-built adapter?

Yes. Use `opencli browser open <url> --session <name>`, `state`, `click`, `fill`, `extract`, `network --static`, and `screenshot` to operate any website through your logged-in Chrome. When a task repeats, package it into a reusable adapter with `opencli adapter init|check|test`.

### How do I create or share my own OpenCLI site adapter?

Run `opencli adapter init <site>/<command>` to scaffold a local adapter in `~/.opencli/clis/`, validate it with `opencli adapter check` and `opencli adapter test`, or publish reusable command bundles as plugins installed via `opencli plugin install github:user/repo`.

### Which operating systems and browsers are supported?

OpenCLI runs on macOS, Windows, and Linux (Node.js >= 20.18.1), connecting to Google Chrome or Chromium via the OpenCLI Browser Bridge extension. OpenCLIApp provides native installers for macOS (Apple Silicon) and Windows (x64).
