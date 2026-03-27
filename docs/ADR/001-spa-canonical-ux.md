# ADR 001: Single-page app (`/`) as canonical UX

**Status:** Accepted  
**Date:** 2026-03-26  
**Context:** [`docs/PRD.md`](../PRD.md) §6, §7, §18.2  

## Context

The product previously used a multi-page flow (upload → map columns → review → generate). The shipped experience is now one page with inline grid, import, previews, and downloads.

## Decision

The **canonical user journey** is the SPA on **`/`** (`app/page.tsx`). No feature required for R1.0 may depend on legacy routes (`/map`, `/review`) without an explicit product decision and backlog tasks.

## Consequences

- Documentation, onboarding, and CI treat `/` as the primary surface.
- Legacy pages remain optional reference/reuse until epic **E6** decides removal vs feature flag (see [002-legacy-disposition.md](./002-legacy-disposition.md)).
