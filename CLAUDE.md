# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Markk is a Spanish-language (Argentine) medical tool: it fills clinical forms from photos using the Claude API, exposes an MCP server for claude.ai connectors, and includes a **siHosp connector** that autofills the siHosp hospital web app via Playwright. A separate, independently deployable project lives in `nube-chrome/` (a remote Chromium in the cloud via Railway + noVNC).

Everything user-facing — code comments, commit messages, UI text, tool names, and API field names (`campos`, `label`, `value`) — is written in Spanish. Keep it that way. Commit messages follow `feat:`/`fix:`/`ci:` prefixes with Spanish descriptions.

## Commands

```bash
npm install                      # postinstall runs "playwright install chromium || true"
npm start                        # http://localhost:3000 (dev is identical: node server.js)

cp .env.example .env             # SIHOSP_USER / SIHOSP_PASS; optional ANTHROPIC_API_KEY, SIHOSP_CHROMIUM
```

There is no test suite, linter, or build step. The runtime has zero framework dependencies — plain Node `http` core; Playwright is the only npm dependency. Verify changes by exercising the endpoints:

```bash
# MCP handshake / tool list
curl -X POST http://localhost:3000/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"p","version":"1"}}}'
curl -X POST http://localhost:3000/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

# siHosp connector via HTTP
curl -X POST http://localhost:3000/api/sihosp -H 'Content-Type: application/json' \
  -d '{"campos":[{"label":"Paciente","value":"Juan Pérez"},{"label":"DNI","value":"30111222"}]}'
```

CI (`.github/workflows/mcp-check.yml`, manual dispatch) probes the **deployed** Render instance's `/mcp` to confirm new features actually shipped — it greps `tools/list` output for expected schema keys. If you add tool arguments, consider adding their names to that feature list.

## Architecture

Three loosely coupled pieces:

### 1. `server.js` — single-file HTTP server (no framework)

One `http.createServer` handler routes by path:

- `/mcp` — a **hand-rolled, stateless MCP server** (streamable HTTP transport, JSON-RPC 2.0). No SDK. Tools are declared in the `MCP_TOOLS` array and dispatched by name inside the `tools/call` branch of `handleMcp`. Five tools are pure text generators (`build*` functions that format clinical documents); `cargar_en_sihosp` delegates to `sihosp.js`.
- `/api/analyze` — calls the Claude API (vision) with two images (blank form + data photo) and returns extracted fields as JSON. API key comes from the request body or `ANTHROPIC_API_KEY`.
- `/api/sihosp` — same connector as the MCP tool, for the web frontend.
- Everything else — static files from `public/` (vanilla JS 3-step wizard; stores the Anthropic key in `localStorage`).

**MCP protocol subtleties that exist for claude.ai compatibility — do not "simplify" them away:**
- `initialize` echoes the client's `protocolVersion` when known; answering an older version makes claude.ai fall back to the legacy HTTP+SSE transport and fail.
- `GET /mcp` with `Accept: text/event-stream` returns **405** (no open streams); plain GET returns a JSON health status (used by Render's health check).
- `notifications/*` return bare **202**; `DELETE` returns 405 (stateless, no session to close).
- Tool failures return HTTP **200** with `isError: true` in the result, not a JSON-RPC error.
- Bump `serverInfo.version` in the `initialize` response when shipping user-visible features (CI checks it).

### 2. `sihosp.js` — Playwright connector

`fillForm(fields, overrides)` runs the whole flow per call: launch Chromium → login → optionally find the patient by DNI (`buscarPaciente`, required by siHosp before writing to a patient's record) → navigate to the form (direct URL or `navegar`: clicking a sequence of links/buttons by text — siHosp is an Angular SPA, so navigation waits on URL changes and timeouts, not load events) → match and fill each field → optionally submit.

- Config lives in `sihosp.config.json`; per-request `overrides` shallow-merge over it in `loadConfig`. **Credentials are never in config or committed files** — they come from env vars (`SIHOSP_USER`/`SIHOSP_PASS`) or per-request arguments.
- Field matching priority: `fieldMap` selector override → `<label>` text match → `name`/`id`/`placeholder`/`aria-label` attributes, all compared with `norm()` (lowercase, accent-stripped).
- Every run returns a diagnostic payload: a `log` of steps, a `pagina` inventory (visible controls, links, buttons on the final page) and a base64 screenshot. This is the remote-debugging channel — the deployed server is used from claude.ai, so keep the diagnostics rich when changing the flow.
- Chromium launches with `--no-sandbox` flags (containers run as root); `SIHOSP_CHROMIUM` overrides the executable path.

### 3. `nube-chrome/` — separate deployable

Self-contained Railway service (Debian + Chromium + Xvfb + x11vnc + noVNC) with its own Dockerfile and README. Deployed with Railway root directory set to `nube-chrome` so it doesn't use the repo-root Dockerfile. Extensions install via the `ExtensionInstallForcelist` policy (`forcelist.json`); the profile persists in a `/data` volume. Changes here are independent of the Markk server.

## Deployment

- **Render** (primary): `render.yaml` + root `Dockerfile` (official Playwright image `mcr.microsoft.com/playwright`, so Chromium works with no install step; `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`). Free tier sleeps after 15 min. Deployed URL used by CI: `https://markk-8o3o.onrender.com`.
- **Railway** (alternative): `railway.json` uses Nixpacks with `node server.js`.
