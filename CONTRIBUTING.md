# Contributing to LeadMorph-AI

Thanks for your interest in contributing. This project is a pnpm monorepo; the workflow below matches the tooling actually configured in the repo.

## Prerequisites

- Node.js >= 24
- pnpm (pinned via `packageManager` to `pnpm@11.7.0`; use `corepack enable` to get it automatically)

## Getting started

```bash
git clone https://github.com/NITISH-R-G/LeadMorph-AI.git
cd LeadMorph-AI
pnpm install
pnpm dev
```

`pnpm install` also sets up Husky git hooks via the `prepare` script.

## Project layout

- `apps/web` — Next.js frontend
- `apps/api` — Express backend
- `packages/shared` — shared contracts/validation (Zod)
- `packages/ai` — AI provider abstraction and reliability pipeline
- `packages/csv` — CSV parsing/normalization
- `packages/ui` — shared design-system primitives
- `packages/db` — Drizzle ORM schema and repositories

See [`dependency-graph.md`](dependency-graph.md) for the rules governing which packages may depend on which.

## Before you open a PR

Run the same checks CI runs:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Or run all of them at once:

```bash
pnpm verify
```

For changes to `packages/shared`, also run `pnpm coverage` — it enforces a 90% coverage gate (branches, functions, lines, statements).

Format code with:

```bash
pnpm format:write
```

## Git hooks

- **pre-commit** (`.husky/pre-commit`): runs `lint-staged` (ESLint + Prettier on staged files, per `.lintstagedrc.cjs`).
- **commit-msg** (`.husky/commit-msg`): runs `commitlint` against your commit message.

## Commit messages

Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org/), enforced by `commitlint` with `@commitlint/config-conventional` (see [`.commitlintrc.cjs`](.commitlintrc.cjs)):

```
<type>(<optional scope>): <description>
```

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`, `perf`, `style`.

Examples:

```
feat(csv): support semicolon-delimited files
fix(api): return 400 on malformed upload payload
docs: update README quickstart
```

## Pull requests

1. Fork the repo and create a branch from `main`.
2. Make your change, keeping it scoped and focused.
3. Ensure `pnpm verify` passes locally.
4. Open a PR using the provided template. Link any related issue.
5. Make sure all CI checks pass (lint, typecheck, test, build, Docker build) — see [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

## Code style

- TypeScript throughout; keep new code strongly typed (avoid `any` where practical).
- ESLint (flat config, [`eslint.config.mjs`](eslint.config.mjs)) and Prettier ([`prettier.config.mjs`](prettier.config.mjs)) are the source of truth for style — don't hand-format around them.
- Respect the package boundaries in [`dependency-graph.md`](dependency-graph.md): application packages must not import each other, and `packages/shared` must stay free of app-specific runtime dependencies.

## Reporting bugs and requesting features

Use the issue templates under [`.github/ISSUE_TEMPLATE`](.github/ISSUE_TEMPLATE). For security vulnerabilities, do **not** open a public issue — see [`SECURITY.md`](SECURITY.md).

## Code of Conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). By participating, you're expected to uphold it.
