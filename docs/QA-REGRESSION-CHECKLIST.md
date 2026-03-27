# QA regression checklist (R1.0)

Manual smoke tests before a release or after large refactors. Complements **`npm test`**, **`npm run lint`**, and **`npm run build`**.

## Import

- [ ] **CSV file**: Upload a three-column CSV → mapping modal → grid fills → validation runs.
- [ ] **XLSX single sheet**: Upload workbook with one data sheet → same as above.
- [ ] **XLSX multi-sheet**: Upload workbook with multiple data sheets → sheet picker → pick sheet → mapping → grid.
- [ ] **Oversize file**: File &gt; 10MB → clear error and template fallback where applicable.
- [ ] **URL import**: Valid published CSV/XLSX or Sheets export URL → data loads or sensible error (timeout, CORS, etc.).

## Grid & model

- [ ] **Load example** (8×8, 12×12, 40×40): Model and rows match example.
- [ ] **Blank row**: Grid minimal state; no spurious blocking errors.
- [ ] **Paste**: Tabular paste from spreadsheet distributes columns; model auto-detect if enabled.
- [ ] **Reset grid**: Clears user data appropriately.

## Modifications & preview

- [ ] Toggle several **modification** options → **Prepared output** / diagram labels reflect changes.
- [ ] **Live parsing** / **Data warnings** show expected duplicate or unmatched route messages when provoked.

## Download

- [ ] **Generate XML** for a standard model → file downloads; device accepts or validates in your usual tool.
- [ ] **Generate labels** (Videohub device only path) → TXT looks correct.
- [ ] **ZIP (both)** where enabled → contains XML + labels.
- [ ] **Pre-download validation**: Intentionally invalid mapping → blocked with actionable message (no silent bad file).

## Legacy routes (optional)

If **`/map`** or **`/review`** remain in the build: open pages only to confirm they load or are intentionally gated; canonical UX is **`/`**.

## Notes

- Record date, commit, tester, and any failures in your release log.
- For **`samples/`** file matrix, see **`tasks.md`** **T4.16**.
