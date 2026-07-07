# LeadMorph-AI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build LeadMorph-AI as a production-grade SaaS that previews arbitrary CSV lead uploads locally, then AI-maps them into GrowEasy CRM records through a clean, testable, and observable backend pipeline.

**Architecture:** A monorepo with `apps/web` for the Next.js frontend, `apps/api` for the Express backend, and shared packages for types, CSV helpers, AI prompt logic, and UI utilities. The work proceeds in small tasks that keep contracts, tests, and docs aligned with the source spec.

**Tech Stack:** TypeScript, Next.js, React, Express, Node.js, Zod, CSV parsing library, AI provider SDK or mock adapter, Docker, ESLint, Prettier, Husky, lint-staged, CI, Playwright, unit/integration test runner, AI eval harness.

---

## Task Index

| ID      | Phase | Task                                                               | Depends On                     |
| ------- | ----- | ------------------------------------------------------------------ | ------------------------------ |
| LM-001  | 0     | Repository scaffolding and workspace initialization                | None                           |
| LM-002  | 0     | Monorepo package layout and shared tooling                         | LM-001                         |
| LM-003  | 0     | Shared types, schemas, and constants package                       | LM-002                         |
| LM-004  | 0     | CI pipeline, formatting, linting, hooks, and Docker baseline       | LM-002                         |
| LM-004A | 0     | Docker runtime verification                                        | LM-004                         |
| LM-005  | 0     | Environment configuration matrix and secret handling               | LM-002                         |
| LM-006  | 1     | Frontend app bootstrap and responsive shell                        | LM-002                         |
| LM-007  | 1     | Design system, theme support, and shared UI primitives             | LM-006                         |
| LM-008  | 1     | Upload UI with drag-and-drop and file picker                       | LM-007                         |
| LM-009  | 2     | Client-side CSV parsing and preview validation                     | LM-008                         |
| LM-010  | 2     | Preview table, virtualization, and error states                    | LM-009                         |
| LM-011  | 2     | Confirm import flow and backend handoff                            | LM-010                         |
| LM-012  | 3     | Express API bootstrap and routing structure                        | LM-002                         |
| LM-013  | 3     | Backend logging, request IDs, and observability                    | LM-012                         |
| LM-014  | 3     | Shared API schemas, validation middleware, and error envelope      | LM-003, LM-012                 |
| LM-015  | 3     | CSV ingestion service and normalization pipeline                   | LM-014                         |
| LM-016  | 4     | AI provider abstraction and prompt registry                        | LM-015, LM-003                 |
| LM-017  | 4     | Batch orchestration, retry logic, and confidence handling          | LM-016                         |
| LM-018  | 4     | Output validation and CRM normalization rules                      | LM-017, LM-003                 |
| LM-019  | 5     | Results table, summary cards, skipped rows, and warnings UI        | LM-011, LM-018                 |
| LM-020  | 5     | Progress tracking and processing status UX                         | LM-019                         |
| LM-021  | 6     | Unit tests for shared, frontend, and backend logic                 | LM-003, LM-007, LM-014, LM-018 |
| LM-022  | 6     | Integration tests for API, parsing, and AI adapter behavior        | LM-015, LM-017, LM-018         |
| LM-023  | 6     | End-to-end tests for upload, preview, confirm, and results         | LM-011, LM-019, LM-020         |
| LM-024  | 6     | AI evaluation suite and ground-truth datasets                      | LM-016, LM-018                 |
| LM-025  | 6     | Accessibility, performance, and security hardening                 | LM-010, LM-013, LM-018, LM-023 |
| LM-026  | 7     | Documentation, diagrams, README, deployment, and release checklist | LM-004, LM-020, LM-025         |

---

## Task Status

| ID      | Status      | Last Updated | Notes                                                                                                |
| ------- | ----------- | ------------ | ---------------------------------------------------------------------------------------------------- |
| LM-001  | Done        | 2026-07-07   | Reproducible repository scaffold, workspace install, and dual-service startup verified               |
| LM-002  | Done        | 2026-07-07   | Monorepo package layout, shared tooling, and full verification gate completed                        |
| LM-003  | Done        | 2026-07-07   | Shared domain package with schemas, branded types, API compatibility tests, and single-entry exports |
| LM-004  | In Progress | 2026-07-07   | CI, hooks, Docker implementation complete; runtime Docker verification pending                       |
| LM-004A | Pending     | 2026-07-07   | Docker runtime verification once a Docker daemon is available                                        |
| LM-005  | Done        | 2026-07-07   | Env matrix, runtime config validation, and secret-handling guidance                                  |
| LM-006  | Done        | 2026-07-07   | Responsive app shell, design tokens, and shared UI primitives                                        |
| LM-007  | Done        | 2026-07-07   | Mature design system, theme tokens, and reusable primitives                                          |
| LM-008  | Done        | 2026-07-07   | Drag-and-drop upload workflow with validation and state machine                                      |
| LM-009  | Pending     | 2026-07-07   | Client-side CSV parsing                                                                              |
| LM-010  | Pending     | 2026-07-07   | Preview table and virtualization                                                                     |
| LM-011  | Pending     | 2026-07-07   | Confirm import flow                                                                                  |
| LM-012  | Pending     | 2026-07-07   | Express API bootstrap                                                                                |
| LM-013  | Pending     | 2026-07-07   | Logging and observability                                                                            |
| LM-014  | Pending     | 2026-07-07   | API validation and error envelope                                                                    |
| LM-015  | Pending     | 2026-07-07   | CSV ingestion and normalization                                                                      |
| LM-016  | Pending     | 2026-07-07   | AI provider abstraction and prompt registry                                                          |
| LM-017  | Pending     | 2026-07-07   | Batch orchestration and retries                                                                      |
| LM-018  | Pending     | 2026-07-07   | Output validation and normalization                                                                  |
| LM-019  | Pending     | 2026-07-07   | Results UI                                                                                           |
| LM-020  | Pending     | 2026-07-07   | Progress tracking UX                                                                                 |
| LM-021  | Pending     | 2026-07-07   | Unit test suite                                                                                      |
| LM-022  | Pending     | 2026-07-07   | Integration tests                                                                                    |
| LM-023  | Pending     | 2026-07-07   | End-to-end tests                                                                                     |
| LM-024  | Pending     | 2026-07-07   | AI evaluation suite                                                                                  |
| LM-025  | Pending     | 2026-07-07   | Hardening                                                                                            |
| LM-026  | Pending     | 2026-07-07   | Docs and release packaging                                                                           |

---

## Phase 0: Foundation

### LM-001: Repository Scaffolding And Workspace Initialization

**Objective**

- Create the initial repository structure and baseline project metadata.

**User Story**

- As a developer, I want a clean repository root so that the project can be developed, tested, and deployed consistently.

**Dependencies**

- None.

**Acceptance Criteria**

- Repository contains the spec and plan documents.
- Source directories for `apps`, `packages`, `docs`, `infra`, and `tests` exist.
- Root workspace is ready for TypeScript monorepo tooling.

**Test Cases Written Before Implementation**

- Verify the repository contains the expected top-level directories.
- Verify the root package manager workspace manifest resolves all workspace folders.

**Files Expected To Change**

- Create: `package.json`
- Create: `pnpm-workspace.yaml` or equivalent workspace file
- Create: `.gitignore`
- Create: `README.md`
- Create: `apps/web/`
- Create: `apps/api/`
- Create: `packages/`
- Create: `docs/`
- Create: `infra/`
- Create: `tests/`

**Estimated Effort**

- Small.

**Risks**

- Workspace layout may need adjustment once package tooling is selected.

**Definition Of Done**

- A fresh clone can identify the monorepo shape immediately.
- No implementation code depends on missing directories.

**Handover Notes**

- Document any workspace-manager choice here before moving to LM-002.

---

### LM-002: Monorepo Package Layout And Shared Tooling

**Objective**

- Establish the package structure, TypeScript config, and shared developer tooling.

**User Story**

- As a developer, I want consistent formatting, linting, and type checking so I can safely move across packages.

**Dependencies**

- LM-001.

**Acceptance Criteria**

- Monorepo contains base TypeScript configuration and per-package configs.
- Shared scripts exist for typecheck, lint, format, test, and dev.
- Packages are organized exactly enough to support the planned architecture.

**Test Cases Written Before Implementation**

- Verify typecheck runs at the root.
- Verify lint and format scripts resolve successfully in an empty scaffold.

**Files Expected To Change**

- Create: `tsconfig.base.json`
- Create: `tsconfig.json`
- Create: `eslint.config.*`
- Create: `prettier.config.*`
- Create: `apps/web/package.json`
- Create: `apps/api/package.json`
- Create: `packages/shared/package.json`
- Create: `packages/ai/package.json`
- Create: `packages/csv/package.json`
- Create: `packages/ui/package.json`

**Estimated Effort**

- Medium.

**Risks**

- Tooling mismatch between frontend and backend package needs.

**Definition Of Done**

- Shared tooling can be invoked from the repo root.
- Package boundaries are explicit and stable enough for implementation.

**Handover Notes**

- Capture any toolchain decisions that affect all later tasks.

---

### LM-003: Shared Types, Schemas, And Constants Package

**Objective**

- Define the canonical types, enums, and validation schemas used by the whole system.

**User Story**

- As a developer, I want one source of truth for CRM records and API contracts so frontend, backend, and tests stay aligned.

**Dependencies**

- LM-002.

**Acceptance Criteria**

- Shared package exports CRM types, API envelopes, allowed enums, and Zod schemas.
- Validation objects cover request and response payloads.
- Shared constants support status, data-source, and error-code constraints.

**Test Cases Written Before Implementation**

- Verify schema rejects unsupported `crm_status`.
- Verify schema accepts valid CRM records and rejects missing required fields.
- Verify API error envelope shape is consistent.

**Files Expected To Change**

- Create: `packages/shared/src/types/*.ts`
- Create: `packages/shared/src/schemas/*.ts`
- Create: `packages/shared/src/constants/*.ts`
- Create: `packages/shared/src/errors/*.ts`

**Estimated Effort**

- Medium.

**Risks**

- Schema drift if later backend logic is implemented before shared types are finalized.

**Definition Of Done**

- Shared types compile and are imported by at least one consumer package.
- Runtime validation covers the critical boundaries.

**Handover Notes**

- This package is the contract backbone for every later task.

---

### LM-004: CI Pipeline, Formatting, Hooks, And Docker Baseline

**Objective**

- Set up automated quality gates and a baseline container workflow.

**User Story**

- As a reviewer, I want automated checks so that only valid changes reach `main`.

**Dependencies**

- LM-002.

**Acceptance Criteria**

- CI runs lint, typecheck, and test commands.
- Husky and lint-staged enforce local quality checks.
- Docker baseline builds the workspace successfully.

**Test Cases Written Before Implementation**

- Verify CI fails when lint fails.
- Verify Docker build completes from a clean checkout.

**Files Expected To Change**

- Create: `.github/workflows/ci.yml`
- Create: `.husky/*`
- Create: `lint-staged` configuration
- Create: `Dockerfile`
- Create: `docker-compose.yml` or equivalent

**Estimated Effort**

- Medium.

**Risks**

- Hook and CI commands may diverge unless shared scripts are used.

**Definition Of Done**

- Quality gates run consistently in local and CI environments.

**Handover Notes**

- Record exact CI commands for later reference in the README.

---

### LM-004A: Docker Runtime Verification

**Objective**

- Verify the container images and compose stack at runtime in an environment with a working Docker daemon.

**User Story**

- As a maintainer, I want live Docker smoke tests so I can trust the deployment path beyond static configuration checks.

**Dependencies**

- LM-004.

**Acceptance Criteria**

- `docker build` succeeds for `apps/web`.
- `docker build` succeeds for `apps/api`.
- `docker compose up` starts successfully.
- Health endpoints return healthy.
- Environment variables are injected correctly.
- Containers communicate correctly.
- Images run as non-root.
- Multi-stage images build without warnings.

**Test Cases Written Before Implementation**

- Verify the Docker build commands succeed.
- Verify the compose stack reaches healthy status.
- Verify the API and web health endpoints respond from containers.

**Files Expected To Change**

- Possibly update: `apps/web/Dockerfile`
- Possibly update: `apps/api/Dockerfile`
- Possibly update: `docker-compose.yml`
- Possibly update: `.dockerignore`

**Estimated Effort**

- Small.

**Risks**

- Requires a machine with a running Docker daemon.

**Definition Of Done**

- Runtime Docker verification passes with the same configuration checked into the repository.

**Handover Notes**

- This task remains pending until a Docker-capable environment is available.

---

### LM-005: Environment Configuration Matrix And Secret Handling

**Objective**

- Define environment variables, defaults, and secret-handling rules for all environments.

**User Story**

- As an operator, I want environment-specific configuration so development, testing, and production behave predictably.

**Dependencies**

- LM-002.

**Acceptance Criteria**

- Environment matrix exists for dev, test, and prod.
- Required variables are documented and validated.
- Secret storage guidance is explicit.

**Test Cases Written Before Implementation**

- Verify missing required env vars fail startup with a clear error.
- Verify dev/test/prod overrides resolve correctly.

**Files Expected To Change**

- Create: `apps/web/.env.example`
- Create: `apps/api/.env.example`
- Create: `packages/shared/src/constants/config.ts`
- Create: `docs/superpowers/handover/current.md` scaffold if needed

**Estimated Effort**

- Small.

**Risks**

- Env-driven behavior can become opaque without a visible matrix and startup validation.

**Definition Of Done**

- Each environment can be bootstrapped from documentation alone.

**Handover Notes**

- Keep the matrix in sync with any later feature flags.

---

## Phase 1: Frontend Foundation

### LM-006: Frontend App Bootstrap And Responsive Shell

**Objective**

- Create the Next.js application shell and global responsive layout.

**User Story**

- As a user, I want a polished responsive app shell so the product feels production-ready on any screen.

**Dependencies**

- LM-002.

**Acceptance Criteria**

- Frontend app boots successfully.
- Layout supports mobile and desktop.
- Baseline routes render without errors.

**Test Cases Written Before Implementation**

- Verify the home page loads.
- Verify mobile viewport layout does not overflow horizontally.

**Files Expected To Change**

- Create: `apps/web/app/*`
- Create: `apps/web/components/*`
- Create: `apps/web/lib/*`

**Estimated Effort**

- Medium.

**Risks**

- Layout decisions may need refinement after upload and preview components exist.

**Definition Of Done**

- The app shell is stable enough to host the upload flow.

**Handover Notes**

- Include any layout primitives that later features should reuse.

**Implementation Notes**

- Introduced a token-driven UI package with composable primitives for container, section, surface, stack, grid, card, button, badge, dropzone, skeleton, empty state, and app shell.
- Built a responsive landing shell in the Next.js app with a strong upload centerpiece, KPI cards, state panels, and a table frame for future preview work.
- Added global styling primitives, accessibility foundations, reduced-motion support, and semantic landmarks.

**Verification**

- `pnpm --filter @leadmorph-ai/web typecheck`
- `pnpm --filter @leadmorph-ai/ui typecheck`
- `pnpm lint`
- `pnpm verify`

---

### LM-007: Design System, Theme Support, And Shared UI Primitives

**Objective**

- Establish the visual language, component primitives, and dark-mode support.

**User Story**

- As a user, I want a consistent and attractive interface that supports light and dark themes.

**Dependencies**

- LM-006.

**Acceptance Criteria**

- Design tokens or equivalents are defined.
- Core primitives exist for button, card, table, input, alert, and badge patterns.
- Theme toggle or system-based dark mode is supported.

**Test Cases Written Before Implementation**

- Verify theme persists across refresh.
- Verify core components render in both themes.

**Files Expected To Change**

- Create: `packages/ui/src/components/*`
- Create: `apps/web/styles/*`
- Create: theme configuration files

**Estimated Effort**

- Medium.

**Risks**

- Over-designing the component library before the actual screens are ready.

**Definition Of Done**

- UI primitives are reusable and visually coherent.

**Handover Notes**

- Favor composition-friendly components over one-off page styling.

**Implementation Notes**

- Expanded the `@leadmorph-ai/ui` package with a broader token system and documented primitive set for layout, form, feedback, and data display patterns.
- The app shell now consumes the shared UI package for the landing page, showing the design system in use rather than as a separate artifact.
- Visual regression validation was performed through browser screenshots at desktop and mobile widths.

**Verification**

- `pnpm --filter @leadmorph-ai/ui typecheck`
- `pnpm --filter @leadmorph-ai/web typecheck`
- `pnpm lint`
- `pnpm --filter @leadmorph-ai/web build`
- `pnpm verify` attempted but exceeded the available execution timeout in this environment

---

### LM-008: Upload UI With Drag-And-Drop And File Picker

**Objective**

- Build the CSV upload experience with both picker and drag-and-drop interaction.

**User Story**

- As a user, I want to select or drop a CSV file so I can begin the import flow quickly.

**Dependencies**

- LM-007.

**Acceptance Criteria**

- Drag-and-drop and file picker both work.
- Only CSV files are accepted at the UI level.
- Clear validation and loading states are visible.

**Test Cases Written Before Implementation**

- Verify drag-and-drop accepts a CSV file.
- Verify invalid file types show an error.
- Verify picker selection updates app state.

**Files Expected To Change**

- Create: `apps/web/features/upload/*`
- Create: `apps/web/components/upload/*`

**Estimated Effort**

- Small.

**Risks**

- Browser file APIs can behave differently across environments.

**Definition Of Done**

- Upload entry point is usable and accessible.

**Handover Notes**

- Keep upload state separate from preview state.

**Implementation Notes**

- Moved the upload workflow into `apps/web/features/upload` with a client-side state machine, validation helpers, telemetry events, and a dedicated UI card.
- Added drag-and-drop, file picker, reset behavior, file summary, estimated rows, validation messaging, and keyboard-accessible activation.
- Kept validation order aligned with the planned sequence: selected file, extension/MIME, size, readability placeholder, then preview integration later.

**Verification**

- `pnpm --filter @leadmorph-ai/web typecheck`
- `pnpm lint`
- `pnpm --filter @leadmorph-ai/web build`
- Browser visual verification on the local app
- `pnpm verify` remains pending because the current environment timed out before completion

---

## Phase 2: CSV Preview

### LM-009: Client-Side CSV Parsing And Preview Validation

**Objective**

- Parse CSV locally and validate the preview data before any backend call.

**User Story**

- As a user, I want to inspect the CSV rows immediately so I can catch obvious issues before import.

**Dependencies**

- LM-008.

**Acceptance Criteria**

- Preview parsing happens client-side.
- Preview data is validated before display.
- Parsing handles malformed CSV gracefully.

**Test Cases Written Before Implementation**

- Verify a valid CSV produces preview rows.
- Verify malformed CSV yields an actionable error.
- Verify no AI or backend processing starts during preview.

**Files Expected To Change**

- Create: `packages/csv/src/parse/*`
- Create: `apps/web/features/preview/*`

**Estimated Effort**

- Medium.

**Risks**

- Parsing edge cases may require incremental refinement.

**Definition Of Done**

- Preview data is available locally and safely.

**Handover Notes**

- Capture parser assumptions in code comments and docs.

---

### LM-010: Preview Table, Virtualization, And Error States

**Objective**

- Present the preview data in a responsive table with virtualization and robust error states.

**User Story**

- As a user, I want to scroll through preview rows comfortably so I can review large files.

**Dependencies**

- LM-009.

**Acceptance Criteria**

- Table supports horizontal and vertical scrolling.
- Sticky headers work where supported.
- Large datasets use virtualization.
- Errors are displayed clearly.

**Test Cases Written Before Implementation**

- Verify sticky header remains visible.
- Verify virtualization activates for large row counts.
- Verify error state renders when preview fails.

**Files Expected To Change**

- Create: `apps/web/components/table/*`
- Create: `packages/ui/src/components/table/*`

**Estimated Effort**

- Medium.

**Risks**

- Virtualization can complicate accessibility and responsive rendering.

**Definition Of Done**

- Preview table is readable, performant, and resilient.

**Handover Notes**

- Note any scroll or virtualization constraints for later accessibility review.

---

### LM-011: Confirm Import Flow And Backend Handoff

**Objective**

- Add the confirmation gate that triggers backend processing only after explicit user consent.

**User Story**

- As a user, I want to confirm the import before AI processing starts so I stay in control.

**Dependencies**

- LM-010.

**Acceptance Criteria**

- Confirm button is disabled until valid preview data exists.
- Backend request is only sent after confirmation.
- Loading state is visible while processing runs.

**Test Cases Written Before Implementation**

- Verify backend call does not happen before confirm.
- Verify confirm action sends one request only.
- Verify loading state appears during processing.

**Files Expected To Change**

- Modify: `apps/web/features/preview/*`
- Modify: `apps/web/features/upload/*`

**Estimated Effort**

- Small.

**Risks**

- Event sequencing bugs if preview and process state are not separated cleanly.

**Definition Of Done**

- Preview and processing are clearly separated in UX and code.

**Handover Notes**

- Keep backend request contract aligned with LM-014 and LM-018.

---

## Phase 3: Backend Foundation

### LM-012: Express API Bootstrap And Routing Structure

**Objective**

- Create the Express application structure and routing foundation.

**User Story**

- As a developer, I want a predictable backend skeleton so API behavior can be built incrementally.

**Dependencies**

- LM-002.

**Acceptance Criteria**

- API server starts successfully.
- Route structure is explicit and modular.
- Health or status endpoint exists for smoke checks.

**Test Cases Written Before Implementation**

- Verify server starts.
- Verify health endpoint returns success.

**Files Expected To Change**

- Create: `apps/api/src/index.ts`
- Create: `apps/api/src/routes/*`
- Create: `apps/api/src/controllers/*`

**Estimated Effort**

- Small.

**Risks**

- Route structure may need slight adjustment once validation and observability are added.

**Definition Of Done**

- Backend is bootable and ready for the remaining tasks.

**Handover Notes**

- Preserve a thin controller layer from the start.

---

### LM-013: Backend Logging, Request IDs, And Observability

**Objective**

- Add structured logging, request IDs, and observability hooks across the API.

**User Story**

- As an operator, I want traceable backend logs so I can debug imports and AI issues quickly.

**Dependencies**

- LM-012.

**Acceptance Criteria**

- Requests receive a request ID.
- Logs are structured JSON.
- AI batch and provider metadata can be attached to logs.
- Log levels are consistent.

**Test Cases Written Before Implementation**

- Verify request ID is generated or propagated.
- Verify logs include request and batch identifiers.

**Files Expected To Change**

- Create: `apps/api/src/middleware/request-id.ts`
- Create: `apps/api/src/utils/logger.ts`
- Create: observability helpers

**Estimated Effort**

- Small.

**Risks**

- Logging can accidentally expose sensitive data if context filtering is weak.

**Definition Of Done**

- A single request can be traced end-to-end through logs.

**Handover Notes**

- Document logging keys so future tasks do not invent new formats.

---

### LM-014: Shared API Schemas, Validation Middleware, And Error Envelope

**Objective**

- Enforce request and response shapes at the API boundary.

**User Story**

- As a developer, I want typed request validation so invalid inputs fail safely and predictably.

**Dependencies**

- LM-003, LM-012.

**Acceptance Criteria**

- Validation middleware uses shared schemas.
- Errors use the standardized envelope.
- Invalid payloads fail with clear messages.

**Test Cases Written Before Implementation**

- Verify invalid CSV upload requests fail validation.
- Verify error envelope includes code and message.

**Files Expected To Change**

- Create: `apps/api/src/validation/*`
- Create: `apps/api/src/middleware/error-handler.ts`

**Estimated Effort**

- Medium.

**Risks**

- Response schema drift if the UI contract changes without shared updates.

**Definition Of Done**

- The backend refuses malformed inputs cleanly.

**Handover Notes**

- Keep this middleware in the request path for all later endpoints.

---

### LM-015: CSV Ingestion Service And Normalization Pipeline

**Objective**

- Build the backend CSV parsing, normalization, and row extraction service.

**User Story**

- As the system, I want to read messy CSV files reliably so the AI layer receives usable records.

**Dependencies**

- LM-014.

**Acceptance Criteria**

- CSV can be parsed into normalized row objects.
- Duplicate columns, malformed rows, and encoding issues are handled per spec.
- Skippable rows are recognized early.

**Test Cases Written Before Implementation**

- Verify duplicate columns are preserved.
- Verify missing email/mobile rows are flagged for skipping.
- Verify encoding and malformed-file cases fail safely.

**Files Expected To Change**

- Create: `apps/api/src/services/csv-ingestion/*`
- Create: `packages/csv/src/normalize/*`

**Estimated Effort**

- Medium.

**Risks**

- CSV parsing assumptions may differ between preview and backend.

**Definition Of Done**

- Backend can produce stable normalized rows from representative fixtures.

**Handover Notes**

- Reuse the shared CSV semantics from the preview layer where possible.

---

## Phase 4: AI Processing

### LM-016: AI Provider Abstraction And Prompt Registry

**Objective**

- Introduce provider-agnostic AI access and prompt versioning.

**User Story**

- As a developer, I want interchangeable AI providers so the system can evolve without domain rewrites.

**Dependencies**

- LM-015, LM-003.

**Acceptance Criteria**

- Provider interface exists.
- Prompt registry supports versioned prompts.
- Prompt version metadata is accessible for logging and eval.

**Test Cases Written Before Implementation**

- Verify provider adapter contract can be mocked.
- Verify prompt version selection returns the expected prompt text.

**Files Expected To Change**

- Create: `packages/ai/src/providers/*`
- Create: `packages/ai/src/prompts/*`
- Create: `packages/ai/src/evaluation/*`

**Estimated Effort**

- Medium.

**Risks**

- Prompt drift if versioning is not enforced consistently.

**Definition Of Done**

- The backend can request extraction through an adapter rather than a hardcoded provider.

**Handover Notes**

- Record prompt version IDs in logs and evaluations.

---

### LM-017: Batch Orchestration, Retry Logic, And Confidence Handling

**Objective**

- Add the batching engine, retry policy, and confidence-aware handling for AI output.

**User Story**

- As the system, I want to process large or messy files in batches so extraction is reliable and resilient.

**Dependencies**

- LM-016.

**Acceptance Criteria**

- Rows are grouped into batches within configured constraints.
- Transient failures are retried with backoff.
- Confidence information is captured or downgraded per spec.

**Test Cases Written Before Implementation**

- Verify batch sizing respects configured constraints.
- Verify transient failures retry up to the configured maximum.
- Verify confidence metadata is preserved or flagged.

**Files Expected To Change**

- Create: `packages/ai/src/batching/*`
- Modify: `apps/api/src/services/*`

**Estimated Effort**

- Medium.

**Risks**

- Batch heuristics may need tuning based on representative real files.

**Definition Of Done**

- AI work can run in controlled, traceable batches.

**Handover Notes**

- Keep retry counters and batch IDs visible in logs.

---

### LM-018: Output Validation And CRM Normalization Rules

**Objective**

- Validate AI output and convert it into the final GrowEasy CRM record shape.

**User Story**

- As a reviewer, I want deterministic CRM output so the extracted records are trustworthy.

**Dependencies**

- LM-017, LM-003.

**Acceptance Criteria**

- AI output is schema-validated before use.
- Allowed enums are enforced.
- Skip rules, date rules, and note aggregation rules are implemented.

**Test Cases Written Before Implementation**

- Verify unsupported statuses are rejected or blanked per policy.
- Verify missing email/mobile records are skipped.
- Verify extra phones/emails move into notes.

**Files Expected To Change**

- Create: `apps/api/src/services/output-normalization/*`
- Create: `packages/shared/src/utils/*`

**Estimated Effort**

- Medium.

**Risks**

- AI output may vary in shape and require strict guardrails.

**Definition Of Done**

- AI output becomes a valid, predictable CRM dataset.

**Handover Notes**

- This task is the enforcement layer for the assignment rules.

---

## Phase 5: Results

### LM-019: Results Table, Summary Cards, Skipped Rows, And Warnings UI

**Objective**

- Display import results clearly after backend processing completes.

**User Story**

- As a user, I want to see what was imported and what was skipped so I can trust the result.

**Dependencies**

- LM-011, LM-018.

**Acceptance Criteria**

- Results table renders successfully parsed CRM records.
- Summary cards show imported and skipped counts.
- Skipped rows and warnings are visible.

**Test Cases Written Before Implementation**

- Verify result table renders mapped records.
- Verify skipped rows show reasons.
- Verify summary counts match backend response.

**Files Expected To Change**

- Create: `apps/web/features/results/*`
- Create: `apps/web/components/results/*`

**Estimated Effort**

- Medium.

**Risks**

- Complex result states may make the UI feel crowded unless the layout is disciplined.

**Definition Of Done**

- Users can understand the import outcome at a glance.

**Handover Notes**

- Keep the result view aligned to the backend contract exactly.

---

### LM-020: Progress Tracking And Processing Status UX

**Objective**

- Add visible progress feedback for long-running batch processing.

**User Story**

- As a user, I want progress indicators so I know the import is still running.

**Dependencies**

- LM-019.

**Acceptance Criteria**

- Progress state is shown while processing.
- Errors and completion states are distinct.
- Long-running operations feel responsive.

**Test Cases Written Before Implementation**

- Verify progress state appears during processing.
- Verify completion clears loading state.
- Verify error state is distinct from progress.

**Files Expected To Change**

- Modify: `apps/web/features/results/*`
- Modify: `apps/web/components/*`

**Estimated Effort**

- Small.

**Risks**

- Progress can be misleading if backend cannot provide granular checkpoints; keep messaging honest.

**Definition Of Done**

- Processing status is visible and understandable.

**Handover Notes**

- If backend progress events are added later, keep the UI contract backward compatible.

---

## Phase 6: Hardening

### LM-021: Unit Tests For Shared, Frontend, And Backend Logic

**Objective**

- Build a focused unit test suite covering the most important deterministic logic.

**User Story**

- As a maintainer, I want fast tests so I can change code confidently.

**Dependencies**

- LM-003, LM-007, LM-014, LM-018.

**Acceptance Criteria**

- Shared schemas, parser helpers, prompt builders, and normalizers are tested.
- UI component logic has focused tests where behavior is non-trivial.

**Test Cases Written Before Implementation**

- Write failing tests for each critical helper before code changes.

**Files Expected To Change**

- Create: `tests/unit/*`
- Create: package-local test files

**Estimated Effort**

- Medium.

**Risks**

- Unit test scope can explode unless kept narrowly focused on deterministic behavior.

**Definition Of Done**

- Core logic is covered by fast, stable tests.

**Handover Notes**

- Prefer small, behavior-specific tests rather than broad snapshots.

---

### LM-022: Integration Tests For API, Parsing, And AI Adapter Behavior

**Objective**

- Validate cross-layer behavior with mocked providers and representative file fixtures.

**User Story**

- As a reviewer, I want integration coverage so I know the system components work together.

**Dependencies**

- LM-015, LM-017, LM-018.

**Acceptance Criteria**

- API request flow works end-to-end within the backend.
- Mock AI calls produce the expected structured output.
- Retry and error handling are exercised.

**Test Cases Written Before Implementation**

- Create failing integration tests for happy path and failure path imports.

**Files Expected To Change**

- Create: `tests/integration/*`
- Create: backend integration fixtures

**Estimated Effort**

- Medium.

**Risks**

- Fixtures must remain small enough to be readable and maintainable.

**Definition Of Done**

- Backend behavior is proven across the major request path.

**Handover Notes**

- Keep integration fixtures versioned and representative of the assignment examples.

---

### LM-023: End-To-End Tests For Upload, Preview, Confirm, And Results

**Objective**

- Validate the full user journey in the browser.

**User Story**

- As a user, I want the complete workflow to work reliably from upload to results.

**Dependencies**

- LM-011, LM-019, LM-020.

**Acceptance Criteria**

- Upload, preview, confirm, processing, and results all work in one browser flow.
- Invalid file and backend error paths are covered.

**Test Cases Written Before Implementation**

- Write e2e tests for drag-and-drop upload, picker upload, confirm flow, and result rendering.

**Files Expected To Change**

- Create: `tests/e2e/*`
- Create: Playwright config and fixtures

**Estimated Effort**

- Medium.

**Risks**

- E2E flakiness if timing and network mocks are not carefully controlled.

**Definition Of Done**

- The main user journey is tested in a realistic browser environment.

**Handover Notes**

- Prefer deterministic test data and stable selectors.

---

### LM-024: AI Evaluation Suite And Ground-Truth Datasets

**Objective**

- Measure extraction quality against representative datasets using quantitative metrics.

**User Story**

- As a product owner, I want AI quality metrics so I can judge whether prompt changes improve extraction.

**Dependencies**

- LM-016, LM-018.

**Acceptance Criteria**

- Ground-truth datasets exist.
- Precision, recall, field-level accuracy, hallucination rate, enum compliance, and skip-rule accuracy are measurable.
- Prompt versions can be compared across datasets.

**Test Cases Written Before Implementation**

- Define evaluation cases and expected field outputs before running the evaluator.

**Files Expected To Change**

- Create: `tests/ai-evals/*`
- Create: `packages/ai/src/evaluation/*`

**Estimated Effort**

- Medium.

**Risks**

- AI evals need good reference data or they become misleading.

**Definition Of Done**

- Prompt and provider changes can be evaluated quantitatively.

**Handover Notes**

- Record metric baselines in the handover.

---

### LM-025: Accessibility, Performance, And Security Hardening

**Objective**

- Harden the product against usability, performance, and security regressions.

**User Story**

- As a user and operator, I want the app to be fast, accessible, and safe.

**Dependencies**

- LM-010, LM-013, LM-018, LM-023.

**Acceptance Criteria**

- Key accessibility checks pass.
- Performance targets are validated against representative loads.
- Security review items from the spec are implemented or explicitly mitigated.

**Test Cases Written Before Implementation**

- Add accessibility checks for major UI states.
- Add performance smoke checks for 10 MB files.
- Add security-focused test cases for formula injection and file validation.

**Files Expected To Change**

- Modify: UI components and backend middleware as needed
- Create: `tests/security/*`

**Estimated Effort**

- Medium to large.

**Risks**

- Hardening can reveal issues that require minor upstream refactors.

**Definition Of Done**

- The application satisfies the measurable targets and security constraints in the spec.

**Handover Notes**

- Document any remaining risks and whether they are acceptable or deferred.

---

## Phase 7: Release

### LM-026: Documentation, Diagrams, README, Deployment, And Release Checklist

**Objective**

- Finalize documentation, deployment readiness, and release packaging.

**User Story**

- As a reviewer, I want clear documentation and a working deployment so I can evaluate the project quickly.

**Dependencies**

- LM-004, LM-020, LM-025.

**Acceptance Criteria**

- README includes setup, run, test, and deploy instructions.
- Architecture diagrams are present and current.
- Deployment target is configured and validated.
- Submission checklist is complete.

**Test Cases Written Before Implementation**

- Verify README instructions are sufficient to bootstrap the repo.
- Verify deployment smoke test passes.

**Files Expected To Change**

- Create or modify: `README.md`
- Create: `docs/superpowers/diagrams/*`
- Create: deployment manifests

**Estimated Effort**

- Small to medium.

**Risks**

- Documentation can drift if not updated alongside implementation.

**Definition Of Done**

- A new reviewer can understand, run, and validate the product from scratch.

**Handover Notes**

- Finalize changelog, release tag, and any submission-specific notes here.

---

## Execution Rules

- Every task must be completed in order unless a dependency is explicitly satisfied earlier and the task is independently safe to run.
- Each task should be treated as a mini work item with its own tests, review, and handover update.
- Update the spec before any implementation change if the planned behavior changes.
- Keep commits small and reference task IDs in commit messages, changelog entries, ADRs, and handover notes.

## Definition Of Done For The Plan

- All tasks have unique IDs and concrete acceptance criteria.
- Every task is independently completable and reviewable.
- The sequence covers the full assignment in the required implementation order.
- The plan is ready for task-by-task execution with subagents or inline work.
