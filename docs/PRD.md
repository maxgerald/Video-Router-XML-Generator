# Videohub XML Builder — Product Requirements Document (PRD)

**Document version:** 1.3  
**Last updated:** 2026-03-25  
**Status:** Canonical product specification (supersedes conflicting narratives in older docs)  
**Sources merged:** `README.md`, `docs/PROJECT-PLAN.md`, `PROJECT-STATUS.md`, `docs/PRODUCT-ROADMAP.md`, `docs/LEGACY-CODE.md`, `CHANGELOG.md`, `SECURITY.md`, `docs/WINDOWS-SETUP.md`, codebase review (`app/page.tsx`, `components/UnifiedImport.tsx`, `app/api/*`)

---

## Table of contents

1. [Document control & reconciliation](#1-document-control--reconciliation)
2. [Executive summary](#2-executive-summary)
3. [Problem, vision, and goals](#3-problem-vision-and-goals)
4. [Users and use cases](#4-users-and-use-cases)
5. [Product scope](#5-product-scope)
6. [Canonical product definition (current release)](#6-canonical-product-definition-current-release)
7. [Legacy architecture (reference only)](#7-legacy-architecture-reference-only)
8. [Functional requirements](#8-functional-requirements)
9. [Non-functional requirements](#9-non-functional-requirements)
10. [Data formats and validation rules](#10-data-formats-and-validation-rules)
11. [Output specifications (XML & labels)](#11-output-specifications-xml--labels)
12. [Security and privacy](#12-security-and-privacy)
13. [Quality, testing, and release criteria](#13-quality-testing-and-release-criteria)
14. [Deployment and operations](#14-deployment-and-operations)
15. [Future phases (out of current MVP)](#15-future-phases-out-of-current-mvp)
16. [Risks, assumptions, dependencies](#16-risks-assumptions-dependencies)
17. [Success metrics](#17-success-metrics)
18. [Implementation backlog (epics → stories → tasks)](#18-implementation-backlog-epics--stories--tasks) (§18.0–§18.25: includes **§18.25** → `docs/TASKS.md`)
19. [Appendices](#19-appendices)

---

## 1. Document control & reconciliation

### 1.1 Purpose of this PRD

This document is the **single source of truth** for what the product is, what it must do, and how work should be prioritized. Older documents remain in the repo for history but **where they conflict with this PRD, this PRD wins** until it is formally revised.

### 1.2 Conflicts resolved (read this first)

| Topic | Older doc said | Code + this PRD |
|--------|----------------|-----------------|
| Primary UX | Multi-page: Upload → Map → Review (`PROJECT-PLAN`) | **Single-page app** on `/` with inline table, previews, downloads (`PROJECT-STATUS`, `app/page.tsx`) |
| URL import | “Future” in `PROJECT-PLAN` | **Partially implemented**: UI + validation in `UnifiedImport`; server parsing via `/api/parse`; Excel Online private links **explicitly blocked** in UI |
| File size limit | `PROJECT-PLAN` mentions 50MB | **10MB** enforced in `app/api/parse/route.ts`, `SECURITY.md`, `UnifiedImport` default |
| Roadmap Phase 1 checkmarks | `PRODUCT-ROADMAP` marks items done | **Unreliable**; several items (e.g. “Try Example”) are **not** present in main page; treat roadmap as **intent**, not status |
| Validation helpers | `CHANGELOG` 1.2.0 | `validateGeneratedXML`, `validateGeneratedTXT`, missing-data handlers and `DataWarnings` / `TemplateDownload` **exist**; integration depth on main flow should be **verified per FR** |

### 1.3 Related documents (maintenance)

| Document | Role after this PRD |
|----------|---------------------|
| `README.md` | User quick start; should be aligned to SPA (update when convenient) |
| `docs/PROJECT-PLAN.md` | Historical / detailed legacy architecture; add banner pointing to this PRD |
| `PROJECT-STATUS.md` | Rolling status report; should reference PRD version |
| `docs/PRODUCT-ROADMAP.md` | UX enhancement backlog; reconcile checkmarks against this PRD backlog |
| `docs/LEGACY-CODE.md` | Inventory of unused modules; keep for reuse decisions |
| `SECURITY.md` | Operational security detail; summarized in §12 |
| `tasks.md` (repo root) | **Master checklist** — all 186 tasks as `- [ ]` items; primary day-to-day file |
| `docs/TASKS.md` | **Same tasks in tables** (sort/filter); keep in sync with `tasks.md` |

### 1.4 Derived artifacts (`tasks.md`, `docs/TASKS.md`)

- **`tasks.md`** (repository root) is the **main execution checklist**: every task as a markdown checkbox, P0 block first, then R1.0 by epic, then R2.0+.
- **`docs/TASKS.md`** is the **same task set in tables** (priority, release, status columns) for spreadsheets or filters.
- Neither file replaces the PRD: requirements and acceptance criteria stay in **§8–§9** and **§18**.
- **Source of truth order:** PRD → `tasks.md` / `docs/TASKS.md` → issue tracker (optional).
- When you add or renumber a task in the PRD, update **both** `tasks.md` and `docs/TASKS.md` in the same change.

---

## 2. Executive summary

**Videohub XML Builder** is a web application that helps broadcast and AV technical staff turn spreadsheet-style routing data (paste, CSV, or Excel) into **Blackmagic Videohub–compatible** configuration outputs: **XML** and **labels TXT**, optionally bundled as **ZIP**.

The shipped experience is a **single-page workflow**: enter or import data in a **three-column model** (input labels, output labels, signal/route), optionally apply **label and routing modifications**, see **live previews**, validate against a **selected or auto-detected Videohub size**, and **download** artifacts.

---

## 3. Problem, vision, and goals

### 3.1 Problem statement

Creating Videohub configuration files from production IO docs (Excel, Google Sheets exports, or tabular text) is repetitive and error-prone. Teams need a tool that:

- Accepts data in **familiar table form**
- Respects **Blackmagic limits** (e.g. label length, port counts)
- Produces files that **match device expectations** (structure, indexing)
- Gives **immediate feedback** before hardware import

### 3.2 Vision

Become the default **browser-based** prep tool for Videohub label/XML generation from show documentation—fast, validated, and trustworthy enough for live production use.

### 3.3 Product goals (ordered)

1. **Correctness:** Output matches Blackmagic XML/label conventions for supported models.
2. **Speed:** Experienced users reach a valid download in **under one minute** for typical sheets.
3. **Clarity:** Validation errors are **actionable** (what row, what rule, how to fix).
4. **Trust:** No silent data loss; warnings for ambiguous or incomplete data.
5. **Accessibility of onboarding:** New users understand what to paste within **seconds** (see backlog for “Try Example”).

### 3.4 Non-goals (current phase)

- Pushing configuration **directly** to hardware (no device API integration).
- Multi-user accounts, cloud project storage, or real-time collaboration.
- Full **round-trip** XML edit/import (parse Videohub XML back into the editor)—future consideration.

---

## 4. Users and use cases

### 4.1 Primary personas

| Persona | Needs | Typical workflow |
|---------|--------|------------------|
| **Broadcast engineer / TD** | Accurate port counts, strict labels, fast iteration | Paste IO plan, pick 40x40 or custom, download XML + TXT |
| **Technical director (show caller)** | Readable labels, quick fixes | Truncate/shorten labels, whitelist acronyms, download |
| **System integrator** | Repeatable process, templates | Import CSV/XLSX, same modification preset, export |
| **Occasional user** | Guidance, low cognitive load | Needs examples and clear errors |

### 4.2 Core use cases (must support)

1. **Paste three columns** from Excel/Sheets (tab-separated): input label, output label, route `Input → Output` or equivalent.
2. **Upload CSV/XLSX** and map or interpret columns into the same logical model (current path: import flows should populate the working grid—exact behavior **FR-IMP**).
3. **Select or auto-detect** Videohub model (8×8 through 120×120, or custom dimensions).
4. **Apply modifications** (truncate, shorten, whitelist, prepend port numbers, fill empty outputs, uppercase).
5. **Validate** routes and ports against the model; block or warn as specified.
6. **Download** XML, TXT, or ZIP; filenames sensible and identifiable.

### 4.3 Secondary use cases

- Import from **public Google Sheets** or **direct HTTPS CSV/XLSX URL** (where security policy allows).
- Reset session data and start over quickly.
- Link to **privacy** information (legal/compliance for hosted deployment).

---

## 5. Product scope

### 5.1 In scope (MVP+ as implemented)

- SPA on `/` as primary experience.
- Three-column grid with paste support and row expansion (up to documented max, see §8).
- Device catalog + custom model.
- Modification suite (see §8.4).
- Live parsing and “prepared output” previews.
- Downloads: XML, labels TXT, ZIP.
- File upload and URL import UI (with documented limitations).
- API route(s) for generation and parsing as currently deployed.
- Security headers, upload validation, Zod validation on APIs.
- Windows quick-start scripts for local use.

### 5.2 In scope (engineering / quality)

- Unit tests for XML/TXT generation and validation (`__tests__/`).
- ESLint, TypeScript build for production.
- Privacy page (`/privacy`) per changelog.

### 5.3 Explicit backlog (not required for “core complete”)

- First-run **Try Example** / template gallery.
- **Live XML** preview panel (syntax-highlighted).
- **Visual routing diagram** (SVG).
- **Template library** with localStorage.
- Component decomposition of monolithic `app/page.tsx`.
- Removal or reintegration of **legacy** map/review/advanced parse flow.
- Deeper integration of `DataWarnings` / `TemplateDownload` / post-generation validators in the main UX.

---

## 6. Canonical product definition (current release)

### 6.1 User journey (happy path)

1. Land on `/`.
2. Enter data via **paste** and/or **Import Data** (file / URL).
3. System suggests **model** from data; user may override.
4. Optional: open **Modifications** and tune label/route rules.
5. Observe **live previews**; fix validation errors.
6. Click **Download** (XML, TXT, or both as ZIP).

### 6.2 Information architecture

| Area | Description |
|------|-------------|
| Main workspace | Three-column table + device selector + modification panels |
| Import | `UnifiedImport`: drag-drop / picker + URL field |
| Previews | Collapsible parsed and post-modification views |
| Actions | Download buttons (enabled/disabled by validity) |
| Footer / legal | Privacy link |

### 6.3 Technical stack (reference)

- **Next.js 15** (App Router), **React 18**, **TypeScript**
- **Tailwind** + **shadcn/ui**
- **papaparse** (CSV), **exceljs** (XLSX—not `xlsx` package)
- **xmlbuilder2** (XML), **Zod** (API validation), **JSZip** (ZIP)

---

## 7. Legacy architecture (reference only)

The following were part of an **earlier multi-page product** and remain in the codebase **for potential reuse**. They are **not** the primary user flow.

| Asset | Location | Capability preserved |
|-------|-----------|----------------------|
| Column mapper page | `app/map/page.tsx` | Column mapping UX, sessionStorage handoff patterns |
| Review page | `app/review/page.tsx` | Validation display, generate step |
| Advanced mapping UI | `components/AdvancedMapping.tsx` | Sheet/range/orientation, complex Excel |
| Column mapper component | `components/ColumnMapper.tsx` | Mapping dropdowns, suggestions |
| Data preview | `components/DataPreview.tsx` | Large table preview, range selection |
| Standard parse API | `app/api/parse/route.ts` | CSV/XLSX/URL parsing |
| Advanced parse API | `app/api/parse-advanced/route.ts` | Range-based Excel parsing |

**PRD requirement:** No feature may **depend** on legacy routes for the default user without an explicit decision to reactivate them. Any revival should be tracked as an epic with UX and maintenance acceptance criteria.

---

## 8. Functional requirements

Requirements use prefixes: **FR** = functional, **FR-IMP** = import-specific.

Each item includes **acceptance criteria** suitable for task breakdown.

### 8.1 Data entry and grid

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-1 | User can enter **Input Labels**, **Output Labels**, and **Signal/Route** per row | Columns visible; paste from clipboard populates multiple rows; tab separation supported |
| FR-2 | Grid **auto-expands** with sane upper bound | Behavior matches implemented cap (e.g. 496 rows); performance remains usable at high row counts |
| FR-3 | User can **clear** all working data and reset model selection | Reset control restores initial state; documented in UI |
| FR-4 | Parsed routes update on change (debounced where needed) | No destructive lag; no infinite render loops |

### 8.2 Device model

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-5 | Supported presets: 8×8, 10×10, 12×12, 20×20, 24×24, 40×40, 80×80, 120×120 | Each enforces correct input/output counts in validation |
| FR-6 | **Custom** model: user-defined input/output counts | Validation uses custom bounds; XML/TXT reflect counts |
| FR-7 | **Auto-detect** suggests model from pasted/imported data | Detects common sizes; user override always possible; edge cases documented |
| FR-8 | XML output uses model name **`Blackmagic Videohub`** regardless of preset display name | Matches Blackmagic export convention |

### 8.3 Import

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-IMP-1 | User can upload **.csv** or **.xlsx** via dropzone or file picker | Rejects wrong extension/MIME; shows clear error |
| FR-IMP-2 | File size **≤ 10 MB** | Server and client enforce limit consistently |
| FR-IMP-3 | User can submit **Google Sheets** or **direct** CSV/XLSX HTTPS URL where allowed | `importFromUrl` + `/api/parse` succeed for supported cases; errors are user-safe (no stack traces) |
| FR-IMP-4 | **Excel Online private** links show a clear “not supported” message | Matches `UnifiedImport` behavior |
| FR-IMP-5 | Imported data lands in the **same logical grid** as manual paste | User sees rows populated; can edit before download |
| FR-IMP-6 | CSV delimiter handling is robust | comma, tab, semicolon, pipe per `parseCsv` behavior |

### 8.4 Modifications (label and route preparation)

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-9 | **Prepend port number** to input and/or output labels (independent toggles) | Preview reflects choice; default-on behavior documented |
| FR-10 | **Truncate** to Blackmagic max (32) and optional **custom** length ≤ 32 | Mutual exclusivity rules match product intent; preview accurate |
| FR-11 | **Shorten labels**: remove vowels, double letters, spaces, hyphenate words | Sub-options composable per UI design |
| FR-12 | **Whitelist** phrases protected from shorten rules | Case-insensitive match; preview shows effect |
| FR-13 | **Fill empty outputs**: parallel 1:1 or route all to **specific** input | Mutually exclusive; preview shows resulting routes |
| FR-14 | **Uppercase** all labels | Consistent application in preview and output |

### 8.5 Validation and feedback

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-15 | Real-time validation: port ranges, route shape, required fields | Errors visible before download; messages human-readable |
| FR-16 | Success state visible when data is export-ready | Download enabled; optional success indicator |
| FR-17 | **Warnings** for missing labels/routes when policy applies | If `DataWarnings` integrated: grouped, dismissible; if not integrated: track as backlog task |
| FR-18 | Optional **post-generation validation** (`validateGeneratedXML` / `validateGeneratedTXT`) | When wired: failures block download or show strong warning—product decision per epic |

### 8.6 Export

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-19 | Download **XML** consistent with `buildVideohubXml` structure | Buttons, List, Meta; 0-based indices; no fabricated Routing section unless product changes |
| FR-20 | Download **labels TXT** with correct line count and format | Matches tests in `buildVideohubXml.test.ts` |
| FR-21 | Download **ZIP** containing XML + TXT | Valid archive; opens on Windows/macOS |
| FR-22 | Filenames include model and/or date where applicable | Predictable naming for operators |

### 8.7 API (machine-facing)

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-23 | `POST /api/generate` accepts validated payload and returns XML | Documented schema; Zod validation; errors 4xx with safe messages |
| FR-24 | `POST /api/parse` accepts multipart file or JSON URL body | Returns headers/rows structure per existing contract |
| FR-25 | Optional: `POST /api/parse-advanced` for range-based Excel | If exposed to users, documented and secured; otherwise internal/legacy only |

### 8.8 Legal / trust

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-26 | **Privacy** page reachable from app | `/privacy` live; states no persistent storage of user data (align copy with actual behavior) |

### 8.9 Smart entry assistance (shipped in SPA)

| ID | Requirement | Acceptance criteria |
|----|-------------|---------------------|
| FR-27 | **Autocomplete** for editable cells (e.g. Signal/Route, Input Labels) where implemented | Suggestions appear from context (existing column values / patterns); keyboard and pointer selection work |
| FR-28 | **Unmatched route assistance** | When a signal/route cannot be matched cleanly, surface **closest label matches** (e.g. similarity-ranked) so the user can fix rows without guessing |
| FR-29 | **Scroll / focus to downloads** when data becomes export-ready (optional UX) | Does not trap focus; improves discoverability of download actions |

---

## 9. Non-functional requirements

| ID | Category | Requirement |
|----|----------|----------------|
| NFR-1 | Performance | Main interactions feel instant on mid-range laptop for ≤ 200 rows; debounce validation for typing |
| NFR-2 | Performance | Import and parse of max-size file complete within **30 s** or show progress/timeout |
| NFR-3 | Security | HTTPS in production; headers per `next.config` / SECURITY guide |
| NFR-4 | Security | No user-controlled SSRF beyond whitelisted URL import; timeouts on fetch |
| NFR-5 | Reliability | Build passes `next build`; no runtime errors on empty state |
| NFR-6 | Maintainability | Critical logic covered by Jest tests; new features add tests |
| NFR-7 | Accessibility | Forms keyboard-usable; focus states visible; color contrast for errors (incremental improvement OK) |
| NFR-8 | Compatibility | Latest Chrome/Edge/Firefox; Safari smoke test for download |
| NFR-9 | Portability | Windows scripts (`quick-start.bat`, etc.) run on clean Node LTS per `docs/WINDOWS-SETUP.md` |
| NFR-10 | Operational hygiene | Production API responses do not leak stack traces; **Zod `details`** on `/api/generate` are acceptable for integrators but should be reviewed for excessive verbosity |
| NFR-11 | Build / toolchain | Repo documents required Node version; **lockfile** committed; CI runs `install`, `lint`, `test`, `build` on a non–cloud-sync path where possible (synced folders can cause `next build` I/O failures) |
| NFR-12 | Test runner | Jest configuration matches installed deps (e.g. **`jest-environment-jsdom`** present if `testEnvironment: 'jsdom'`) so `npm test` works on a clean clone |

---

## 10. Data formats and validation rules

### 10.1 Three-column paste (primary)

- **Column A:** Input label (text)
- **Column B:** Output label (text)
- **Column C:** Signal/route—typically `Input → Output` with port numbers inferable or explicit per parser rules

**Validation:** Ports must fall within selected model; duplicate handling per implemented rules; empty row handling defined.

### 10.2 CSV / Excel column mapping

When importing structured files, mapping must align to **input / output / label** semantics. Legacy `/map` page defined this explicitly; current SPA should either auto-map via `suggestColumnMapping` or document manual adjustment path.

### 10.3 Blackmagic label rules

- **Max length 32** characters for labels in output artifacts unless device documentation overrides.

---

## 11. Output specifications (XML & labels)

### 11.1 XML (summary)

- Root: `VideohubConfig` with `majorVersion`, `minorVersion`, `model="Blackmagic Videohub"`.
- `Buttons`: all inputs as `Source`, all outputs as `Destination`, `videoIndex` **0-based**.
- `List`: `Row` per output with `portType="Output"`, `portIndex` 0-based, `filter` per implementation (e.g. `White`).
- `Meta`: generator identity, timestamp, route count, model key.
- **No `<Routing>`** section—matches real device exports per current architecture.

### 11.2 Labels TXT

- Format per `buildVideohubXml` / label generation utilities and tests: line count matches inputs + outputs as specified in tests.

### 11.3 ZIP

- Contains XML and TXT; suitable for single download to control room machine.
- **Implementation note:** Server `/api/generate` may **refuse ZIP (`fileType: 'both'`) for custom models** while allowing it for standard Videohub presets—document this in user-facing copy and API docs if still true.

---

## 12. Security and privacy

### 12.1 Summary (detail in `SECURITY.md`)

- **Headers:** CSP, HSTS, frame denial, XSS, MIME sniffing protection, Permissions-Policy.
- **Uploads:** type, extension, MIME, size limits; safe parsing (exceljs).
- **URL import:** HTTPS only; domain allowlist; timeout; size cap.
- **APIs:** Zod validation; no sensitive internals in client errors.

### 12.2 Privacy stance

- Application is oriented around **client-side / ephemeral processing**; privacy page must stay consistent with actual data flows (hosted analytics, if any, must be disclosed).

### 12.3 Content Security Policy (current vs target)

- **`next.config.js`** today allows **`'unsafe-inline'`** and **`'unsafe-eval'`** in `script-src` (and inline styles). This trades strictness for Next.js/dev tooling compatibility.
- **Hardening backlog (see E8):** tighten CSP over time; document any required exceptions (e.g. for a future syntax highlighter CDN).

### 12.4 Dependency and supply chain

- **`npm audit`** / **`npm run security:check`** (see `package.json`) are part of maintainer workflow; **Dependabot/Renovate** (E8) automates drift.
- Prefer **`exceljs`** over vulnerable `xlsx` (SheetJS) for spreadsheets—already a project rule; keep in security review when adding parsers.

---

## 13. Quality, testing, and release criteria

### 13.1 Automated tests

- Jest tests for XML/TXT generation, validation helpers, edge cases (`CHANGELOG` 1.2.0 baseline).
- **Target:** modifications and three-column parser utilities have explicit tests (expand over time).

### 13.2 Manual / production validation

- Test with **real show IO Excel** samples (multi-sheet, odd headers)—`PROJECT-PLAN` production file notes remain good acceptance scenarios.
- **Hardware check:** import generated XML/TXT into a Videohub or official utility—record pass/fail per release.

### 13.3 Release gate (suggested)

- [ ] `npm run build` green  
- [ ] `npm test` green  
- [ ] `npm run lint` (define policy for legacy warnings)  
- [ ] `npm run security:audit` (or CI equivalent) — no **high/critical** unfixed advisories without documented exception  
- [ ] Smoke: paste → download XML/TXT/ZIP  
- [ ] Smoke: CSV + XLSX upload  
- [ ] Smoke: Google Sheets public URL (if enabled in deployment)  

### 13.4 Build stability notes

- **`next build`** should be verified in **CI on a local disk workspace** (for example this project at **`C:\videohub-xml-builder`**). Google Drive / OneDrive paths (for example **`G:\My Drive\...`**) sometimes cause **I/O errors** during webpack writes—this is environmental, not a PRD change, but **blocks trusting a “green” dev machine** unless CI passes.
- **Jest:** If tests fail with “`jest-environment-jsdom` cannot be found,” add the package or change `testEnvironment`—track as **E7** task (toolchain parity).

---

## 14. Deployment and operations

- **Vercel** or any Node host: standard Next.js build (`pnpm/npm build`).
- **Env vars:** none required for core local tool; document if analytics or secrets added.
- **Windows:** `quick-start.bat` path documented in `docs/WINDOWS-SETUP.md`.

---

## 15. Future phases (out of current MVP)

Aligned with historical `PROJECT-PLAN` / roadmap themes:

| Phase | Themes |
|-------|--------|
| **Near-term UX** | Try Example, live XML preview, routing diagram, template library, smart autocomplete |
| **Import / scale** | Batch multi-file, deeper Excel (multi-range), optional reactivation of Advanced Mapping in SPA |
| **Round-trip** | Import existing Videohub XML for edit |
| **Hardware** | Push to device (network APIs, credentials, safety) |
| **Platform** | Accounts, cloud save, collaboration, mobile |
| **Editing UX** | Undo/redo for grid/mapping changes (from historical project plan) |
| **Reverse export** | CSV/XLSX export **from** generated XML (Phase 3 theme in older plan) |

---

## 16. Risks, assumptions, dependencies

| Risk | Mitigation |
|------|------------|
| Blackmagic format changes | Monitor device firmware exports; add fixture tests |
| Monolithic `page.tsx` | Epic for extraction; reduces regression risk |
| Doc drift | PRD version in `PROJECT-STATUS`; README banner |
| URL import abuse | Keep allowlist, rate limits at edge if public |
| User trusts wrong model | Strong validation + “selected model” in Meta |

**Assumptions:** Users understand their IO sheet semantics; tool does not replace engineering judgment for on-air routing.

---

## 17. Success metrics

### 17.1 Product metrics

- **Time to first valid download** (median) for new user with sample data **< 60 s** after onboarding improvements.
- **Validation error rate** post-download (user-reported) trending down.
- **Return use** for same deployment (if measurable).

### 17.2 Engineering metrics

- Test coverage on `lib/buildVideohubXml.ts` and parsers maintained or increased.
- Open P1 bugs **= 0** at release tag.

---

## 18. Implementation backlog (epics → stories → tasks)

**ID scheme:** **E** = Epic, **S** = Story (high-level), **T** = Task (implementable ticket, typically 0.5–4 hours). Tasks are numbered per epic (`T6.14`, etc.).

### 18.0 Definition of “100% complete” (Release 1.0)

**“100% complete”** for this product means **Release 1.0 (R1.0) shipped**: every item in **§18.22 Master completion checklist** is done, signed off, and tagged.

| Tier | Meaning | Included |
|------|---------|----------|
| **R1.0 — Application complete** | Full-featured SPA per §8–§9, roadmap UX (onboarding, XML preview, routing diagram), hardened import, integrated warnings/validators, refactored codebase, legacy resolved, docs aligned, CI green, hardware smoke signed off | Epics **E1–E8**, **E10–E16**, **E18** (and **E17** if you treat copy polish as R1.0) |
| **R2.0+ — Product expansion** | Batch, XML round-trip, device push, accounts, cloud, mobile app | Epic **E9** (and §15 platform themes) — **not** required to call R1.0 “100%” |

Use **§18.22** as the authoritative “done” list for stakeholders.

---

### 18.1 Release phases (execution order)

| Phase | Goal | Epics (primary) |
|-------|------|-----------------|
| **A — Foundation** | Truth in docs, CI, TS/lint baseline | E1, E10 (partial), E6-S2 |
| **B — Correctness & trust** | No silent bad exports; parsers tested | E5, E7 (partial), E4 |
| **C — UX completion** | Roadmap “hook” + confidence visuals | E2, E3, E11 (partial) |
| **D — Structure** | Maintainable `app/` layout | E6-S1, E6-S3 |
| **E — Hardening** | Security ops, perf, a11y, Windows | E8, E12, E11, E16 (optional) |
| **F — Ship** | Release artifacts, legal, checklist | E14, E15, E13, **§18.22** |

Phases can overlap (e.g. E7 tests alongside E4).

---

### 18.2 Epic index

| Epic | Name | R1.0? |
|------|------|-------|
| E1 | Documentation & developer experience | Yes |
| E2 | Onboarding & discoverability | Yes |
| E3 | Live XML preview & routing diagram | Yes |
| E4 | Import pipeline (file, URL, mapping) | Yes |
| E5 | Validation, warnings, post-gen checks | Yes |
| E6 | Code health, refactor, legacy resolution | Yes |
| E7 | Automated tests & QA fixtures | Yes |
| E8 | Security & operations | Yes |
| E9 | Phase 2+ product expansion | No (post–R1.0) |
| E10 | CI/CD & quality gates | Yes |
| E11 | Accessibility & inclusive UX | Yes |
| E12 | Performance & large-dataset behavior | Yes |
| E13 | API & integrator documentation | Yes |
| E14 | Release engineering & versioning | Yes |
| E15 | Legal, branding, OSS compliance | Yes |
| E16 | Advanced Excel / multi-sheet (SPA integration) | Yes (recommended for “IO doc” completeness) |
| E17 | Error messages & microcopy consistency | Yes |
| E18 | Responsive layout & touch polish | Yes |

---

### 18.3 E1 — Documentation & developer experience

| Task ID | Description |
|---------|-------------|
| T1.01 | Rewrite `README.md` **Architecture** section for SPA-only; mark `/map`, `/review` as legacy or remove from main path. |
| T1.02 | Add “Current vs legacy” diagram or bullet list in README. |
| T1.03 | Align README **Quick Start** with `quick-start.bat` / `pnpm dev` (single path). |
| T1.04 | Fix README footer/stack version drift (e.g. “Next.js 14” vs 15). |
| T1.05 | Update `docs/PRODUCT-ROADMAP.md`: remove misleading ✅; point to PRD §18; mark items “Planned / Done / Dropped”. |
| T1.06 | Update `CHANGELOG.md` through current PRD version; document major SPA milestones. |
| T1.07 | Add `docs/ADR/` (Architecture Decision Record): **001 SPA as canonical UX**, **002 legacy code disposition**. |
| T1.08 | Update `docs/LEGACY-CODE.md` with PRD epic cross-links and removal/reuse criteria. |
| T1.09 | Ensure `PROJECT-STATUS.md` references **PRD v1.3+**, §18.22 checklist, and root **`tasks.md`**. |
| T1.10 | Add `CONTRIBUTING.md` (branch, test, lint, PR template) if repo goes public. |
| T1.11 | Document **Node/pnpm** versions in README + `.nvmrc` consistency check. |
| T1.12 | Add “Troubleshooting” subsection: import failures, CORS, Google Sheets permissions. |
| T1.13 | Cross-link `SECURITY.md` from README one-liner + deployment doc. |
| T1.14 | If Docker used: add `Dockerfile` + README section (else mark “not supported” explicitly). |
| T1.15 | Document **environment variables** (empty today) and future placeholders (`ANALYTICS_ID`, etc.). |

**Maps to:** onboarding clarity, NFR-9, doc drift risks.

---

### 18.4 E2 — Onboarding & discoverability

| Task ID | Description |
|---------|-------------|
| T2.01 | Define **3 bundled examples** (JSON/TS const): small 8×8, typical 12×12, large 40×40; realistic broadcast labels. |
| T2.02 | Add **“Load example”** control group (dropdown or buttons) on main page. |
| T2.03 | Loading example sets **grid + model + clears validation** appropriately. |
| T2.04 | Add **second control**: “Load blank template row headers only”. |
| T2.05 | Empty-state panel when grid has zero data: illustration + 2 CTAs (example + template). |
| T2.06 | Prominent link to `public/templates/videohub-template.csv` with short format blurb. |
| T2.07 | Inline **?** tooltips on column headers (Input / Output / Signal). |
| T2.08 | Short **“How to paste from Excel”** collapsible (TSV, three columns). |
| T2.09 | Track **first visit** `localStorage` key to show one-time hint (dismissible). |
| T2.10 | Optional: **Help** modal summarizing workflow in 5 bullets. |
| T2.11 | Ensure **keyboard** can reach Load example / Import / Download. |
| T2.12 | Manual test script: new user → example → valid download < 60 s. |
| T2.13 | Screenshot or GIF for README (optional). |

**Maps to:** §17 metrics, PRODUCT-ROADMAP “Try Example”, FR-1 usability.

---

### 18.5 E3 — Live XML preview & routing diagram

| Task ID | Description |
|---------|-------------|
| T3.01 | Add **derived state**: `xmlString` from same code path as download (single source of truth). |
| T3.02 | **Debounce** XML generation (match validation debounce policy). |
| T3.03 | Collapsible **“XML preview”** panel with line count + copy-to-clipboard. |
| T3.04 | Integrate **syntax highlighting** (lightweight: e.g. `prism-react-renderer` or CSS-only). |
| T3.05 | Lazy-load highlighter chunk to protect initial bundle. |
| T3.06 | Handle **large XML** (>500 KB): virtualize or “show first N lines + expand”. |
| T3.07 | Show **validation badge** on preview (OK / errors from `validateGeneratedXML`). |
| T3.08 | **SVG diagram**: layout engine — inputs column, outputs column, positions by index. |
| T3.09 | Draw **edges** for each route; cap at N routes with “show all” warning for perf. |
| T3.10 | **Hover** on edge: tooltip with labels + ports. |
| T3.11 | **Click** port: highlight connected routes. |
| T3.12 | Responsive: horizontal scroll or zoom for 80×80+. |
| T3.13 | Color-blind-safe palette for routes (not color-only). |
| T3.14 | Unit test: diagram component with small fixture graph. |
| T3.15 | Document diagram limitations in UI caption. |

**Maps to:** PRODUCT-ROADMAP preview + diagram, NFR-1.

---

### 18.6 E4 — Import pipeline (file, URL, column mapping)

| Task ID | Description |
|---------|-------------|
| T4.01 | **Trace** `UnifiedImport` → handlers in `page.tsx` → `/api/parse`; draw sequence diagram in `docs/`. |
| T4.02 | Align **client max size** (10 MB) with server; surface same number in errors. |
| T4.03 | Map every **HTTP status** from `/api/parse` to user-visible message (no raw errors). |
| T4.04 | **Loading** states: disable buttons, show spinner on file + URL path. |
| T4.05 | **Progress** for slow XLSX: indeterminate progress or staged messages. |
| T4.06 | On success: map API `rows` + `headers` → three-column grid; document column assumption. |
| T4.07 | If `requiresAdvancedMapping` or multi-sheet: show **sheet picker** modal (minimal) or direct user to “Export CSV from Excel” until E16. |
| T4.08 | Implement **ColumnMappingModal**: dropdowns for Input / Output / Label columns from `headers`. |
| T4.09 | Preview first 10 rows in modal before apply. |
| T4.10 | Persist last mapping choice in `sessionStorage` (optional). |
| T4.11 | Expand **`suggestColumnMapping` tests**: broadcast terms from PROJECT-PLAN keyword list. |
| T4.12 | Google Sheets: test **published** vs **anyone with link** CSV export URL normalization. |
| T4.13 | Handle **timeout** (30 s): retry suggestion + error copy. |
| T4.14 | Direct **CSV/XLSX URL**: verify content-type and size before full buffer. |
| T4.15 | Log (server-only, structured) parse failures for ops — **no PII** in client logs. |
| T4.16 | **E2E manual**: 5 fixtures from `samples/` (create in E7). |

**Maps to:** FR-IMP-1–6, NFR-2, NFR-4.

---

### 18.7 E5 — Validation, warnings, post-generation checks

| Task ID | Description |
|---------|-------------|
| T5.01 | Audit **`handleMissingInputLabels`**, **`handleMissingOutputLabels`**, **`handleMissingRoutes`** usage; list all warning codes. |
| T5.02 | Integrate **`DataWarnings`** into main page below previews or validation block. |
| T5.03 | Define policy: **block download** vs **warn-only** per warning type; document in UI. |
| T5.04 | Wire **`validateGeneratedXML`** immediately before XML download trigger. |
| T5.05 | Wire **`validateGeneratedTXT`** before TXT download. |
| T5.06 | If validation fails: show **actionable** message + link to offending setting. |
| T5.07 | ZIP download runs **both** validators; fail closed if either fails (or show partial download — product choice). |
| T5.08 | Integrate **`TemplateDownload`** on parse failure paths from import. |
| T5.09 | Add **unit tests** for “validator blocks when malformed Meta”. |
| T5.10 | Ensure warnings **don’t duplicate** main `validateMapping` errors (dedupe logic). |

**Maps to:** FR-15–18, FR-17, trust goals.

---

### 18.8 E6 — Code health, refactor, legacy resolution

| Task ID | Description |
|---------|-------------|
| T6.01 | Create `components/workspace/` (or similar) folder for extracted pieces. |
| T6.02 | Extract **`DeviceModelSelector`** (props: model, custom, onChange, auto-detect). |
| T6.03 | Extract **`ThreeColumnGrid`** + paste handlers. |
| T6.04 | Extract **`ModificationPanel`** (all checkboxes + mutual exclusivity). |
| T6.05 | Extract **`PreviewPanels`** (parsed + prepared). |
| T6.06 | Extract **`DownloadActions`** (XML / TXT / ZIP + disabled rules). |
| T6.07 | Extract **`useVideohubWorkspace`** hook: state + derived validation + debounce. |
| T6.08 | Extract **`useFileImport`** hook: API calls + error mapping. |
| T6.09 | Target **`page.tsx` < 400 lines** orchestration only. |
| T6.10 | Fix **TypeScript errors** called out in `PROJECT-STATUS` (labels/both paths). |
| T6.11 | Enable **`strict`** incremental fixes if not already (file-by-file). |
| T6.12 | Remove **dead imports** and unused state after extraction. |
| T6.13 | **Decision workshop:** delete legacy vs feature-flag. |
| T6.14 | If **delete**: remove `app/map`, `app/review`, unused components; update `next.config` redirects if bookmarks exist. |
| T6.15 | If **keep**: add `LEGACY_EXPERIMENTAL` env flag + README warning. |
| T6.16 | Move reusable **parsing** from legacy pages into `lib/` if keeping logic. |
| T6.17 | Update **jest** module paths after moves. |
| T6.18 | Consolidate **`UrlImport.tsx` vs `UnifiedImport.tsx`** if duplicate. |

**Maps to:** NFR-5, NFR-6, maintainability, monolith risk.

---

### 18.9 E7 — Automated tests & QA fixtures

| Task ID | Description |
|---------|-------------|
| T7.01 | **Table-driven tests** for each modification flag against golden label outputs. |
| T7.02 | Tests for **fill empty outputs** (parallel + specific input). |
| T7.03 | Tests for **whitelist** + shorten interaction. |
| T7.04 | Tests for **truncate** mutual exclusivity in output strings. |
| T7.05 | Tests for **three-column parser** edge cases (empty rows, weird arrows). |
| T7.06 | Tests for **`validateMapping`** port boundary (0/1-based confusion). |
| T7.07 | Add **`samples/`** directory: anonymized CSV + XLSX (small/medium). |
| T7.08 | Document **`docs/QA-REGRESSION-CHECKLIST.md`** with step-by-step manual cases. |
| T7.09 | Add **import API** tests (mock multipart + URL JSON). |
| T7.10 | Coverage report threshold (e.g. **60%** lines on `lib/` — tune). |
| T7.11 | **Hardware validation log** template: model, firmware, file, result, date, signer. |
| T7.12 | Run **10+ production samples** (from CHANGELOG promise); record in log. |
| T7.13 | Fix **Jest jsdom** toolchain: add `jest-environment-jsdom` (or align `jest.config` with installed Jest version) so `npm test` passes on clean clone (**NFR-12**). |
| T7.14 | Add **CI job** that runs `npm ci && npm test && npm run build` from a normal disk path (validates **NFR-11**). |

**Maps to:** §13, NFR-6, FR-15, NFR-11–12.

---

### 18.10 E8 — Security & operations

| Task ID | Description |
|---------|-------------|
| T8.01 | Review **`next.config`** headers vs `SECURITY.md`; single table of truth. |
| T8.02 | **CSP** review: ensure no unnecessary `unsafe-inline` long-term. |
| T8.03 | Verify **`importFromUrl`** allowlist matches documented domains. |
| T8.04 | Add **request size** limits on `/api/generate` body. |
| T8.05 | **Rate limiting:** Vercel firewall / edge middleware / Upstash — pick and document. |
| T8.06 | **Secrets scan** in CI (e.g. gitleaks or GitHub secret scanning). |
| T8.07 | **Dependabot** or Renovate config for npm. |
| T8.08 | Document **incident response** contact in `SECURITY.md` (replace placeholder). |
| T8.09 | Optional: **Sentry** or similar — document in privacy page if enabled. |
| T8.10 | Pen-test **URL import** with SSRF payload list (internal QA). |

**Maps to:** NFR-3, NFR-4, §12.

---

### 18.11 E9 — Phase 2+ product expansion (post–R1.0)

*Not required for R1.0 “100%.” Each bullet is a future epic slice.*

#### E9.A Batch & multi-file

| Task ID | Description |
|---------|-------------|
| T9.01 | UX: **queue** of files with per-file status. |
| T9.02 | Parse each file → separate workspace tab or sequential wizard (design). |
| T9.03 | **ZIP** output containing multiple XML/TXT pairs + manifest. |
| T9.04 | API or client-only batch (size limits). |

#### E9.B XML import (round-trip)

| Task ID | Description |
|---------|-------------|
| T9.05 | Parser for `VideohubConfig` → internal route + label model. |
| T9.06 | Map **Buttons** labels into grid columns. |
| T9.07 | **Diff** view vs current grid before merge. |
| T9.08 | Handle files without **Meta** section. |

#### E9.C Device push

| Task ID | Description |
|---------|-------------|
| T9.09 | Research Blackmagic **network control** / official APIs (if any). |
| T9.10 | Design **credentials** storage (never in client bundle). |
| T9.11 | Dry-run + **confirm** modal + audit log. |
| T9.12 | Rollback story (device-side). |

#### E9.D Template library & persistence

| Task ID | Description |
|---------|-------------|
| T9.13 | **localStorage** schema for named templates (versioned). |
| T9.14 | Import/export templates as JSON file. |
| T9.15 | Merge with E2 examples (don’t duplicate). |

#### E9.E Dark mode & theming

| Task ID | Description |
|---------|-------------|
| T9.16 | `next-themes` or CSS variables; respect system. |
| T9.17 | Audit charts/SVG for contrast in dark. |

#### E9.F Platform (accounts, cloud, mobile)

| Task ID | Description |
|---------|-------------|
| T9.18 | Auth provider selection ADR. |
| T9.19 | Project save/sync API design. |
| T9.20 | Mobile wrapper evaluation (Capacitor / PWA). |

#### E9.G Editing & reverse export (historical plan themes)

| Task ID | Description |
|---------|-------------|
| T9.21 | **Undo/redo** stack for grid edits and modification toggles (scope: session-only). |
| T9.22 | **Export CSV/XLSX** from current internal model or from imported XML (pairs with XML round-trip). |

**Maps to:** §15 future phases.

---

### 18.12 E10 — CI/CD & quality gates

| Task ID | Description |
|---------|-------------|
| T10.01 | Add **GitHub Actions** (or equivalent) workflow: `npm ci`, `lint`, `test`, `build`. |
| T10.02 | Run on **PR** and `main`. |
| T10.03 | Fail on **lint error** (define 0 warnings policy or baseline file). |
| T10.04 | Cache **node_modules** between runs. |
| T10.05 | Add **workflow badge** in README. |
| T10.06 | Optional: **preview deploy** per PR (Vercel). |
| T10.07 | Block merge if **tests** fail. |

**Maps to:** NFR-5, NFR-6, §13.3.

---

### 18.13 E11 — Accessibility & inclusive UX

| Task ID | Description |
|---------|-------------|
| T11.01 | **Landmarks:** `main`, `nav` if applicable, heading hierarchy. |
| T11.02 | **Form labels** wired to every input/select/checkbox. |
| T11.03 | **Focus visible** on all interactive elements (Tailwind ring audit). |
| T11.04 | **Announce** validation errors with `aria-live` region. |
| T11.05 | Diagram: **text alternative** or table fallback for screen readers. |
| T11.06 | Keyboard **shortcuts** doc (optional): e.g. Ctrl+Enter download. |
| T11.07 | **axe-core** scan in CI (smoke on static pages). |
| T11.08 | Color contrast check on **error** and **success** text. |

**Maps to:** NFR-7.

---

### 18.14 E12 — Performance & large datasets

| Task ID | Description |
|---------|-------------|
| T12.01 | Profile **`page.tsx`** (React DevTools) after E6 refactor. |
| T12.02 | Confirm **debounce** values for validation vs typing UX. |
| T12.03 | **Memoize** heavy selectors; avoid recomputing XML string twice. |
| T12.04 | For **496 rows**: consider virtualized table or pagination (spike). |
| T12.05 | **Web Worker** spike for parse (optional, if main thread > 200 ms). |
| T12.06 | Lighthouse **performance** budget on `/` (document target). |

**Maps to:** NFR-1, NFR-2.

---

### 18.15 E13 — API & integrator documentation

| Task ID | Description |
|---------|-------------|
| T13.01 | Document **`/api/generate`** request/response in README or `docs/API.md`. |
| T13.02 | Document **`/api/parse`** multipart and JSON shapes with examples. |
| T13.03 | Publish **Zod schemas** or TypeScript types as contract (export from `lib/`). |
| T13.04 | Note **CORS** behavior for self-hosters. |
| T13.05 | Optional: **OpenAPI** YAML generated from Zod (if tooling added). |

**Maps to:** FR-23–25, integrator use case.

---

### 18.16 E14 — Release engineering & versioning

| Task ID | Description |
|---------|-------------|
| T14.01 | Align **`package.json` version** with marketing version (today `0.1.0` vs docs `1.2.0` — resolve). |
| T14.02 | **Tagging** policy: `v1.0.0` when §18.22 checklist is complete. |
| T14.03 | **CHANGELOG** section for R1.0 with migration notes (if any). |
| T14.04 | **Release notes** template (user-facing vs dev-facing). |
| T14.05 | Define **browser support** statement in README. |

**Maps to:** stakeholder communication.

---

### 18.17 E15 — Legal, branding, OSS compliance

| Task ID | Description |
|---------|-------------|
| T15.01 | Verify **LICENSE** file matches README and `package.json`. |
| T15.02 | **`/privacy` copy** audit vs actual data flows (analytics, Sentry, hosting). |
| T15.03 | **Third-party notices** (`NOTICE` file) for key deps if redistributing binary. |
| T15.04 | Trademark note: **Blackmagic** compatibility disclaimer (not affiliated). |
| T15.05 | Footer: version string + link to privacy + license. |

**Maps to:** FR-26, deployment trust.

---

### 18.18 E16 — Advanced Excel / multi-sheet in SPA (recommended R1.0)

| Task ID | Description |
|---------|-------------|
| T16.01 | Product decision: **embed** `AdvancedMapping` in modal vs new route `/import/advanced`. |
| T16.02 | Wire **sheet list** from `/api/parse` response when `sheets[]` present. |
| T16.03 | **Orientation** toggle parity with legacy `AdvancedMapping`. |
| T16.04 | Call **`/api/parse-advanced`** from SPA with validated payload. |
| T16.05 | Merge result rows into main grid with user confirmation. |
| T16.06 | Security review: **base64 fileBuffer** size and timeout. |
| T16.07 | E2E manual test with multi-sheet production workbook (anonymized). |
| T16.08 | Update README: “Complex Excel” path. |

**Maps to:** FR-IMP-5, §10.2, legacy reuse.

---

### 18.19 E17 — Error messages & microcopy consistency

| Task ID | Description |
|---------|-------------|
| T17.01 | Inventory all **user-visible strings** in `page.tsx` + import components. |
| T17.02 | Standardize **tone** (short, imperative, no jargon). |
| T17.03 | Glossary: **Input vs Source**, **Output vs Destination** — pick one for UI. |
| T17.04 | Centralize strings in **`lib/strings.ts`** or `messages/en.ts` for future i18n. |
| T17.05 | Ensure **port numbers** in errors are 1-based in UI if that matches user mental model (document mapping to 0-based XML). |

**Maps to:** FR-15 clarity, NFR-7.

---

### 18.20 E18 — Responsive layout & touch polish

| Task ID | Description |
|---------|-------------|
| T18.01 | Mobile **breakpoint** audit: cards stack, table horizontal scroll. |
| T18.02 | **Touch targets** ≥ 44px for primary buttons. |
| T18.03 | Import dropzone works on **tablet** (file picker fallback visible). |
| T18.04 | Sticky **download** bar on small screens (optional). |

**Maps to:** NFR-8, PRODUCT-ROADMAP mobile-friendly.

---

### 18.21 Requirement & NFR traceability (quick map)

| ID | Primary tasks |
|----|----------------|
| FR-1–4 | T6.03, T2.07–08, T7.05, T12.x |
| FR-5–8 | T6.02, T7.06, tests in `buildVideohubXml` |
| FR-IMP-* | T4.01–16, T16.01–08 |
| FR-9–14 | T7.01–04, T6.04 |
| FR-15–18 | T5.01–10, T11.04 |
| FR-27–29 | T7.05 (parser/suggestions tests), T17.x (copy), E2 optional enhancements |
| FR-19–22 | T5.04–07, T3.x, T7.x |
| FR-23–25 | T13.01–05, T8.04 |
| FR-26 | T15.02–05 |
| NFR-1–2 | T12.01–06, T3.06 |
| NFR-3–4 | T8.01–05, T8.10 |
| NFR-5–6 | T10.01–07, T7.09–10 |
| NFR-7–8 | T11.01–08, T18.01–04 |
| NFR-9 | T1.11–12, manual on Windows VM |
| NFR-10–12 | T8.01–10, T7.13–14, T10.01–07 |

---

### 18.22 Master completion checklist (R1.0 = 100%)

Use this for final sign-off.

**Product / UX**

- [ ] E2: Example loads + template link + empty state (T2.01–T2.13)
- [ ] E3: XML preview + routing diagram shipped (T3.01–T3.15)
- [ ] E4: File + URL import robust; column mapping UI when auto-map fails (T4.01–T4.16)
- [ ] E16: OR explicit **defer**: README states “multi-sheet Excel: export CSV first” + issue link
- [ ] E17: Error copy pass (T17.01–T17.05)
- [ ] E18: Responsive smoke on phone + tablet (T18.01–T18.04)

**Correctness**

- [ ] E5: `DataWarnings` + `TemplateDownload` + pre-download validators wired (T5.01–T5.10)
- [ ] E7: Parser/modification tests + samples + QA checklist + Jest/CI toolchain (T7.01–T7.14)
- [ ] Hardware log: at least **one** successful XML+TXT import on real or lab Videohub (T7.11)

**Engineering**

- [ ] E6: `page.tsx` refactor + TS clean + **legacy decision executed** (T6.01–T6.18)
- [ ] E10: CI green on PR + main (T10.01–T10.07)
- [ ] E12: Perf acceptance documented (T12.01–T12.06)
- [ ] E11: a11y baseline (axe or manual) (T11.01–T11.08)

**Security / ops / legal**

- [ ] E8: Headers, URL policy, rate limits documented (T8.01–T8.10)
- [ ] E13: API documented for hosters (T13.01–T13.05)
- [ ] E14: Version alignment + R1.0 tag (T14.01–T14.05)
- [ ] E15: License, privacy, disclaimer (T15.01–T15.05)

**Documentation**

- [ ] E1: README + CHANGELOG + roadmap honest (T1.01–T1.15)

**Explicitly out of R1.0 “100%”**

- [ ] E9.x (batch, XML round-trip, device push, accounts, dark mode) — track separately

---

### 18.23 Suggested multi-sprint ordering (example)

| Sprint | Focus | Tasks (representative) |
|--------|--------|-------------------------|
| S1 | Truth + CI | T1.01–T1.09, T10.01–T10.04, T6.10–T6.11 |
| S2 | Trust | T5.01–T5.10, T7.01–T7.06 |
| S3 | Import | T4.01–T4.12, T7.07–T7.08 |
| S4 | Onboarding + previews | T2.01–T2.10, T3.01–T3.07 |
| S5 | Diagram + polish | T3.08–T3.15, T11.01–T11.05, T18.01–T18.03 |
| S6 | Refactor | T6.01–T6.09, T6.13–T6.16 |
| S7 | Advanced Excel OR doc defer | T16.01–T16.08 or E16 checklist defer |
| S8 | Security + ship | T8.01–T8.06, T14–T15, **§18.22** full tick |

---

### 18.24 Task count summary (planning)

| Epic | Approx. task count |
|------|--------------------|
| E1 | 15 |
| E2 | 13 |
| E3 | 15 |
| E4 | 16 |
| E5 | 10 |
| E6 | 18 |
| E7 | 14 |
| E8 | 10 |
| E9 | 22+ (post–R1.0) |
| E10 | 7 |
| E11 | 8 |
| E12 | 6 |
| E13 | 5 |
| E14 | 5 |
| E15 | 5 |
| E16 | 8 |
| E17 | 5 |
| E18 | 4 |
| **R1.0-relevant total** | **~164 discrete tasks** (see `docs/TASKS.md`) |
| **R2.0+ (E9)** | **22 tasks** |

Each task should become **one issue** or be **grouped** into a PR with a checklist.

### 18.25 Task schema, priorities, and `TASKS.md` sync

Use this schema in **`docs/TASKS.md`** (and optionally in GitHub Issues / Linear).

| Field | Description |
|-------|-------------|
| **ID** | `T{epic}.{seq}` (e.g. `T5.04`) — stable; do not reuse IDs after cancel |
| **Epic** | `E1`–`E18` or `E9.x` subgroup |
| **Release** | `R1.0` (ship checklist §18.22) or `R2.0+` (E9 only) |
| **Priority** | **P0** = unblock CI/tests/build; **P1** = correctness / security baseline; **P2** = core R1.0 features; **P3** = optional / polish |
| **Status** | `todo` → `doing` → `done` (or checkbox in markdown) |
| **Blocked by** | Optional list of task IDs |
| **PRD** | Anchor: `docs/PRD.md` §18.x |

**Default priority by epic (override per task in `TASKS.md`):**

| Epic | Default | Rationale |
|------|---------|-----------|
| E7 (tooling), E10 (CI) | P0–P1 | Proves build/test on clean clone |
| E5, E8 | P1 | Trust and security baseline |
| E1 | P1–P2 | Doc drift causes wrong work |
| E4, E6 | P2 | Import + maintainability |
| E2, E3, E16, E17, E18 | P2 | UX completeness |
| E11, E12, E13, E14, E15 | P2–P3 | Hardening and ship |
| E9 | R2.0+ | Post–R1.0 |

**Regenerating `TASKS.md`:** Until automation exists, copy task tables from §18.3–§18.20 and §18.11 into the flat registry format in `docs/TASKS.md` whenever the PRD changes.

---

## 19. Appendices

### Appendix A — Model matrix (dropdown vs XML)

| Display name | Inputs | Outputs | Key (`modelKey` examples) |
|--------------|--------|---------|---------------------------|
| Videohub 8×8 | 8 | 8 | `videohub-8x8` |
| … | … | … | (see `lib/models.ts` for canonical list) |
| Custom | user | user | `custom` |

XML `model` attribute remains **`Blackmagic Videohub`**.

### Appendix B — API sketches (non-normative; see route implementations)

- **`POST /api/parse`**: multipart `file` + `type`, or JSON `{ type: 'url', url }`.  
- **`POST /api/generate`**: JSON body with `rows`, `mapping`, `modelKey`, modification flags as implemented.

### Appendix C — Glossary

- **Route:** Association of input port to output port for routing logic (internal); XML may omit routing section per Blackmagic export style.
- **Label:** Human-readable port name subject to 32-char limit.
- **SPA:** Single-page application; primary UX on `/`.

### Appendix D — Traceability matrix (legacy FR → code)

| Area | Primary modules |
|------|-----------------|
| Main UX | `app/page.tsx` |
| Models | `lib/models.ts` |
| XML/TXT | `lib/buildVideohubXml.ts`, `lib/utils/labelGeneration.ts` |
| Validation | `lib/validateMapping.ts` |
| CSV | `lib/parseCsv.ts` |
| Excel | `lib/parseXlsx.ts` |
| URL | `lib/importFromUrl.ts`, `app/api/parse/route.ts` |
| Import UI | `components/UnifiedImport.tsx` |
| Tests | `__tests__/buildVideohubXml.test.ts`, others |

---

### Appendix E — PRD audit log (verification)

| Date | Change |
|------|--------|
| 2026-03-25 | **v1.2:** Added **§8.9** (FR-27–29) for shipped autocomplete / unmatched-route help / download focus UX; **§11.3** ZIP + custom model note; **NFR-10–12** (API error hygiene, build path, Jest env); **§12.3–12.4** CSP and supply chain; **§13.3–13.4** security audit in release gate + build/tooling notes; **§15** undo/redo + reverse export; **E7** T7.13–14, **E9** T9.21–22. |
| 2026-03-25 | **v1.3:** **§1.4** derived `TASKS.md`; **§18.24** task counts aligned to flat list; **§18.25** task schema, priorities, sync rules; linked from T1.09. |

**End of PRD v1.3**
