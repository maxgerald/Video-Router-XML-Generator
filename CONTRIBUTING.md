# Contributing

Thank you for helping improve Videohub XML Builder.

## Before you open a PR

1. **Branch:** use a short topic branch (`fix/…`, `feat/…`, `docs/…`).
2. **Install:** Node version from [`.nvmrc`](./.nvmrc); then `npm ci` (or `npm install`).
3. **Verify locally:**
   - `npm run lint`
   - `npm test`
   - `npm run build`
   - `npm run test:e2e` *(Playwright; requires `npx playwright install chromium` once)*  
   - For releases or large UI changes, also walk through [`docs/QA-REGRESSION-CHECKLIST.md`](./docs/QA-REGRESSION-CHECKLIST.md).
4. **Scope:** match the [product requirements](./docs/PRD.md) and the [task checklist](./tasks.md); avoid unrelated refactors.

## CI

Pull requests run [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) (lint, test, production build). Fix failures before requesting review.

## If the repo is public

Add your GitHub `OWNER/REPO` to the README CI badge template so the status image resolves.

## Questions

Prefer issues for design or scope questions; keep PR descriptions factual (what changed, why, how tested).
