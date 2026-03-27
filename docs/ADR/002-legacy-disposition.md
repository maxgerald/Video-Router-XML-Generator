# ADR 002: Legacy code disposition (keep until E6 decision)

**Status:** Accepted (interim)  
**Date:** 2026-03-26  
**Context:** [`docs/PRD.md`](../PRD.md) §7, §18.8 (E6), [`docs/LEGACY-CODE.md`](../LEGACY-CODE.md)  

## Context

Legacy assets (`app/map`, `app/review`, `AdvancedMapping`, `ColumnMapper`, `DataPreview`, `/api/parse-advanced`, etc.) are not part of the default SPA path but may contain reusable parsing or UI patterns.

## Decision

**Until E6.13–E6.15 are executed:** keep legacy modules in the tree, clearly labeled in code and docs, without routing users through them by default.

Options recorded in the PRD:

- **Delete:** remove legacy routes and unused components; add redirects if needed.
- **Keep:** gate behind `LEGACY_EXPERIMENTAL` (or equivalent) and warn in README.

## Consequences

- Typecheck/build include legacy files unless separately excluded; they must stay build-clean.
- New work should prefer extending `lib/` and the SPA over reviving multi-page flows unless scoped as its own epic.
