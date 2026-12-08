# envguard

Zero-dependency Node.js CLI to validate `.env` files against `.env.example`, catch leaked secrets in templates, check `*_URL` / `*_PORT` formats, and generate sanitized `.env.example` files.

## Features

- **Zero dependencies** — uses only built-in Node.js ESM APIs (`node:fs`, `node:test`).
- **Missing & duplicate key checks** — fail CI before a broken deploy hits production.
- **Template leak detection** — flags real API keys accidentally committed to `.env.example`.
- **Sanitized generator** — `envguard gen` masks secrets and internal URLs automatically.

## Usage

```bash
# Validate .env against .env.example
npx envguard check --env .env --example .env.example

# JSON output for CI pipelines
npx envguard check --json --strict

# Generate a safe .env.example from your local .env
npx envguard gen --env .env --out .env.example
```

## License

MIT
