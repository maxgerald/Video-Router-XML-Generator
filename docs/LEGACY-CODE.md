# Legacy Code Documentation

## Overview
This document describes legacy code that is not currently used in the application flow but may be useful for future development.

**Canonical scope:** [`docs/PRD.md`](./PRD.md) §7 (legacy architecture), §18.8 **E6** (refactor / delete vs feature-flag).  
**Architecture decisions:** [`docs/ADR/001-spa-canonical-ux.md`](./ADR/001-spa-canonical-ux.md), [`docs/ADR/002-legacy-disposition.md`](./ADR/002-legacy-disposition.md).

**Status:** ⚠️ Legacy - Not actively used in current single-page application flow

**Last Updated:** March 2026

---

## Legacy Files

### app/map/page.tsx
**Purpose:** Column mapping page from previous multi-page workflow  
**Status:** Not used in current flow  
**Potential Reuse:** May be useful for Phase 2 advanced parsing features  
**Notes:** Contains column detection logic that might be reusable for enhanced auto-parsing intelligence

**Legacy Workflow Context:**
- Previous flow: Upload → Map Columns → Review → Generate
- Current flow: Single-page with inline three-column input

### app/review/page.tsx
**Purpose:** Review and generate page from previous multi-page workflow  
**Status:** Not used in current flow  
**Potential Reuse:** May be useful for review/validation UI patterns  
**Notes:** Contains validation display logic and route review functionality

**Legacy Workflow Context:**
- Part of previous multi-page workflow
- Now replaced by single-page validation and preview components

### app/api/parse-advanced/route.ts
**Purpose:** Advanced parsing API endpoint from previous workflow  
**Status:** May be used in some flows, verify before removing  
**Potential Reuse:** Advanced parsing features for Phase 2/3  
**Notes:** Contains enhanced parsing logic that may be useful for Google Drive/Excel parsing

### components/AdvancedMapping.tsx
**Purpose:** Advanced mapping component for complex table structures  
**Status:** Not actively used in current single-page flow  
**Potential Reuse:** Useful for Phase 2 enhanced parsing features  
**Notes:** Contains table segmentation and multi-table detection logic

### components/ColumnMapper.tsx
**Purpose:** Column mapping component from previous workflow  
**Status:** Not used in current single-page flow  
**Potential Reuse:** May be useful for Phase 2 column detection improvements  
**Notes:** Contains column detection and mapping UI logic

---

## Decision Log

- **[Date: January 2025]**: Marked as legacy - app converted to single-page architecture  
- **[Date: January 2025]**: Kept for potential reuse in Phase 2/3  
- **Reason**: These components contain logic that may be valuable for:
  - Phase 2: Google Drive integration & enhanced parsing
  - Phase 3: Excel upload & advanced table detection
  - Future: Multi-table support, advanced column detection

---

## Current Architecture

**Current Flow:**
1. User pastes data into three-column input (Input Labels, Output Labels, Signal/Route)
2. Data is parsed inline using `parseThreeColumns()` function
3. Validation and preview happen on the same page
4. Download buttons generate XML/TXT files

**Previous Flow (Legacy):**
1. User uploads file or pastes URL
2. File is parsed and column mapping page is shown
3. User maps columns (Input, Output, Label)
4. Review page shows validation and preview
5. User generates XML/TXT files

---

## Removal Considerations

**DO NOT DELETE** until:
- Phase 2 is complete and reviewed
- Phase 3 is complete and reviewed
- Alternative implementations for all features are confirmed working
- Team review confirms no reuse potential

**Before Removing:**
1. Extract any reusable logic to `lib/` utilities
2. Document any unique algorithms or approaches
3. Ensure equivalent functionality exists in new architecture
4. Test that no features are lost

---

## Code Comments

Each legacy file should have a header comment like this:

```typescript
/**
 * LEGACY CODE - NOT USED IN CURRENT FLOW
 * 
 * This file is from the previous multi-page workflow (Upload → Map → Review).
 * The application now uses a single-page architecture.
 * 
 * Status: Kept for potential reuse in Phase 2/3 (advanced parsing, review UI)
 * Last Used: [Date of last use]
 * 
 * See: docs/LEGACY-CODE.md for more information
 */
```
