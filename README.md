# LeadMorph-AI

> Turn messy CSV lead exports into clean, CRM-ready records — automatically.

[![CI](https://github.com/NITISH-R-G/LeadMorph-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/NITISH-R-G/LeadMorph-AI/actions/workflows/ci.yml)
[![CodeQL](https://github.com/NITISH-R-G/LeadMorph-AI/actions/workflows/codeql.yml/badge.svg)](https://github.com/NITISH-R-G/LeadMorph-AI/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

LeadMorph-AI intelligently imports messy CSV lead exports and transforms them into clean, validated lead records in [GrowEasy](https://groweasy.ai/) CRM format — replacing manual column-mapping and data-cleanup work with an automated, AI-assisted pipeline.

## Why it matters

Sales and growth teams routinely receive lead lists from ad platforms, events, and partners in inconsistent CSV formats. LeadMorph-AI standardizes that intake: it parses the file, validates and normalizes fields against a shared schema, and produces CRM-ready output — so leads reach the CRM faster and with fewer manual errors.

## Tech stack

- **Frontend**: Next.js 15 (React 19) — `apps/web`
- **Backend**: Express 5 — `apps/api`
- **Shared domain/validation**: Zod-backed contracts — `packages/shared`
- **AI/reliability pipeline**: provider abstraction, retries, checkpointing — `packages/ai`
- **CSV parsing/normalization**: `packages/csv`
- **UI primitives/design system**: `packages/ui`
- **Persistence**: Drizzle ORM over SQLite — `packages/db`
- **Tooling**: pnpm workspaces, TypeScript, ESLint (flat config), Prettier, Husky, commitlint (Conventional Commits), Docker

## Quickstart

Requires Node.js >= 24 and pnpm (pinned via `packageManager` to `pnpm@11.7.0`).

```bash
pnpm install
pnpm dev
```

This starts the API and web dev servers in parallel (web on port 3001).

### Verification

```bash
pnpm lint        # ESLint across all workspaces
pnpm typecheck   # TypeScript project-reference typecheck
pnpm test        # Unit/integration tests per workspace
pnpm coverage    # Coverage gate for packages/shared (90% branches/functions/lines/statements)
pnpm verify      # lint + typecheck + test + build, in sequence
```

### Docker

```bash
docker compose up --build
```

Builds and runs `apps/api` (port 4000) and `apps/web` (port 3001), each with a container healthcheck.

## Project structure

```
apps/
  api/       Express backend
  web/       Next.js frontend
packages/
  shared/    Shared contracts, validation, runtime config
  ai/        Prompting, provider abstraction, reliability pipeline
  csv/       CSV parsing and normalization
  ui/        Shared design-system primitives (see packages/ui/README.md)
  db/        Drizzle ORM schema and repositories
```

Cross-package dependency rules are documented in [`dependency-graph.md`](dependency-graph.md).

## Architecture and design history

- [`dependency-graph.md`](dependency-graph.md) — allowed inter-package dependencies and boundary rules.
- [`docs/superpowers/decisions/`](docs/superpowers/decisions) — architecture decision records (monorepo layout, AI provider abstraction, client-side preview, structured JSON API, shared contract validation).
- [`docs/superpowers/specs/`](docs/superpowers/specs) — product/design specs.
- [`docs/superpowers/handover/current.md`](docs/superpowers/handover/current.md) — current build status and open work.

## Quality and CI

- GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs separate lint, typecheck, test, build, and Docker-build jobs on every push and pull request, gated behind a `verify` job.
- [CodeQL](.github/workflows/codeql.yml) static analysis runs on push, pull request, and a weekly schedule.
- [Dependabot](.github/dependabot.yml) keeps dependencies current.
- Coverage is enforced at 90% (branches/functions/lines/statements) for `packages/shared`.
- Commits are linted with [commitlint](.commitlintrc.cjs) (Conventional Commits) via a Husky `commit-msg` hook; `lint-staged` runs on pre-commit.

## Contributing

Contributions are welcome. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for local setup, coding conventions, and the PR process.

If this project is useful to you, consider starring the repo — it helps others discover it.

## Security

To report a vulnerability, see [`SECURITY.md`](SECURITY.md).

## License

MIT — see [`LICENSE`](LICENSE).
