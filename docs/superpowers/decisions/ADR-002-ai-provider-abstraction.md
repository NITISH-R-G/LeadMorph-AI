# ADR-002: AI Provider Abstraction

## Status
Accepted

## Context
The assignment permits multiple LLM providers, and the team needs room to change providers without rewriting the domain pipeline.

## Decision
Create a provider-agnostic AI adapter interface with one concrete implementation initially.

## Alternatives Considered
- Hardcode a single provider directly in the backend.
- Build provider-specific logic in the route handlers.

## Consequences
- Easier testing and future provider migration.
- Slightly more code up front.

## Implementation Notes
- Store provider config in environment-driven settings.
- Keep prompt assembly outside provider transport code.
