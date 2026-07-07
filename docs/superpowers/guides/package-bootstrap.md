# Package Bootstrap Guide

## Standard Layout

New packages should follow the same convention:

- `src/` for source files
- `tsconfig.json` with `composite: true`
- `package.json` with `dev`, `build`, `lint`, `typecheck`, and `test`
- `README.md` or inline package notes if behavior is non-obvious

## Dependency Rules

- App packages may depend on shared packages, but not on other app packages.
- Shared packages must not import from apps.
- Add package references in the root `tsconfig.json`.

## Scripts

- `build` should use `tsc -b` for TypeScript packages.
- `lint` should use the root ESLint config.
- `typecheck` should be runnable from the package itself.

## Environment

- New environment variables must be documented in `.env.example`.
- Runtime env access should go through a single loader module per runtime target.
