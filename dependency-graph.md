# Dependency Graph

## Allowed Dependencies

- `apps/web` may depend on `packages/shared`, `packages/csv`, and `packages/ui`.
- `apps/api` may depend on `packages/shared`, `packages/ai`, and `packages/csv`.
- `packages/ui` may depend on `packages/shared` only.
- `packages/ai` may depend on `packages/shared` only.
- `packages/csv` may depend on `packages/shared` only.
- `packages/shared` must not depend on any app package.

## Rules

- Application packages must not import from other application packages.
- Shared packages must remain free of app-specific runtime dependencies.
- Cycles between packages are not allowed.
