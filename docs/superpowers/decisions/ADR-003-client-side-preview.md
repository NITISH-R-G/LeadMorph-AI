# ADR-003: Client-Side Preview

## Status
Accepted

## Context
The assignment requires preview before AI processing, and the preview must feel fast and responsive.

## Decision
Perform the initial CSV preview on the client, before any backend AI request.

## Alternatives Considered
- Server-side preview endpoint.
- Hybrid preview with both client and server parsing.

## Consequences
- Users get instant feedback.
- The backend is not burdened with preview traffic by default.
- Extremely large-file server-side validation may need a later endpoint if required.

## Implementation Notes
- Keep preview parsing isolated from AI logic.
- Show loading and validation errors locally.
