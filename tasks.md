# All work — Videohub XML Builder

Single checklist for everything left to reach **R1.0** (full product + engineering bar) and optional **R2.0+** backlog.  
**Details & acceptance criteria:** [`docs/PRD.md`](docs/PRD.md) §8–§9 and §18. **Ship gate:** PRD §18.22.

**Counts:** 164 tasks for R1.0 · 22 for R2.0+ · **186 total**

---

## Do these first (P0 — CI, tests, build)

- [x] **T7.13** — Fix Jest: add `jest-environment-jsdom` or align `jest.config` so `npm test` works on a clean clone  
- [x] **T7.14** — CI job: `npm ci` + lint + test + `next build` on a normal disk path (not cloud-sync only)  
- [x] **T10.01** — Add CI workflow: `npm ci`, lint, test, build  
- [x] **T10.02** — Run CI on every PR and on `main`  
- [x] **T10.03** — Fail pipeline on lint error (decide warning policy)  
- [x] **T10.04** — Cache dependencies in CI  
- [x] **T10.07** — Block merge when tests fail *(enable “require status checks” on GitHub for the CI workflow)*  

---

## R1.0 — E1 Documentation & developer experience

- [x] **T1.01** (P1) — README: SPA-only architecture; `/map` `/review` = legacy or remove from main story  
- [x] **T1.02** — README: “current vs legacy” short diagram or bullets  
- [x] **T1.03** — README: one clear Quick Start (`quick-start.bat` / `pnpm dev`)  
- [x] **T1.04** — README: fix stack/footer version drift (e.g. Next 15)  
- [x] **T1.05** (P1) — `PRODUCT-ROADMAP.md`: honest status; link PRD §18  
- [x] **T1.06** (P1) — `CHANGELOG.md`: bring up to date with major milestones  
- [x] **T1.07** — `docs/ADR/`: 001 SPA canonical, 002 legacy disposition  
- [x] **T1.08** — `LEGACY-CODE.md`: cross-link PRD epics  
- [x] **T1.09** (P1) — `PROJECT-STATUS.md`: PRD v1.3+, §18.22, `tasks.md`  
- [x] **T1.10** (P3) — `CONTRIBUTING.md` if repo is public  
- [x] **T1.11** — README: Node/pnpm + `.nvmrc` alignment  
- [x] **T1.12** — README: troubleshooting (import, CORS, Sheets permissions)  
- [x] **T1.13** — Link `SECURITY.md` from README / deploy notes  
- [x] **T1.14** (P3) — Dockerfile + README **or** state Docker not supported  
- [x] **T1.15** — Document env vars (none today) + future placeholders  

---

## R1.0 — E2 Onboarding & discoverability

- [x] **T2.01** — Three bundled examples (8×8, 12×12, 40×40) as data in repo  
- [x] **T2.02** — UI: “Load example” on main page  
- [x] **T2.03** — Example load: correct grid, model, validation state  
- [x] **T2.04** — “Blank template” load (headers only)  
- [x] **T2.05** — Empty state: CTAs for example + CSV template  
- [x] **T2.06** — Prominent link to `public/templates/videohub-template.csv` + format hint  
- [x] **T2.07** — Tooltips on Input / Output / Signal column headers  
- [x] **T2.08** — Collapsible “how to paste from Excel”  
- [x] **T2.09** — One-time first-visit hint (`localStorage`, dismissible)  
- [x] **T2.10** (P3) — Optional Help modal (short bullets)  
- [x] **T2.11** — Keyboard: reach example, import, download  
- [x] **T2.12** — Manual test: new user → example → valid download under 60s *(automated: `npm run test:e2e` — `e2e/t2-12-new-user-happy-path.spec.ts`)*  
- [x] **T2.13** (P3) — Optional README screenshot or GIF *(run `npm run test:e2e:screenshot` → `docs/images/readme-app.png`)*  

---

## R1.0 — E3 Live XML preview & routing diagram

- [x] **T3.01** — Single source of truth: `xmlString` from same pipeline as download  
- [x] **T3.02** — Debounced XML preview updates  
- [x] **T3.03** — Collapsible XML panel: lines, copy button  
- [x] **T3.04** — Syntax highlighting  
- [x] **T3.05** (P3) — Lazy-load highlighter chunk  
- [x] **T3.06** — Huge XML: truncate / virtualize / expand  
- [x] **T3.07** — Badge: `validateGeneratedXML` OK / errors  
- [x] **T3.08** — SVG: inputs left, outputs right  
- [x] **T3.09** — Draw route edges; cap count for performance  
- [x] **T3.10** — Hover tooltips on edges  
- [x] **T3.11** — Click port: highlight connected routes  
- [x] **T3.12** — Large matrices: scroll / zoom  
- [x] **T3.13** — Color-blind-safe styling  
- [x] **T3.14** — Unit test: diagram + small fixture  
- [x] **T3.15** — On-screen note of diagram limits  

---

## R1.0 — E4 Import pipeline (file, URL, mapping)

- [x] **T4.01** — Doc: sequence UnifiedImport → `page.tsx` → `/api/parse`  
- [x] **T4.02** — Same 10 MB limit and message on client + server  
- [x] **T4.03** — Map every parse API status to friendly UI copy  
- [x] **T4.04** — Loading UI for file + URL import  
- [x] **T4.05** — Slow XLSX: progress or staged status  
- [x] **T4.06** — Map parsed rows into three-column grid  
- [x] **T4.07** — Multi-sheet: minimal sheet picker or “export CSV first” until E16  
- [x] **T4.08** — Column mapping modal (Input / Output / Label)  
- [x] **T4.09** — Modal: preview 10 rows before apply  
- [x] **T4.10** (P3) — Optional: remember last mapping in `sessionStorage`  
- [x] **T4.11** — Tests: `suggestColumnMapping` + broadcast keywords  
- [x] **T4.12** — Tests: Google Sheets URL shapes  
- [x] **T4.13** — 30s timeout: clear error + optional retry hint  
- [x] **T4.14** — Direct file URL: check type + size before full download  
- [x] **T4.15** — Server-only parse failure logs (no PII in browser)  
- [x] **T4.16** — Manual runs on 5 `samples/` files *(procedure + table: `docs/T4.16-SAMPLE-RUNS.md`)* — **you still run imports and fill the sign-off line when done**  

---

## R1.0 — E5 Validation, warnings, post-generation checks

- [x] **T5.01** (P1) — List all warning codes from missing-data handlers  
- [x] **T5.02** (P1) — Wire `DataWarnings` into main UI  
- [x] **T5.03** (P1) — Decide block vs warn per warning type; show in UI  
- [x] **T5.04** (P1) — Run `validateGeneratedXML` before XML download  
- [x] **T5.05** (P1) — Run `validateGeneratedTXT` before TXT download  
- [x] **T5.06** (P1) — Validation failure: actionable copy  
- [x] **T5.07** (P1) — ZIP: run both validators; fail closed (or document alternative)  
- [x] **T5.08** (P1) — `TemplateDownload` when import parse fails  
- [x] **T5.09** — Tests: validators catch bad output  
- [x] **T5.10** — Dedupe vs `validateMapping` messages  

---

## R1.0 — E6 Code health & legacy

- [x] **T6.01** — Folder for extracted workspace components  
- [x] **T6.02** — Extract `DeviceModelSelector`  
- [x] **T6.03** — Extract `ThreeColumnGrid` + paste  
- [x] **T6.04** — Extract `ModificationPanel`  
- [x] **T6.05** — Extract `PreviewPanels`  
- [x] **T6.06** — Extract `DownloadActions`  
- [x] **T6.07** — Extract `useVideohubWorkspace` (`components/home/useVideohubWorkspaceState.tsx`; re-export `hooks/useVideohubWorkspace.ts`)  
- [x] **T6.08** — Extract `useFileImport` (`hooks/useFileImport.ts`)  
- [x] **T6.09** — `app/page.tsx` only orchestration (`HomePageClient` + `HomePageView`; target met)  
- [x] **T6.10** (P1) — Fix TS issues (labels / “both” paths); `tsc` clean; home split lint cleanup (`useVideohubWorkspaceState` imports, `HomePageView` destructure, `detectModelFromData` typing, dead validation branches); ESLint `_` ignore pattern  
- [ ] **T6.11** — Stricter TS incrementally if wanted  
- [x] **T6.12** — Remove dead code after extraction (legacy `/map` `/review` catch bindings + unused import; workspace uses shared `lib` parser — see T6.16)  
- [x] **T6.13** — Decision: delete legacy routes or feature-flag *(keep; optional redirect via `DISABLE_LEGACY_ROUTES`)*  
- [x] **T6.14** — If delete: remove `app/map`, `app/review`, dead components, redirects *(N/A — keep path chosen in T6.13)*  
- [x] **T6.15** — If keep: env flag + README warning (`middleware.ts` + README env)  
- [x] **T6.16** — Move reusable parsing from legacy into `lib/` *(home hook now imports `parseThreeColumns` / `extractNumber` / `isBroadcastIdentifier` from `lib/parsing/*` instead of ~450-line duplicate)*  
- [x] **T6.17** — Fix Jest paths after file moves *(e2e ignored in `jest.config.js`)*  
- [x] **T6.18** — One import UI story: **`UnifiedImport`** canonical; removed duplicate **`components/UrlImport.tsx`**  

---

## R1.0 — E7 Tests & QA

- [x] **T7.01** — Table tests: every modification flag → golden labels *( **`lib/labelTextTransforms.ts`** + **`__tests__/labelTextTransforms.test.ts`** — uppercase, truncate max/specific, shorten chain, whitelist, prepend port index)*  
- [x] **T7.02** — Tests: fill empty outputs (both modes) *( **`__tests__/missingDataHandlers.test.ts`** — parallel / specific / skip)*  
- [x] **T7.03** — Tests: whitelist + shorten *(covered under **T7.01** / **`labelTextTransforms.test.ts`)*  
- [x] **T7.04** — Tests: truncate rules → output strings *(covered under **T7.01** / **`labelTextTransforms.test.ts`)*  
- [x] **T7.05** — Tests: three-column parser edge cases *( **`__tests__/threeColumnParser.test.ts`**)*  
- [x] **T7.06** — Tests: `validateMapping` port limits *( **`validateMapping.test.ts`** — 8×8 out-of-range input/output)*  
- [ ] **T7.07** — Add `samples/` CSV + XLSX (anonymized)  
- [x] **T7.08** — `docs/QA-REGRESSION-CHECKLIST.md`  
- [ ] **T7.09** — Mock tests for `/api/parse` (file + URL JSON)  
- [ ] **T7.10** — Coverage goal on `lib/` (pick %)  
- [x] **T7.11** — Hardware validation log template *( **`docs/T7.11-HARDWARE-VALIDATION-LOG.md`** — fill rows on real hardware)*  
- [ ] **T7.12** — Run 10+ real-world samples; log results  
- [x] **T7.13** — *(listed under P0 above)*  
- [x] **T7.14** — *(listed under P0 above)*  

---

## R1.0 — E8 Security & operations

- [x] **T8.01** (P1) — One security doc: `next.config` headers = `SECURITY.md` (cross-reference note in `SECURITY.md`)  
- [ ] **T8.02** — Plan to tighten CSP over time  
- [ ] **T8.03** (P1) — `importFromUrl` allowlist matches written policy  
- [x] **T8.04** (P1) — Max body size on `/api/generate` (`Content-Length` vs `MAX_GENERATE_BODY_BYTES`)  
- [ ] **T8.05** — Rate limiting chosen + documented  
- [ ] **T8.06** — Secret scanning in CI  
- [ ] **T8.07** — Dependabot or Renovate  
- [ ] **T8.08** — Real contact path in `SECURITY.md`  
- [ ] **T8.09** (P3) — If Sentry (or similar): privacy page updated  
- [ ] **T8.10** — Internal SSRF try-list against URL import  

---

## R1.0 — E10 CI/CD (remaining)

- [x] **T10.05** — README badge for CI  
- [ ] **T10.06** (P3) — Optional Vercel preview per PR  

---

## R1.0 — E11 Accessibility

- [ ] **T11.01** — Landmarks + sensible headings  
- [ ] **T11.02** — Label every control  
- [ ] **T11.03** — Focus rings visible  
- [ ] **T11.04** — `aria-live` for errors  
- [ ] **T11.05** — Diagram accessible summary or table fallback  
- [ ] **T11.06** (P3) — Optional shortcut cheatsheet  
- [ ] **T11.07** — axe in CI (smoke)  
- [ ] **T11.08** — Error/success contrast check  

---

## R1.0 — E12 Performance

- [ ] **T12.01** — Profile main page after refactor  
- [ ] **T12.02** — Confirm debounce timings  
- [ ] **T12.03** — Memoize; avoid double XML build  
- [ ] **T12.04** — Spike: virtualization for 496 rows  
- [ ] **T12.05** (P3) — Optional Web Worker for heavy parse  
- [ ] **T12.06** — Write Lighthouse / perf budget in docs  

---

## R1.0 — E13 API documentation

- [ ] **T13.01** — Document `POST /api/generate`  
- [ ] **T13.02** — Document `POST /api/parse`  
- [ ] **T13.03** — Export shared types / Zod as contract  
- [ ] **T13.04** — CORS note for self-host  
- [ ] **T13.05** (P3) — Optional OpenAPI  

---

## R1.0 — E14 Release engineering

- [ ] **T14.01** — Align `package.json` version with docs/marketing  
- [ ] **T14.02** — Tag `v1.0.0` when §18.22 done  
- [ ] **T14.03** — CHANGELOG R1.0 entry  
- [ ] **T14.04** (P3) — Release notes template  
- [ ] **T14.05** — Supported browsers in README  

---

## R1.0 — E15 Legal & branding

- [ ] **T15.01** — LICENSE matches README + package  
- [ ] **T15.02** — `/privacy` matches real behavior (analytics, errors, hosting)  
- [ ] **T15.03** (P3) — NOTICE file if you redistribute builds  
- [ ] **T15.04** — Blackmagic “not affiliated” disclaimer  
- [ ] **T15.05** — Footer: version + privacy + license  

---

## R1.0 — E16 Advanced Excel / multi-sheet

- [ ] **T16.01** — Choose: embed AdvancedMapping vs `/import/advanced` route  
- [ ] **T16.02** — Use `sheets[]` from parse response in UI  
- [ ] **T16.03** — Row/column orientation like legacy  
- [ ] **T16.04** — Call `/api/parse-advanced` from SPA  
- [ ] **T16.05** — Merge into grid with confirm  
- [ ] **T16.06** (P1) — Limits + timeout for base64 buffer path  
- [ ] **T16.07** — Manual test on multi-sheet workbook  
- [ ] **T16.08** — README: complex Excel path  
- [ ] **(Alternative)** — Instead of E16: README only — “export CSV for multi-sheet” + ticket link *(PRD §18.22)*  

---

## R1.0 — E17 Microcopy

- [ ] **T17.01** — Inventory strings in `page.tsx` + import UI  
- [ ] **T17.02** — One voice (short, direct)  
- [ ] **T17.03** — Glossary: Input vs Source, Output vs Destination  
- [ ] **T17.04** — Central string module for future i18n  
- [ ] **T17.05** — Document 1-based UI vs 0-based XML in errors/help  

---

## R1.0 — E18 Responsive & touch

- [ ] **T18.01** — Mobile layout: stacked cards, scrollable table  
- [ ] **T18.02** — Touch targets ≥ 44px on primaries  
- [ ] **T18.03** — Tablet: visible file picker fallback  
- [ ] **T18.04** (P3) — Optional sticky download bar  

---

## R1.0 — Final sign-off (from PRD §18.22)

Check when the **epic buckets** above are done.

- [ ] Product/UX: E2, E3, E4, E17, E18 + E16 **or** documented deferral  
- [ ] Correctness: E5, E7 (incl. hardware log)  
- [ ] Engineering: E6, E10, E12, E11  
- [ ] Security/ops/legal: E8, E13, E14, E15  
- [x] Documentation: E1  

---

## R2.0+ — E9 (after R1.0; not required for first ship)

- [ ] **T9.01** — Batch: file queue UI  
- [ ] **T9.02** — Batch: parse flow (tabs or wizard)  
- [ ] **T9.03** — Batch: ZIP with many XML/TXT + manifest  
- [ ] **T9.04** — Batch: size limits + API vs client-only  
- [ ] **T9.05** — Import XML → internal model  
- [ ] **T9.06** — Map button labels back to grid  
- [ ] **T9.07** — Diff before merge  
- [ ] **T9.08** — XML without Meta  
- [ ] **T9.09** — Research device push APIs  
- [ ] **T9.10** — Secure credential storage design  
- [ ] **T9.11** — Device push: confirm + audit  
- [ ] **T9.12** — Device rollback story  
- [ ] **T9.13** — Named templates in `localStorage`  
- [ ] **T9.14** — Import/export template JSON files  
- [ ] **T9.15** — Templates + examples don’t duplicate  
- [ ] **T9.16** (P3) — Dark mode  
- [ ] **T9.17** (P3) — Dark mode diagram contrast  
- [ ] **T9.18** (P3) — Auth provider ADR  
- [ ] **T9.19** (P3) — Cloud save design  
- [ ] **T9.20** (P3) — PWA / Capacitor eval  
- [ ] **T9.21** (P3) — Undo/redo (session)  
- [ ] **T9.22** (P3) — Export CSV/XLSX from model or XML  

---

*Same task set as [`docs/TASKS.md`](docs/TASKS.md) (table view). Edit the PRD if you rename tasks; update both files together.*
