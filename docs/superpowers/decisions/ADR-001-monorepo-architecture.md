# ADR-001: Monorepo Architecture

## Status
Accepted

## Context
LeadMorph-AI needs a clean separation between frontend, backend, and shared contracts while remaining easy to ship and review as a single product.

## Decision
Use a monorepo with `apps/web`, `apps/api`, and shared packages under `packages/`.

## Alternatives Considered
- Single Next.js app with API routes.
- Separate repositories for frontend and backend.

## Consequences
- Shared types and validation are easier to maintain.
- The build and deployment story is slightly more complex than a single app.
- The architecture is better aligned with the assignment's explicit frontend/backend split.

## Implementation Notes
- Keep boundaries strict so each app can evolve independently.
- Prefer shared contracts over duplicated DTOs.
