# ADR-005: Shared Contract Validation

## Status
Accepted

## Context
Inputs arrive from users, CSV files, and AI models, all of which are untrusted.

## Decision
Use shared TypeScript types plus Zod runtime validation at every boundary.

## Alternatives Considered
- TypeScript types only.
- Ad hoc validation inside handlers.

## Consequences
- Safer API and AI output handling.
- Additional runtime validation overhead.
- One source of truth for schemas and tests.

## Implementation Notes
- Validate on ingress and before egress.
- Keep schema definitions in shared packages.
