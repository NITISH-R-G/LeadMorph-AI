# LeadMorph-AI

LeadMorph-AI is a production-grade SaaS for intelligently importing CSV lead data into GrowEasy CRM format.

## Setup

```bash
pnpm install
pnpm dev
```

## Structure

- `apps/web` - Next.js frontend
- `apps/api` - Express backend
- `packages/shared` - Shared contracts and validation
- `packages/ai` - Prompting and provider abstraction
- `packages/csv` - CSV parsing and normalization
- `packages/ui` - Shared UI primitives

