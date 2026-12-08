# envguard

[![CI](https://github.com/rfc1180/envguard/actions/workflows/ci.yml/badge.svg)](https://github.com/rfc1180/envguard/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency Node.js CLI to validate `.env` files against `.env.example`, catch leaked secrets in templates, check `*_URL` / `*_PORT` formats, and generate sanitized `.env.example` files.

```text
$ envguard check --env .env --example .env.example
[ERROR] Missing required key in .env: STRIPE_WEBHOOK_SECRET
[WARN]  Potential real secret in .env.example: OPENAI_API_KEY
[ERROR] Invalid port for APP_PORT: "abc"
Checked 14 keys — 2 errors, 1 warning
```

## Features

- **Zero dependencies** — uses only built-in Node.js ESM APIs (`node:fs`, `node:test`).
- **Missing & duplicate key checks** — fail CI before a broken deploy hits production.
- **Template leak detection** — flags real API keys accidentally committed to `.env.example`.
- **Sanitized generator** — `envguard gen` masks secrets and internal URLs automatically.

## Install & Usage

```bash
# Install globally from GitHub
npm install -g github:rfc1180/envguard

# Validate .env against .env.example
envguard check --env .env --example .env.example

# JSON output for CI pipelines
envguard check --json --strict

# Generate a safe .env.example from your local .env
envguard gen --env .env --out .env.example
```

## Related

- [mcplint](https://github.com/rfc1180/mcplint) — MCP config linter & tool token-budget auditor
- [sqlitediff](https://github.com/rfc1180/sqlitediff) — SQLite schema/data diff & SQL migration generator

## License

MIT
