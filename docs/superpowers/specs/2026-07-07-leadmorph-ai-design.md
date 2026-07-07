# LeadMorph-AI Design Specification

> **Source of truth:** This document is the authoritative specification for LeadMorph-AI. Any future implementation change must first update this spec before code is modified.

**Project:** LeadMorph-AI

**Goal:** Build a production-grade SaaS application that accepts arbitrary valid CSV lead exports, previews them locally, then uses AI to map rows into GrowEasy CRM records with high accuracy, strong validation, and clear UX.

**Architecture:** A monorepo with a Next.js frontend, an Express backend, and shared TypeScript contracts. The frontend handles file upload and CSV preview entirely client-side, while the backend owns parsing, batching, AI extraction, normalization, and structured JSON response generation. Core domain rules are isolated from transport and provider code so prompts, validation, and provider adapters can evolve independently.

**Tech Stack:** Next.js, React, TypeScript, Express, Node.js, Zod, CSV parser library, AI provider SDK, testing stack for unit/integration/e2e, Docker.

---

## 1. Context And Assumptions

The assignment PDF is the single source of truth for functional and non-functional requirements. The repository was empty at the start of this work, so the implementation is treated as a fresh greenfield build rather than a modification of existing production code.

Assumptions made where the PDF is silent:

- No authentication, billing, org management, or persistence is required for the assignment deliverable.
- The first release can be stateless; any persistence for audit/retry/history is a later extensibility point.
- The backend will use a single AI provider initially, behind an abstraction that supports OpenAI, Gemini, Claude, or equivalent models.
- The UI will support English only unless future requirements add localization.
- CSV uploads are processed synchronously for preview and then asynchronously/streamed in backend batches if file size or latency requires it.

## 2. Requirements Source Summary

The assignment requires:

- A responsive web application.
- CSV upload via drag-and-drop and file picker.
- Local preview of uploaded rows before AI processing.
- A confirm step that is required before backend invocation.
- AI-powered mapping of arbitrary CSV layouts into GrowEasy CRM records.
- Structured JSON output with successful records, skipped records, totals, and error handling.
- Support for allowed CRM statuses and allowed data source values.
- Skip records missing both email and mobile number.
- Modern UI, loading states, error handling, and responsive tables.
- Bonus features such as drag-and-drop, progress indicators, streaming/incremental parsing, retries, virtualization, dark mode, tests, Docker, deployment, and a strong README.

## 3. Functional Requirements

### 3.1 Frontend

- Users can upload a valid CSV file using drag-and-drop or a file picker.
- The app parses CSV locally after upload and displays a preview of rows.
- Preview is shown in a beautiful responsive table with horizontal scrolling, vertical scrolling, and sticky headers where practical.
- No AI request happens during preview.
- A Confirm Import button is available only after a valid file is loaded and previewed.
- Only after confirmation does the frontend call the backend API.
- The parsed result is displayed in a second responsive table.
- The result view shows successfully parsed records, skipped records, total imported, and total skipped.
- The UI provides loading, progress, and error states.

### 3.2 Backend

- Accept any valid CSV file.
- Do not assume fixed column names or layout.
- Parse CSV into records.
- Send records to an AI model in batches.
- Map available fields into GrowEasy CRM format.
- Return extracted CRM records in structured JSON.
- Enforce allowed values for `crm_status` and `data_source`.
- Ensure `created_at` is convertible by `new Date(created_at)`.
- Preserve useful extra information in `crm_note`.
- Use the first email/mobile when multiples exist, moving remaining values into `crm_note`.
- Skip records without either email or mobile.
- Keep CSV row integrity and avoid introducing unintended line breaks.

### 3.3 Product Delivery

- Provide a publicly hosted application.
- Provide a public GitHub repository.
- Provide a README with setup instructions.
- Include the applicant position in the submission materials, though this is a deliverable packaging requirement rather than an app feature.

## 4. Non-Functional Requirements

### 4.1 Qualitative Requirements

- Responsive UI across desktop and mobile.
- Production-grade maintainability and modularity.
- Strong typing with shared contracts.
- High-quality error messages and graceful failure modes.
- Security-conscious file handling and prompt design.
- Extensibility for other AI providers and future persistence.
- Testability at unit, integration, end-to-end, and AI-evaluation levels.
- Clear documentation and handover continuity.

### 4.2 Measurable Targets

- Preview the first 100 rows within 1 second for a 10 MB CSV on a typical developer laptop.
- API P95 latency target for a single batch: under 3 seconds excluding provider latency, under 12 seconds including provider latency for normal files.
- Maximum supported upload size: 25 MB in the initial production release.
- Frontend preview memory budget: no more than 150 MB additional browser memory for a 10 MB CSV under normal conditions.
- Backend request memory budget: no more than 256 MB additional resident memory for a typical 10 MB CSV import.
- AI retry timeout per batch: 30 seconds hard timeout before retry decisions.
- AI batch size target: 25 to 75 rows per batch, adjusted by token estimate and row width.
- AI retries: maximum 3 attempts per batch with exponential backoff and jitter.
- CSV parse error response target: under 500 ms for malformed file rejection after upload completes.

## 4.3 Observability Requirements

- Structured JSON logging for all backend requests, batch operations, and AI calls.
- Every request must carry a request ID propagated from frontend to backend and into logs.
- Every AI batch must carry a batch ID and import ID.
- AI call tracing must record provider, model, prompt version, batch size, retry count, duration, and outcome.
- Metrics must track request count, success count, error count, parse failures, retry count, AI timeout count, batch latency, and total import duration.
- Logs must use levels `debug`, `info`, `warn`, and `error`.
- Error events must include sanitized context and avoid leaking raw secrets or full prompt payloads.

## 5. Complete Requirement Traceability Matrix

| Assignment Requirement | Planned Implementation | Planned Test Cases |
| --- | --- | --- |
| Responsive web application | Next.js frontend with responsive layout, adaptive tables, and mobile-first styling | Viewport responsiveness tests, layout snapshots, Playwright navigation on mobile and desktop |
| Upload CSV | Drag-and-drop zone and file picker | Unit tests for file acceptance, e2e upload flow |
| Parse CSV locally | Client-side CSV parsing for preview only | Unit tests for parser wrapper, malformed input cases |
| Show preview of uploaded rows | Preview table component | Component tests for table rendering, overflow handling |
| Beautiful responsive table | Styled table with sticky header and scroll containers | Visual regression, e2e scroll behavior |
| No AI processing during preview | Preview pipeline separated from backend call | Integration test ensuring no network request before confirm |
| Confirm button triggers backend | Confirm action dispatches processing request | e2e test verifying request only after click |
| Display parsed result | Results table and summary cards | Component and e2e tests for result rendering |
| Show skipped records | Skipped-record panel/table | Unit tests for skipped state rendering |
| Accept any valid CSV | Backend CSV parser tolerant of layout and delimiters | Unit tests for parser acceptance and row extraction |
| Do not assume fixed columns | Schema discovery and AI mapping | Prompt evaluation tests with varied headers |
| Parse CSV into records | CSV ingestion service | Integration tests with sample CSV fixtures |
| AI extraction in batches | Batch orchestration service | Unit tests for batching, integration test for batch sequencing |
| Return structured JSON | Response schema validation | Contract tests for response format |
| Allowed CRM statuses only | Enum validation and prompt constraints | Unit tests for enum enforcement, AI eval tests |
| Allowed data sources only | Enum validation and prompt constraints | Unit tests for source normalization |
| created_at convertible by Date | Date normalization and validation | Unit tests with valid and invalid date formats |
| crm_note captures extras | Note aggregation rule | Unit tests for note composition |
| Use first email/mobile only | Deduplication and note carry-forward | Unit tests for extraction prioritization |
| Skip invalid records without email/mobile | Validation pipeline | Unit tests and integration tests with invalid records |
| Batch processing | Batching strategy in backend | Unit tests for batch sizing and ordering |
| Error handling | Structured error envelopes | Contract tests for validation and processing errors |
| Loading/progress states | Frontend state machine and progress UI | E2e tests and component state tests |
| Drag-and-drop bonus | Dropzone interaction | e2e tests with file drop |
| Retry mechanism bonus | Retry orchestration for failed AI batches | Integration tests simulating transient provider errors |
| Streaming/incremental parsing bonus | Streaming parser path for large files | Performance-oriented integration test with large fixture |
| Virtualized table bonus | Virtualized list/table for large preview/result sets | Component test and performance smoke test |
| Dark mode bonus | Theme system with light/dark support | UI tests for theme toggle and persistence |
| Unit tests bonus | Jest/Vitest-style unit suite | Coverage for domain, prompts, adapters |
| Docker setup bonus | Dockerfile and compose manifest | Build test in CI and local smoke test |
| Deployment bonus | Environment-ready app configuration | Deployment smoke checklist |
| README bonus | Setup and usage documentation | Documentation review checklist |

## 6. System Architecture

### 6.1 Component Diagram

```mermaid
flowchart LR
    U[User] --> UI[Next.js Frontend]
    UI -->|preview CSV locally| CSVP[Client CSV Parser]
    UI -->|confirm import| API[Express API]
    API --> VAL[Validation Layer]
    VAL --> PARSE[CSV Ingestion Service]
    PARSE --> BATCH[Batch Orchestrator]
    BATCH --> PROMPT[Prompt Builder]
    PROMPT --> AI[AI Provider Adapter]
    AI --> NORM[Normalization Engine]
    NORM --> RESP[Structured Response Builder]
    RESP --> UI
    API --> ERR[Error Mapping]
    ERR --> UI
```

### 6.2 Data Flow Diagram

```mermaid
flowchart TD
    A[Uploaded CSV] --> B[Client-side parse for preview]
    B --> C[User reviews rows]
    C --> D[User confirms import]
    D --> E[Backend receives file or parsed payload]
    E --> F[CSV parsing and row normalization]
    F --> G[Batching]
    G --> H[AI extraction per batch]
    H --> I[Schema validation and normalization]
    I --> J[Successful records]
    I --> K[Skipped records]
    J --> L[JSON response]
    K --> L
```

### 6.3 Request Lifecycle Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant A as AI Provider

    U->>F: Upload CSV
    F->>F: Parse locally and show preview
    U->>F: Confirm import
    F->>B: POST upload/process request
    B->>B: Validate and parse CSV
    B->>B: Split into batches
    loop for each batch
        B->>A: Send prompt + batch payload
        A-->>B: Structured extraction response
        B->>B: Validate, normalize, retry on transient failure
    end
    B-->>F: Structured JSON result
    F->>U: Render parsed and skipped records
```

## 7. Monorepo Folder Structure

```text
LeadMorph-AI/
  apps/
    web/
      app/
      components/
      features/
      lib/
      styles/
      tests/
      public/
    api/
      src/
        config/
        controllers/
        domain/
        middleware/
        routes/
        services/
        adapters/
        utils/
        validation/
      tests/
  packages/
    shared/
      src/
        types/
        schemas/
        constants/
        errors/
        utils/
    ai/
      src/
        prompts/
        providers/
        batching/
        evaluation/
    csv/
      src/
        parse/
        normalize/
        detect/
        fixtures/
    ui/
      src/
        components/
        hooks/
        styles/
  docs/
    superpowers/
      specs/
      plans/
      handover/
      decisions/
      changelog/
  infra/
    docker/
    deployment/
  tests/
    fixtures/
    e2e/
    ai-evals/
  scripts/
```

## 8. API Contract Specification

### 8.1 Endpoints

#### `POST /api/v1/imports/process`

Purpose: Parse, batch, AI-extract, normalize, and return CRM records.

Request options:

- `multipart/form-data` with `file`, or
- JSON with a server-generated preview token and cached file reference if introduced later.

The initial implementation does not require a backend preview endpoint because the frontend already performs local preview parsing. A preview endpoint may be introduced later only if server-side validation, very large-file handling, or future upload persistence requires it.

Response:

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalRows": 120,
      "imported": 108,
      "skipped": 12
    },
    "records": [
      {
        "created_at": "2026-05-13T14:20:48.000Z",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "country_code": "+91",
        "mobile_without_country_code": "9876543210",
        "company": "GrowEasy",
        "city": "Mumbai",
        "state": "Maharashtra",
        "country": "India",
        "lead_owner": "test@gmail.com",
        "crm_status": "GOOD_LEAD_FOLLOW_UP",
        "crm_note": "Client is asking to reschedule demo",
        "data_source": "",
        "possession_time": "",
        "description": ""
      }
    ],
    "skippedRecords": [
      {
        "rowIndex": 7,
        "reason": "missing_email_and_mobile",
        "raw": {"full_name": "Unknown"}
      }
    ],
    "warnings": []
  }
}
```

### 8.2 Error Format

All API errors use a consistent envelope:

```json
{
  "success": false,
  "error": {
    "code": "INVALID_CSV",
    "message": "The uploaded file could not be parsed as a valid CSV.",
    "details": {
      "line": 14,
      "column": "email"
    },
    "requestId": "req_12345"
  }
}
```

Error code categories:

- `VALIDATION_ERROR`
- `INVALID_CSV`
- `FILE_TOO_LARGE`
- `UNSUPPORTED_MEDIA_TYPE`
- `AI_PROVIDER_ERROR`
- `AI_TIMEOUT`
- `AI_RETRY_EXHAUSTED`
- `RATE_LIMITED`
- `INTERNAL_SERVER_ERROR`

## 9. Shared TypeScript Types And Validation Strategy

### 9.1 Shared Types

The `packages/shared` package will define:

- `CRMRecord`
- `SkippedRecord`
- `ImportSummary`
- `ImportPreviewResponse`
- `ImportProcessResponse`
- `ApiErrorResponse`
- `CsvPreviewRow`
- `BatchJob`
- `AiExtractionInput`
- `AiExtractionOutput`
- `AllowedCrmStatus`
- `AllowedDataSource`

### 9.2 Validation Strategy

- Runtime validation with Zod on every network boundary.
- Static typing with TypeScript for compile-time guarantees.
- Schema-first design so API handlers, AI adapters, and tests all share the same contract.
- Parse/normalize at the edge, then pass typed domain objects through the internal pipeline.
- Validate AI output before it reaches the UI.
- Reject or downgrade malformed fields instead of allowing silent corruption.

## 9.3 Configuration Matrix

| Setting | Development | Testing | Production |
| --- | --- | --- | --- |
| AI provider | Stub or low-cost provider | Mocked provider or deterministic sandbox | Approved production provider |
| Model name | Dev-safe model | Test-safe model | Production model |
| Max upload size | 25 MB | 10 MB unless fixture needs more | 25 MB |
| Max preview rows | 100 | 100 | 100 |
| AI batch size | 10 to 25 rows | 10 to 25 rows | 25 to 75 rows |
| AI retries | 1 to 2 | 2 | 3 |
| AI timeout | 15 seconds | 15 seconds | 30 seconds |
| Rate limit | Relaxed | Relaxed | Strict |
| Feature flags | All local flags enabled | Deterministic flags | Safe production defaults |
| Logging level | debug | info | info or warn |

## 9.4 Prompt Versioning

- Prompts are versioned as immutable artifacts such as `lead-extraction.v1`, `lead-extraction.v2`, and so on.
- Every prompt version records the rationale, expected behavioral change, and validation evidence.
- Prompt changes must be reviewed like code changes and referenced in the decision log and handover.
- AI evaluation reports must identify the prompt version used.

## 10. AI Extraction Pipeline

### 10.1 Pipeline Stages

1. Normalize raw CSV rows into a canonical intermediate row format.
2. Detect likely field semantics from headers and sampled values.
3. Group rows into batches sized for token and latency limits.
4. Select the active prompt version from the prompt registry.
5. Build a provider-neutral prompt with explicit instructions and schema.
6. Call the AI provider with strict output formatting expectations.
7. Validate response structure and field constraints.
8. Normalize values to CRM schema.
9. Attach extraction warnings and confidence metadata.
10. Retry transient provider failures within configured limits.
11. Emit structured results and skipped-record reasons.

### 10.2 Prompt Design

Prompt should include:

- The CRM schema and allowed enums.
- Explicit rules for first email/mobile preference.
- Rules for extras being appended to `crm_note`.
- Examples of good mappings and edge cases.
- Instruction to preserve unknown useful content in notes.
- Strong prohibition against inventing fields not present in the data.
- A structured output schema the model must follow.

The prompt will be provider-agnostic and assembled from reusable templates so tests can snapshot the exact text. Prompt text, examples, and schema instructions will be versioned and stored separately from application logic.

### 10.3 Batching Strategy

- Batch by estimated token count and row count.
- Keep record order stable across batches.
- Prefer smaller batches when the input is messy or high variance.
- Allow dynamic adjustment when rows are unusually wide.
- Preserve batch identifiers to support retries and traceability.

### 10.4 Retry Mechanism

- Retry transient provider failures such as timeouts, rate limits, and 5xx responses.
- Use exponential backoff with jitter.
- Cap retries per batch.
- Persist batch failure metadata in memory for the request lifecycle and in logs for observability.
- Do not retry validation failures or malformed model output without prompt correction logic.

### 10.5 Confidence Handling

- The AI response may include confidence indicators per field or per record.
- Low-confidence values are preserved only if schema-valid and are flagged in warnings.
- When confidence is too low and critical fields are ambiguous, prefer skipping or partial extraction instead of fabricating data.
- Confidence is surfaced internally for future product analytics but can be hidden in the initial UI if not needed.

## 11. CSV Parsing Strategy

### 11.1 Normal Cases

- Parse standard comma-delimited CSV with headers.
- Support quoted values, escaped quotes, and embedded commas.
- Trim surrounding whitespace where safe.

### 11.2 Malformed Files

- Reject structurally invalid CSV with actionable errors.
- Surface line and column context when available.
- Tolerate minor issues like trailing whitespace or empty rows.

### 11.3 Unknown Schemas

- Never rely on fixed column names alone.
- Infer likely semantics from header names, sample values, and value patterns.
- Send ambiguous mappings to the AI layer for resolution.

### 11.4 Duplicate Columns

- Preserve all duplicated columns in the intermediate representation.
- Use positional disambiguation and let AI/context decide precedence.
- If a duplicate causes a collision in the final schema, record a warning and prefer the most semantically plausible source.

### 11.5 Encoding Issues

- Attempt UTF-8 first.
- Handle BOM when present.
- Detect and report unsupported or corrupted encodings clearly.
- Preserve unknown characters instead of dropping them when possible.

### 11.6 Very Large Datasets

- Use streaming or incremental parsing where supported.
- Avoid loading unbounded files fully into memory when not necessary.
- Preview only the first N rows client-side.
- Process backend batches incrementally and return progress metadata.
- Introduce virtualization in the UI for large tables.

## 12. Edge Case Catalogue

| Scenario | Expected Behavior |
| --- | --- |
| Empty file | Reject with `INVALID_CSV` |
| File is not CSV | Reject with `UNSUPPORTED_MEDIA_TYPE` or `INVALID_CSV` |
| CSV has only headers | Preview headers, return zero result rows, no AI call or empty processing result |
| Rows missing email and mobile | Skip the row and record `missing_email_and_mobile` |
| Multiple emails in one cell | Use the first email, move the rest into `crm_note` |
| Multiple mobiles in one cell | Use the first mobile, move the rest into `crm_note` |
| Ambiguous crm_status | Map only to allowed enum or leave blank if unclear |
| Ambiguous data_source | Map only to allowed enum or leave blank if unclear |
| Invalid date value | Mark field invalid, skip or blank the field depending on row validity |
| Duplicate headers | Preserve and disambiguate by position and context |
| Extra unknown columns | Ignore for schema, preserve useful values in notes when relevant |
| Very wide row | Batch conservatively and show partial preview if needed |
| AI provider timeout | Retry then fail gracefully with `AI_TIMEOUT` or `AI_RETRY_EXHAUSTED` |
| AI returns invalid JSON | Retry with correction prompt once policy allows, else fail batch |
| AI invents unsupported enum value | Coerce to blank or reject the field |
| Row has line breaks in cells | Preserve escaped form so output remains valid |
| Encoded special characters | Preserve during parsing and rendering |
| Extremely large file | Use incremental processing and virtualization |
| Empty cells across a record | Keep blanks, do not fabricate data |
| Header-less CSV | Attempt row shape inference, but reject if semantics are too ambiguous |

## 13. Testing Strategy

### 13.1 Unit Tests

Cover:

- CSV normalization helpers.
- Header inference logic.
- Batch splitting.
- Prompt rendering.
- Allowed enum validation.
- Date normalization.
- Note aggregation.
- Error mapping.
- Shared schema validators.

### 13.2 Integration Tests

Cover:

- Upload request handling.
- CSV parsing to internal row objects.
- AI provider adapter contract using mocked responses.
- Retry behavior on transient failures.
- Response shaping and validation.

### 13.3 End-to-End Tests

Cover:

- File upload through drag-and-drop.
- File upload through picker.
- Preview rendering.
- Confirm import gating.
- Backend call after confirmation only.
- Result rendering and summary counts.
- Error display for invalid files and provider failures.

### 13.4 AI Evaluation Tests

Cover:

- Prompt accuracy on varied CSV schemas.
- Mapping quality on messy datasets.
- Enum compliance.
- Skip rule compliance.
- Confidence and hallucination resistance.
- Regression examples from representative CSV exports.

### 13.5 Test Data Strategy

- Maintain canonical CSV fixtures for Facebook ads, Google Ads, CRM exports, real estate leads, and manually created sheets.
- Include malformed and adversarial fixtures.
- Snapshot prompt text and expected structured output for deterministic evaluation.

## 14. Security Considerations

- Validate file type, size, and content before processing.
- Restrict upload size to protect memory and provider cost.
- Sanitize file names and never trust client metadata.
- Validate MIME type and file magic bytes, not just the extension.
- Treat CSV cells as untrusted input.
- Protect against CSV formula injection by prefixing dangerous leading characters (`=`, `+`, `-`, `@`) when exporting or rendering downloadable CSV content.
- Prevent prompt injection by clearly separating instructions from user data and never echoing raw instructions from the CSV into system-level directives.
- Include prompt injection examples in AI evaluation fixtures and maintain explicit mitigation rules for untrusted text.
- Use strict output schemas and reject model output that violates the contract.
- Rate limit upload and processing endpoints.
- Timebox AI requests.
- Avoid leaking stack traces or provider internals to users.
- Log enough context for debugging without logging sensitive data unnecessarily.
- Store secrets only in environment variables or managed secret stores and never commit them to the repository.
- Run dependency vulnerability scanning in CI and block releases on high-severity unresolved findings.
- Protect against resource exhaustion with streaming and caps.

## 15. Performance And Scalability

### 15.1 Performance Targets

- Preview should render quickly for typical CSVs under a few thousand rows.
- Backend should process moderate batches without user-visible stalls.
- Large CSVs should degrade gracefully through incremental parsing and virtualization.

### 15.2 Scalability Considerations

- Stateless backend allows horizontal scaling.
- AI provider abstraction supports fallback or migration to alternate models.
- Batch identifiers and structured logs prepare the system for eventual async job queues.
- Streaming parser path can be expanded to a job-based worker later.

### 15.4 Feature Extensibility

- Add persistence or background workers without changing the public contract.
- Add additional providers through the adapter layer.
- Add user accounts or billing only after the core import workflow is stable.

### 15.3 Future Extensibility

- Authentication and workspace support.
- Job history and audit logs.
- Saved mappings per customer.
- Export back to CSV or CRM sync targets.
- Background job queue for long-running imports.
- Multi-provider routing and cost-aware model selection.

## 16. Agile Roadmap

### Epic 1: Repository And Foundation

Goal: Establish monorepo structure, shared tooling, and baseline app shells.

User stories:

- As a developer, I can run the frontend and backend locally.
- As a developer, I can validate shared types across packages.

Milestone: Repo scaffold, CI-ready structure, shared config.

### Epic 2: CSV Upload And Preview

Goal: Enable responsive upload and local preview without backend AI processing.

User stories:

- As a user, I can upload a CSV by drag-and-drop or file picker.
- As a user, I can inspect rows before submitting.

Milestone: Preview flow complete.

### Epic 3: Backend CSV Processing

Goal: Implement CSV ingestion, validation, and request handling.

User stories:

- As the system, I can accept CSV uploads safely.
- As the system, I can parse and normalize records.

Milestone: Process endpoint and parser complete.

### Epic 4: AI Extraction Pipeline

Goal: Implement prompt design, batching, retries, and normalized CRM output.

User stories:

- As the system, I can map arbitrary CSV structures into CRM format.
- As the system, I can retry transient AI failures.

Milestone: End-to-end extraction works on representative fixtures.

### Epic 5: Results UX And Error Handling

Goal: Present results, skipped records, and failures cleanly.

User stories:

- As a user, I can see imported and skipped rows.
- As a user, I can understand failures and next actions.

Milestone: Result and error states complete.

### Epic 6: Hardening And Delivery

Goal: Add tests, Docker, docs, performance tuning, and deployment readiness.

User stories:

- As a reviewer, I can verify the app is production-ready.
- As a user, I can access a deployed application.

Milestone: Submission-ready package.

### Sprint Breakdown

- Sprint 1: Repo scaffold, shared types, backend shell, frontend shell.
- Sprint 2: Upload UX, local parsing, preview table, confirm gate.
- Sprint 3: CSV backend processing, schema validation, error envelopes.
- Sprint 4: AI pipeline, prompt engineering, batching, retries.
- Sprint 5: Results UX, edge cases, accessibility, dark mode.
- Sprint 6: Tests, Docker, docs, performance, deployment.

## 17. Out Of Scope

The following are intentionally excluded from the initial assignment implementation:

- Authentication and user accounts.
- Billing and subscriptions.
- Persistent job history.
- Background worker queues.
- Notifications and emails.
- Analytics dashboards.
- CRM push integrations.
- Multi-tenant organization management.
- Admin moderation tools.
- Advanced audit/compliance tooling beyond basic logs.

## 18. Definition Of Done

### Epic-Level DoD

Each epic is done only when:

- All acceptance criteria are implemented.
- Relevant tests pass.
- Documentation is updated.
- No critical bugs remain open.
- A reviewer can understand the implementation from the spec and code alone.

### Feature-Level DoD

Each feature is done only when:

- Failing tests were written first.
- Implementation satisfies the tests.
- Edge cases are covered.
- Accessibility and responsive behavior are validated where relevant.
- The handover document is updated.

## 19. Documentation And Handover Template

The project will maintain these living documents:

- `docs/superpowers/specs/...` for the source spec.
- `docs/superpowers/plans/...` for implementation plans.
- `docs/superpowers/handover/current.md` for live context.
- `docs/superpowers/decisions/...` for architectural decisions.
- `docs/superpowers/changelog/...` for notable changes.

### Handover Template

```markdown
# LeadMorph-AI Handover

## Current Status
- What is complete:
- What is in progress:
- What is blocked:

## Architecture
- Frontend:
- Backend:
- Shared contracts:
- AI pipeline:

## Recent Decisions
- Decision:
- Rationale:

## Open Risks
- Risk:
- Mitigation:

## Remaining Work
- [ ]

## Verification Status
- Tests passing:
- Tests failing:
- Manual checks completed:

## Notes For Next Agent
- Context needed to continue:
- Files to read first:
```

## 20. ADRs

The project will maintain one ADR file per major architecture decision under `docs/superpowers/decisions/`. Initial ADRs must include:

- `ADR-001 Monorepo Architecture`
- `ADR-002 AI Provider Abstraction`
- `ADR-003 Client-Side Preview`
- `ADR-004 Structured JSON API`
- `ADR-005 Shared Contract Validation`

Each ADR must include:

- Status.
- Context.
- Decision.
- Alternatives considered.
- Consequences.
- Implementation notes.

## 21. Decision Log

| Decision | Alternatives Considered | Tradeoffs | Rationale |
| --- | --- | --- | --- |
| Monorepo with Next.js + Express | Single Next.js app, separate repos | Monorepo is slightly more setup but gives clean boundaries | Best balance of assignment fit, maintainability, and deployment clarity |
| Stateless backend first | Persistent job store | Stateless is simpler and faster to ship; persistent adds reliability later | Assignment does not require history; keep scope focused |
| AI provider abstraction | Hardcode one provider | Abstraction prevents lock-in and eases testing | Supports future migration and clean prompts |
| Client-side preview parsing | Server-only preview | Client-side preview avoids unnecessary backend traffic and gives instant feedback | Matches requirement that AI must not run during preview |
| Structured JSON response | CSV response only | JSON is safer for app integration and UI rendering | Clear contract for frontend and tests |
| Zod runtime validation | TypeScript only | Runtime validation is slower but safer at API and AI boundaries | Necessary for untrusted inputs and model output |

## 22. Git Workflow

### Branching Strategy

- `main` remains stable and release-ready.
- `main` is protected and requires passing checks and review before merge.
- Feature work happens on short-lived branches named `feat/<topic>` or `fix/<topic>`.
- Spec updates use `docs/<topic>` if isolated.
- Merge strategy: squash merge for feature branches to keep history readable; merge commits only when preserving branch topology is important.
- Release versions use semantic versioning `MAJOR.MINOR.PATCH`.
- Release tags must be created for every production deployment.

### Commit Conventions

- Use conventional commits, for example:
  - `docs: add LeadMorph-AI design spec`
  - `feat: implement csv preview flow`
  - `test: add parser edge-case coverage`
  - `fix: handle duplicate columns in csv ingestion`

### Pull Request Checklist

- Spec updated first if behavior changed.
- Tests added or updated.
- Lint and type checks pass.
- Screenshots or recordings included for UI changes.
- Edge cases considered and documented.
- No secrets or sensitive data committed.

### Code Review Checklist

- Does the change match the spec?
- Are domain rules separated from transport/UI code?
- Are tests meaningful and stable?
- Is error handling explicit and user-safe?
- Is prompt text deterministic enough to evaluate?
- Are file sizes and AI failures handled safely?

### Release Process

1. Merge feature branch into `main` after review.
2. Run full test suite and smoke checks.
3. Build production artifacts.
4. Deploy to hosting target.
5. Verify the live URL and submission checklist.
6. Tag the release with a semantic version.
7. Record release notes in the handover and changelog.

## 23. Open Risks

- AI mapping quality depends on prompt effectiveness and provider behavior.
- Large or noisy CSVs may require iterative tuning of batch sizes and parser heuristics.
- Some CSV schemas may be too ambiguous to extract perfectly without human judgment.
- Rate limits or provider outages may affect processing latency.

## 24. Success Criteria

The project is successful when:

- All assignment requirements are implemented and traceable.
- The app behaves reliably on representative CSVs.
- The UI is polished, responsive, and clear.
- The AI extraction is accurate and constrained by schema.
- The codebase is well-structured, tested, documented, and deployable.
