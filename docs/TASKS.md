# Videohub XML Builder — Task registry (table view)

**Working checklist (recommended):** [`../tasks.md`](../tasks.md) — same 186 tasks as markdown checkboxes.  
**Derived from:** [`docs/PRD.md`](./PRD.md) §18.3–§18.20, §18.11 (E9), §18.25  
**PRD version:** 1.3 (update this line when syncing)  
**How to use:** Check boxes in `tasks.md` as you go; **edit [`PRD.md`](./PRD.md) first** if you add/rename/de-scope tasks, then update **`tasks.md`** and this file together.

---

## Legend

| Column | Meaning |
|--------|---------|
| **Release** | `R1.0` = required for §18.22 ship checklist; `R2.0+` = Epic E9 / post–R1.0 |
| **P** | **P0** CI/tests/build unblock · **P1** correctness/security/docs baseline · **P2** core feature work · **P3** optional/polish |
| **Status** | `todo` / `doing` / `done` — or use the `- [ ]` / `- [x]` checkbox only |

**P0 CI / test / build:** T7.13–T7.14, T10.01–T10.04, T10.07 — **done.** **E1 documentation:** T1.01–T1.15 — **done.** **E2 onboarding:** T2.01–T2.13 **done** (T2.12 Playwright `npm run test:e2e`; T2.13 `npm run test:e2e:screenshot`). **E3 XML preview & diagram:** T3.01–T3.15 — **done.** **E4 import pipeline:** T4.01–T4.16 **done** (T4.16 log template `docs/T4.16-SAMPLE-RUNS.md`). **E5 validation:** T5.01–T5.10 **done**. **E6 refactor:** T6.01–T6.09, T6.13, T6.15, T6.17–T6.18 **done** (`components/home/`, `middleware.ts`). **Suggested next:** E7 (T7.07, T7.09–T7.10, T7.12), E8, E11+.

---

## Summary

| Release | Task count |
|---------|------------|
| R1.0 | 164 |
| R2.0+ (E9) | 22 |
| **Total** | **186** |

---

## R1.0 — E1 Documentation & developer experience

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T1.01 | R1.0 | P1 | done | Rewrite `README.md` Architecture for SPA-only; mark `/map`, `/review` legacy or remove from main path |
| T1.02 | R1.0 | P2 | done | Add “Current vs legacy” diagram or bullet list in README |
| T1.03 | R1.0 | P2 | done | Align README Quick Start with `quick-start.bat` / `pnpm dev` |
| T1.04 | R1.0 | P2 | done | Fix README footer/stack version drift (e.g. Next.js 14 vs 15) |
| T1.05 | R1.0 | P1 | done | Update `PRODUCT-ROADMAP.md`: remove misleading ✅; point to PRD §18 |
| T1.06 | R1.0 | P1 | done | Update `CHANGELOG.md` through current PRD version |
| T1.07 | R1.0 | P2 | done | Add `docs/ADR/`: 001 SPA canonical UX, 002 legacy disposition |
| T1.08 | R1.0 | P2 | done | Update `LEGACY-CODE.md` with PRD epic cross-links |
| T1.09 | R1.0 | P1 | done | `PROJECT-STATUS.md`: PRD v1.3+, §18.22, this `TASKS.md` |
| T1.10 | R1.0 | P3 | done | Add `CONTRIBUTING.md` if repo goes public |
| T1.11 | R1.0 | P2 | done | Document Node/pnpm + `.nvmrc` consistency |
| T1.12 | R1.0 | P2 | done | Troubleshooting: import failures, CORS, Google Sheets permissions |
| T1.13 | R1.0 | P2 | done | Cross-link `SECURITY.md` from README + deployment doc |
| T1.14 | R1.0 | P3 | done | Dockerfile + README section OR state “not supported” |
| T1.15 | R1.0 | P2 | done | Document env vars (empty today) + future placeholders |

---

## R1.0 — E2 Onboarding & discoverability

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T2.01 | R1.0 | P2 | done | Define 3 bundled examples (8×8, 12×12, 40×40) as TS/JSON const |
| T2.02 | R1.0 | P2 | done | Add “Load example” controls on main page |
| T2.03 | R1.0 | P2 | done | Example load sets grid + model + validation state correctly |
| T2.04 | R1.0 | P2 | done | “Load blank template” (headers only) |
| T2.05 | R1.0 | P2 | done | Empty-state panel: CTAs for example + template |
| T2.06 | R1.0 | P2 | done | Link `public/templates/videohub-template.csv` + format blurb |
| T2.07 | R1.0 | P2 | done | Tooltips on column headers |
| T2.08 | R1.0 | P2 | done | Collapsible “How to paste from Excel” |
| T2.09 | R1.0 | P2 | done | First-visit `localStorage` hint (dismissible) |
| T2.10 | R1.0 | P3 | done | Optional Help modal (5 bullets) |
| T2.11 | R1.0 | P2 | done | Keyboard reachability: example / import / download |
| T2.12 | R1.0 | P2 | todo | Manual script: new user → example → download under 60 s |
| T2.13 | R1.0 | P3 | todo | Optional README screenshot/GIF |

---

## R1.0 — E3 Live XML preview & routing diagram

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T3.01 | R1.0 | P2 | done | Derived `xmlString` same code path as download |
| T3.02 | R1.0 | P2 | done | Debounce XML generation |
| T3.03 | R1.0 | P2 | done | Collapsible XML preview + line count + copy |
| T3.04 | R1.0 | P2 | done | Syntax highlighting |
| T3.05 | R1.0 | P3 | done | Lazy-load highlighter chunk |
| T3.06 | R1.0 | P2 | done | Large XML (over 500 KB): truncate/virtualize |
| T3.07 | R1.0 | P2 | done | Validation badge (`validateGeneratedXML`) |
| T3.08 | R1.0 | P2 | done | SVG diagram layout (inputs L / outputs R) |
| T3.09 | R1.0 | P2 | done | Edges per route; cap N for perf |
| T3.10 | R1.0 | P2 | done | Hover tooltip on edges |
| T3.11 | R1.0 | P2 | done | Click port: highlight routes |
| T3.12 | R1.0 | P2 | done | Responsive scroll/zoom for large matrices |
| T3.13 | R1.0 | P2 | done | Color-blind-safe palette |
| T3.14 | R1.0 | P2 | done | Unit test: diagram + small fixture |
| T3.15 | R1.0 | P2 | done | UI caption: diagram limitations |

---

## R1.0 — E4 Import pipeline

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T4.01 | R1.0 | P2 | done | Sequence doc: UnifiedImport → page → `/api/parse` |
| T4.02 | R1.0 | P2 | done | Client/server 10 MB limit aligned in errors |
| T4.03 | R1.0 | P2 | done | Map `/api/parse` HTTP statuses → user messages |
| T4.04 | R1.0 | P2 | done | Loading states (file + URL) |
| T4.05 | R1.0 | P2 | done | Slow XLSX: progress/indeterminate UI |
| T4.06 | R1.0 | P2 | done | Map API rows+headers → three-column grid |
| T4.07 | R1.0 | P2 | done | Multi-sheet: sheet picker or “export CSV” guidance until E16 |
| T4.08 | R1.0 | P2 | done | ColumnMappingModal (Input/Output/Label dropdowns) |
| T4.09 | R1.0 | P2 | done | Preview 10 rows in modal before apply |
| T4.10 | R1.0 | P3 | done | Optional: persist last mapping in sessionStorage |
| T4.11 | R1.0 | P2 | done | Expand `suggestColumnMapping` tests (broadcast terms) |
| T4.12 | R1.0 | P2 | done | Google Sheets URL normalization tests |
| T4.13 | R1.0 | P2 | done | Timeout (30s): error copy |
| T4.14 | R1.0 | P2 | done | Direct CSV/XLSX URL: content-type + size checks |
| T4.15 | R1.0 | P2 | done | Server-only structured parse logs (no PII client-side) |
| T4.16 | R1.0 | P2 | done | Procedure `docs/T4.16-SAMPLE-RUNS.md` (sign when run) |

---

## R1.0 — E5 Validation & warnings

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T5.01 | R1.0 | P1 | done | Audit missing-data handlers; list warning codes |
| T5.02 | R1.0 | P1 | done | Integrate `DataWarnings` on main page |
| T5.03 | R1.0 | P1 | done | Policy: block download vs warn-only per type |
| T5.04 | R1.0 | P1 | done | Wire `validateGeneratedXML` before XML download |
| T5.05 | R1.0 | P1 | done | Wire `validateGeneratedTXT` before TXT download |
| T5.06 | R1.0 | P1 | done | Validation fail: actionable message |
| T5.07 | R1.0 | P1 | done | ZIP: both validators; fail-closed policy |
| T5.08 | R1.0 | P1 | done | `TemplateDownload` on import parse failure |
| T5.09 | R1.0 | P2 | done | Unit tests: validator blocks malformed output |
| T5.10 | R1.0 | P2 | done | Dedupe warnings vs `validateMapping` errors |

---

## R1.0 — E6 Code health & refactor

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T6.01 | R1.0 | P2 | done | Create `components/workspace/` (or similar) |
| T6.02 | R1.0 | P2 | done | Extract `DeviceModelSelector` |
| T6.03 | R1.0 | P2 | done | Extract `ThreeColumnGrid` + paste |
| T6.04 | R1.0 | P2 | done | Extract `ModificationPanel` |
| T6.05 | R1.0 | P2 | done | Extract `PreviewPanels` |
| T6.06 | R1.0 | P2 | done | Extract `DownloadActions` |
| T6.07 | R1.0 | P2 | done | `useVideohubWorkspace` in `components/home/useVideohubWorkspaceState.tsx` |
| T6.08 | R1.0 | P2 | done | Extract `useFileImport` |
| T6.09 | R1.0 | P2 | done | Thin `app/page.tsx` + `HomePageClient` / `HomePageView` |
| T6.10 | R1.0 | P1 | todo | Fix TS errors (labels/both paths per PROJECT-STATUS) |
| T6.11 | R1.0 | P2 | todo | Incremental strict TS if desired |
| T6.12 | R1.0 | P2 | todo | Remove dead imports/state after extraction |
| T6.13 | R1.0 | P2 | done | Keep legacy; optional `DISABLE_LEGACY_ROUTES` |
| T6.14 | R1.0 | P2 | n/a | Delete path not chosen (see T6.13) |
| T6.15 | R1.0 | P2 | done | `middleware.ts` + README env |
| T6.16 | R1.0 | P2 | done | `useVideohubWorkspaceState` → `lib/parsing/threeColumnParser` + `numberExtraction` + `broadcastIdentifiers` |
| T6.17 | R1.0 | P2 | done | Jest ignores `e2e/` |
| T6.18 | R1.0 | P2 | done | `UnifiedImport` canonical; removed `UrlImport.tsx` |

---

## R1.0 — E7 Tests & QA

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T7.01 | R1.0 | P2 | done | `lib/labelTextTransforms.ts` + `labelTextTransforms.test.ts` |
| T7.02 | R1.0 | P2 | done | `missingDataHandlers.test.ts` |
| T7.03 | R1.0 | P2 | done | See T7.01 / `labelTextTransforms.test.ts` |
| T7.04 | R1.0 | P2 | done | See T7.01 / `labelTextTransforms.test.ts` |
| T7.05 | R1.0 | P2 | done | `threeColumnParser.test.ts` |
| T7.06 | R1.0 | P2 | done | `validateMapping.test.ts` port limits |
| T7.07 | R1.0 | P2 | todo | Add `samples/` anonymized CSV/XLSX |
| T7.08 | R1.0 | P2 | done | `docs/QA-REGRESSION-CHECKLIST.md` |
| T7.09 | R1.0 | P2 | todo | Import API tests (mock multipart + URL JSON) |
| T7.10 | R1.0 | P2 | todo | Coverage threshold on `lib/` (tune %) |
| T7.11 | R1.0 | P2 | done | `docs/T7.11-HARDWARE-VALIDATION-LOG.md` |
| T7.12 | R1.0 | P2 | todo | 10+ production samples in log |
| T7.13 | R1.0 | P0 | done | Fix Jest jsdom / `jest-environment-jsdom` (NFR-12) |
| T7.14 | R1.0 | P0 | done | CI job: `npm ci` + test + build on normal disk (NFR-11) |

---

## R1.0 — E8 Security & operations

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T8.01 | R1.0 | P1 | done | `SECURITY.md` ↔ `next.config.js` headers cross-reference |
| T8.02 | R1.0 | P2 | todo | CSP tightening plan (reduce unsafe-inline long-term) |
| T8.03 | R1.0 | P1 | todo | Verify `importFromUrl` allowlist vs docs |
| T8.04 | R1.0 | P1 | done | `Content-Length` cap on `/api/generate` (`generateApiConstants`) |
| T8.05 | R1.0 | P2 | todo | Rate limiting: pick + document (edge/Vercel/Upstash) |
| T8.06 | R1.0 | P2 | todo | Secrets scan in CI (gitleaks / GH) |
| T8.07 | R1.0 | P2 | todo | Dependabot or Renovate |
| T8.08 | R1.0 | P2 | todo | Incident contact in `SECURITY.md` |
| T8.09 | R1.0 | P3 | todo | Optional Sentry + privacy disclosure |
| T8.10 | R1.0 | P2 | todo | Internal SSRF pen-test on URL import |

---

## R1.0 — E10 CI/CD

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T10.01 | R1.0 | P0 | done | GH Actions (or equiv): `npm ci`, lint, test, build |
| T10.02 | R1.0 | P0 | done | Run on PR + main |
| T10.03 | R1.0 | P0 | done | Fail on lint error (policy for warnings) |
| T10.04 | R1.0 | P0 | done | Cache dependencies between runs |
| T10.05 | R1.0 | P2 | done | README workflow badge |
| T10.06 | R1.0 | P3 | todo | Optional preview deploy per PR |
| T10.07 | R1.0 | P0 | done | Block merge if tests fail (workflow + GitHub branch protection) |

---

## R1.0 — E11 Accessibility

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T11.01 | R1.0 | P2 | todo | Landmarks + heading hierarchy |
| T11.02 | R1.0 | P2 | todo | Labels on all inputs |
| T11.03 | R1.0 | P2 | todo | Focus visible audit |
| T11.04 | R1.0 | P2 | todo | `aria-live` for validation errors |
| T11.05 | R1.0 | P2 | todo | Diagram text alternative / table fallback |
| T11.06 | R1.0 | P3 | todo | Optional keyboard shortcuts doc |
| T11.07 | R1.0 | P2 | todo | axe-core in CI (smoke) |
| T11.08 | R1.0 | P2 | todo | Contrast check errors/success |

---

## R1.0 — E12 Performance

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T12.01 | R1.0 | P2 | todo | Profile after E6 refactor |
| T12.02 | R1.0 | P2 | todo | Confirm debounce tuning |
| T12.03 | R1.0 | P2 | todo | Memoize heavy paths; single XML compute |
| T12.04 | R1.0 | P2 | todo | 496 rows: virtualize/paginate spike |
| T12.05 | R1.0 | P3 | todo | Optional Web Worker spike |
| T12.06 | R1.0 | P2 | todo | Lighthouse budget documented |

---

## R1.0 — E13 API documentation

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T13.01 | R1.0 | P2 | todo | Document `/api/generate` |
| T13.02 | R1.0 | P2 | todo | Document `/api/parse` |
| T13.03 | R1.0 | P2 | todo | Export Zod/types as contract |
| T13.04 | R1.0 | P2 | todo | CORS note for self-hosters |
| T13.05 | R1.0 | P3 | todo | Optional OpenAPI from Zod |

---

## R1.0 — E14 Release engineering

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T14.01 | R1.0 | P2 | todo | Align `package.json` version vs marketing/docs |
| T14.02 | R1.0 | P2 | todo | Tag `v1.0.0` when §18.22 complete |
| T14.03 | R1.0 | P2 | todo | CHANGELOG R1.0 section |
| T14.04 | R1.0 | P3 | todo | Release notes template |
| T14.05 | R1.0 | P2 | todo | Browser support statement in README |

---

## R1.0 — E15 Legal & branding

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T15.01 | R1.0 | P2 | todo | LICENSE vs README vs package.json |
| T15.02 | R1.0 | P2 | todo | `/privacy` vs actual data flows |
| T15.03 | R1.0 | P3 | todo | NOTICE file if redistributing |
| T15.04 | R1.0 | P2 | todo | Blackmagic compatibility disclaimer |
| T15.05 | R1.0 | P2 | todo | Footer: version + privacy + license |

---

## R1.0 — E16 Advanced Excel / multi-sheet

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T16.01 | R1.0 | P2 | todo | Decision: embed AdvancedMapping vs `/import/advanced` |
| T16.02 | R1.0 | P2 | todo | Wire sheet list from `/api/parse` when `sheets[]` |
| T16.03 | R1.0 | P2 | todo | Orientation toggle parity |
| T16.04 | R1.0 | P2 | todo | SPA → `/api/parse-advanced` |
| T16.05 | R1.0 | P2 | todo | Merge rows into grid with confirm |
| T16.06 | R1.0 | P1 | todo | Security: base64 buffer size + timeout |
| T16.07 | R1.0 | P2 | todo | Manual E2E multi-sheet workbook |
| T16.08 | R1.0 | P2 | todo | README: complex Excel path |

---

## R1.0 — E17 Microcopy

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T17.01 | R1.0 | P2 | todo | Inventory user-visible strings |
| T17.02 | R1.0 | P2 | todo | Standardize tone |
| T17.03 | R1.0 | P2 | todo | Glossary: Input/Source, Output/Destination |
| T17.04 | R1.0 | P2 | todo | Centralize strings (`lib/strings.ts` or `messages/en.ts`) |
| T17.05 | R1.0 | P2 | todo | Port numbers in errors: 1-based UI vs 0-based XML doc |

---

## R1.0 — E18 Responsive & touch

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T18.01 | R1.0 | P2 | todo | Mobile breakpoint audit |
| T18.02 | R1.0 | P2 | todo | Touch targets ≥ 44px |
| T18.03 | R1.0 | P2 | todo | Tablet: file picker fallback visible |
| T18.04 | R1.0 | P3 | todo | Optional sticky download bar on small screens |

---

## R2.0+ — E9 Phase 2+ product expansion

| ID | Release | P | Status | Description |
|----|---------|---|--------|-------------|
| T9.01 | R2.0+ | P2 | todo | Batch UX: file queue + per-file status |
| T9.02 | R2.0+ | P2 | todo | Batch: parse each file → tab or wizard |
| T9.03 | R2.0+ | P2 | todo | Batch ZIP: multiple XML/TXT + manifest |
| T9.04 | R2.0+ | P2 | todo | Batch: API vs client-only + size limits |
| T9.05 | R2.0+ | P2 | todo | Parse `VideohubConfig` XML → internal model |
| T9.06 | R2.0+ | P2 | todo | Map Buttons labels → grid |
| T9.07 | R2.0+ | P2 | todo | Diff view before merge |
| T9.08 | R2.0+ | P2 | todo | XML without Meta section |
| T9.09 | R2.0+ | P2 | todo | Research device network/API |
| T9.10 | R2.0+ | P2 | todo | Credentials storage design (not in client) |
| T9.11 | R2.0+ | P2 | todo | Device push: dry-run + confirm + audit |
| T9.12 | R2.0+ | P2 | todo | Device rollback story |
| T9.13 | R2.0+ | P2 | todo | localStorage template schema (versioned) |
| T9.14 | R2.0+ | P2 | todo | Import/export templates JSON |
| T9.15 | R2.0+ | P2 | todo | Merge templates with E2 examples |
| T9.16 | R2.0+ | P3 | todo | Dark mode (`next-themes` / CSS vars) |
| T9.17 | R2.0+ | P3 | todo | Dark mode contrast audit for SVG/charts |
| T9.18 | R2.0+ | P3 | todo | Auth provider ADR |
| T9.19 | R2.0+ | P3 | todo | Cloud project save API design |
| T9.20 | R2.0+ | P3 | todo | Mobile: Capacitor vs PWA eval |
| T9.21 | R2.0+ | P3 | todo | Undo/redo (session-only) |
| T9.22 | R2.0+ | P3 | todo | Export CSV/XLSX from model or imported XML |

---

## Quick checkbox index (R1.0 only)

Copy into a GitHub Issue for a milestone burn-down.

- [x] E1: T1.01–T1.15  
- [x] E2: T2.01–T2.13  
- [x] E3: T3.01–T3.15  
- [x] E4: T4.01–T4.16  
- [x] E5: T5.01–T5.10  
- [ ] E6: T6.01–T6.18 *(T6.11 optional stricter TS only)*  
- [ ] E7: T7.01–T7.14 (T7.01–T7.06, T7.08, T7.11 done; T7.07, T7.09–T7.10, T7.12 open)  
- [ ] E8: T8.01–T8.10 (T8.01, T8.04 done)  
- [ ] E10: T10.01–T10.07  
- [ ] E11: T11.01–T11.08  
- [ ] E12: T12.01–T12.06  
- [ ] E13: T13.01–T13.05  
- [ ] E14: T14.01–T14.05  
- [ ] E15: T15.01–T15.05  
- [ ] E16: T16.01–T16.08  
- [ ] E17: T17.01–T17.05  
- [ ] E18: T18.01–T18.04  

**Ship gate:** complete §18.22 in [`PRD.md`](./PRD.md).
