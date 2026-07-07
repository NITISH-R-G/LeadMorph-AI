# LeadMorph-AI

LeadMorph-AI is a production-grade SaaS for intelligently importing CSV lead data into GrowEasy CRM format.

## Setup

```bash
pnpm install
pnpm dev
```

## Verification

```bash
pnpm verify
pnpm coverage
```

## Docker

```bash
docker compose up --build
```

## Structure

- `apps/web` - Next.js frontend
- `apps/api` - Express backend
- `packages/shared` - Shared contracts and validation
- `packages/ai` - Prompting and provider abstraction
- `packages/csv` - CSV parsing and normalization
- `packages/ui` - Shared UI primitives

## Quality

- CI runs separate lint, typecheck, test, build, and Docker jobs.
- Coverage is enforced for the shared domain package.
- Dependabot and CodeQL are enabled for automated security maintenance.
