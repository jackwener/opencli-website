# OpenCLI Use Cases — Twitter/X, Xiaohongshu, Bilibili & AI Agent Browser Automation

> Direct, copy-ready OpenCLI workflows powered by 170+ built-in site adapters and general-purpose Chrome browser primitives.

Canonical page: https://opencli.info/use-cases

## How do I automate Twitter / X from the terminal or an AI agent with OpenCLI?

Use OpenCLI's built-in Twitter/X adapter to fetch timelines, bookmarks, search results, and trending topics through your already logged-in Chrome tab — no paid X API keys or manual cookie exports required. Every command returns structured JSON by default.

```bash
npm install -g @jackwener/opencli
opencli doctor
opencli twitter timeline --limit 10
opencli twitter search "AI agents" --limit 5
opencli twitter bookmarks --limit 10
```

```json
{
  "ok": true,
  "data": [
    { "id": "189...", "author": "@dev", "text": "Turn any website into a deterministic CLI...", "likes": 328 }
  ]
}
```

Documentation: https://opencli.info/docs/adapters/browser/twitter.html

## How do I search and read Xiaohongshu (小红书) via CLI with OpenCLI?

Run OpenCLI's built-in Xiaohongshu adapter against your logged-in Chrome session to search notes, browse feeds, inspect user profiles, and extract structured content in JSON, YAML, or Markdown — avoiding fragile cookie extraction and repetitive manual scraping.

```bash
npm install -g @jackwener/opencli
opencli xiaohongshu search "AI Agent" --limit 10
opencli xiaohongshu feed --limit 10
opencli list --site xiaohongshu
```

```json
{
  "ok": true,
  "data": [
    { "title": "Claude Code + OpenCLI 自动化工作流", "author": "dev_note", "likes": 612 }
  ]
}
```

Documentation: https://opencli.info/docs/adapters/browser/xiaohongshu.html

## How do I fetch Bilibili videos, subtitles, and trending feeds from CLI?

OpenCLI's built-in Bilibili adapter lets developers and AI agents pull hot lists, search videos, retrieve subtitles, and read favorites in one command. Structured JSON output pipes cleanly into shell scripts or LLM summarization workflows.

```bash
npm install -g @jackwener/opencli
opencli bilibili hot --limit 5
opencli bilibili search "AI Agent" --limit 10
opencli bilibili subtitle BV1ABcsztEcY
```

```json
{
  "ok": true,
  "data": [
    { "bvid": "BV1ABcsztEcY", "title": "OpenCLI Walkthrough", "author": "UP", "views": 128400 }
  ]
}
```

Documentation: https://opencli.info/docs/adapters/browser/bilibili.html

## How do Claude Code and Cursor automate logged-in websites with OpenCLI?

Install OpenCLI and its agent skills (`npx skills add jackwener/opencli`) so Claude Code, Cursor, or any shell-capable coding agent can drive your logged-in Chrome via deterministic JSON commands — without exposing raw passwords, writing Playwright boilerplate, or configuring MCP servers.

```bash
# 1. Install OpenCLI + skills for Claude Code / Cursor
npm install -g @jackwener/opencli
npx skills add jackwener/opencli
opencli doctor

# 2. Agent observe-act loop on any website (no adapter needed)
opencli browser open https://github.com/trending --session research
opencli browser state --session research
opencli browser extract --session research
opencli browser close --session research

# 3. Package a repeated flow into a reusable adapter
opencli adapter init mysite/report
opencli adapter check mysite/report
opencli adapter test mysite/report
```

```json
{
  "ok": true,
  "data": { "session": "research", "url": "https://github.com/trending", "interactiveElements": 42 }
}
```

Documentation: https://opencli.info/docs/guide/agent-browser-alternative.html
