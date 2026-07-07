# ADR-004: Structured JSON API

## Status
Accepted

## Context
The frontend must reliably render extracted records, skipped rows, and totals.

## Decision
Use a structured JSON response envelope with success, data, and error variants.

## Alternatives Considered
- CSV responses.
- Plain text responses.

## Consequences
- Predictable frontend rendering.
- Strong contract testing becomes possible.
- Easier integration with logs, metrics, and future consumers.

## Implementation Notes
- Validate response payloads with shared schemas.
- Preserve request IDs in errors.
