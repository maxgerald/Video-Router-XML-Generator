# Videohub XML Builder

A production-ready Next.js 15 web application for converting CSV or Excel data into Blackmagic Videohub routing XML files.

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=github)](./.github/workflows/ci.yml)

If this repo is hosted on GitHub under `OWNER/REPO`, you can swap the line above for a live status badge:

`[![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg)](https://github.com/OWNER/REPO/actions/workflows/ci.yml)`

## Architecture

**Current (canonical):** Single-page app at **`/`** — three-column grid, optional file/URL import, device model selection, modifications, live previews, download XML / labels TXT / ZIP. This is the path described in [`docs/PRD.md`](./docs/PRD.md) §6.

### Import pipeline (sequence)

1. **`UnifiedImport`** calls **`POST /api/parse`**: for files, `multipart/form-data` with `file`, `type` (`csv` | `xlsx`), and optional `sheetIndex` (0-based) after the user picks a worksheet; for links, JSON `{ "type": "url", "url": "…", "sheetIndex"?: number }`.
2. **`app/api/parse/route.ts`** runs **`lib/parseCsv`**, **`lib/parseXlsx`**, or **`lib/importFromUrl`** (server-side URL fetch). Shared limits: **`lib/importConstants.ts`** (**10MB**, **30s** timeout). Failures are logged on the server without echoing file contents (see PRD E4).
3. **`app/page.tsx`** receives `headers` + `rows`, may open **Choose a worksheet** when `multiSheet` is true, then opens **Map columns** (10-row preview). **Apply to grid** writes Input / Output / Signal columns. Optional column choice is remembered in **`sessionStorage`** (`videohub-import-column-mapping`).

**Legacy (not the default journey):** Routes **`/map`** and **`/review`**, plus components like `AdvancedMapping` / `ColumnMapper` / `DataPreview`, are from an older multi-step workflow. They remain in the tree for reference and possible reuse; see [`docs/LEGACY-CODE.md`](./docs/LEGACY-CODE.md) and ADRs [`docs/ADR/001-spa-canonical-ux.md`](./docs/ADR/001-spa-canonical-ux.md), [`docs/ADR/002-legacy-disposition.md`](./docs/ADR/002-legacy-disposition.md).

### Current vs legacy (at a glance)

| | Current SPA | Legacy |
|---|-------------|--------|
| **Entry** | `/` | `/map`, `/review` |
| **Flow** | Paste or import → edit → download | Upload → map columns → review → generate |
| **Status** | Supported | Not linked from main UX; build must stay clean |

## Features

- **Single-Page Application**: All functionality on one page with real-time updates
- **Three-Column Table Input**: Paste or type Input Labels, Output Labels, and Signal/Route data
- **Auto-Detection**: Automatically suggests the correct Videohub model based on your data
- **Data Modifications**: Comprehensive text transformation options:
  - Truncate to max length (32 chars) or custom length
  - Shorten labels (remove vowels, double letters, spaces, add hyphens)
  - Whitelist protection for specific words/phrases
  - Prepend port numbers to labels
  - Fill empty outputs with parallel or specific routes
  - Uppercase standardization
- **Live Previews**: Real-time parsing preview and prepared output preview
- **Multiple Device Support**: Support for Videohub 8x8, 10x10, 12x12, 20x20, 24x24, 40x40, 80x80, 120x120, and custom configurations
- **Data Validation**: Real-time validation against Videohub device specifications
- **Multiple Download Options**: Download XML, Labels TXT, or both as ZIP
- **Clean UI**: Modern interface built with Tailwind CSS and shadcn/ui components
- **Type Safety**: Full TypeScript implementation with comprehensive validation
- **Security First**: Comprehensive security measures including file validation, secure headers, and input sanitization
- **Latest Tech Stack**: Built with Next.js 15, React 18, TypeScript 5.7, and ESLint 9

## Tech Stack

- **Framework**: Next.js 15.5.2 (App Router)
- **Language**: TypeScript 5.7.2
- **React**: 18.3.1 (Stable)
- **Styling**: Tailwind CSS 3.4.1 + shadcn/ui
- **Parsing**: papaparse 5.4.2 (CSV), exceljs 4.4.0 (XLSX)
- **Validation**: Zod 3.23.8
- **XML Generation**: xmlbuilder2 3.0.2
- **Linting**: ESLint 9.17.0

## Prerequisites

- **Node.js:** Use the version in [`.nvmrc`](./.nvmrc) (currently **20**). `nvm use` / `fnm use` / install that LTS from [nodejs.org](https://nodejs.org/).
- **Package manager:** **`npm`** matches the committed `package-lock.json` (used in CI). **pnpm** works if you prefer; use `pnpm install` / `pnpm dev` instead of `npm` below.
- **Browser:** Current Chrome, Edge, or Firefox (Safari smoke-test for download recommended).

> **⚠️ Important**: If you get "node is not recognized" errors, Node.js is not installed or not in your PATH. Install Node.js from the official website and restart your computer.

> **Security Note**: This project uses `exceljs` instead of the `xlsx` package to avoid security vulnerabilities. Excel parsing is handled securely with proper input validation. See [SECURITY.md](./SECURITY.md) for comprehensive security information.

## Quick start

**One path everywhere:** install dependencies, run dev, open http://localhost:3000

```bash
npm ci          # clean install (CI and clones)
# or: npm install

npm run dev
```

**Windows:** you can instead double-click [`quick-start.bat`](./quick-start.bat) (checks Node, installs if needed, starts dev server). Details: [docs/WINDOWS-SETUP.md](./docs/WINDOWS-SETUP.md).

**Important:** Clone or copy the project on a **local disk** (e.g. `C:\videohub-xml-builder`). Cloud-synced folders (Google Drive, OneDrive) often break `npm ci` / `next build` (see PRD NFR-11).

**Production build:**

```bash
npm run build
npm start
```

## Usage Guide

### Quick Start

1. **Paste Your Data**: Copy and paste your three-column data (Input Labels, Output Labels, Signal/Route) into the table
2. **Select Device**: The app will auto-detect the model, or manually select your Videohub device
3. **Apply Modifications** (Optional): Configure text transformations, truncation, and other modifications
4. **Download**: Click "Download XML", "Download Labels TXT", or "Download Both (ZIP)"

### Data Format

Paste tab-separated data with three columns:
- **Input Labels**: Names for your input ports (e.g., "Camera 1", "Graphics")
- **Output Labels**: Names for your output ports (e.g., "PGM", "PVW")
- **Signal/Route**: Routing information in format "Input → Output" (e.g., "1 → 5")

**Example:**
```
Camera 1	PGM	1 → 1
Graphics	PVW	2 → 2
Recorder	Stream	3 → 3
```

### Modifications

The app provides powerful text transformation options:
- **Truncate**: Limit text length to 32 characters (Blackmagic's max) or custom length
- **Shorten Labels**: Remove vowels, double letters, spaces, or add hyphens
- **Whitelist**: Protect specific words/phrases from modifications
- **Port Prefixes**: Add port numbers to input/output labels
- **Fill Empty Outputs**: Automatically route empty outputs

See the "Modifications" section in the app for all available options.

## Supported Videohub Models

| Model (Dropdown Display) | Inputs | Outputs | Key |
|--------------------------|--------|---------|-----|
| Videohub 8x8 | 8 | 8 | `videohub-8x8` |
| Videohub 10x10 | 10 | 10 | `videohub-10x10` |
| Videohub 12x12 | 12 | 12 | `videohub-12x12` |
| Videohub 20x20 | 20 | 20 | `videohub-20x20` |
| Videohub 24x24 | 24 | 24 | `videohub-24x24` |
| Videohub 40x40 | 40 | 40 | `videohub-40x40` |
| Videohub 80x80 | 80 | 80 | `videohub-80x80` |
| Videohub 120x120 | 120 | 120 | `videohub-120x120` |
| Custom Configuration | Variable | Variable | `custom` |

**Note**: The dropdown shows user-friendly model names, but the generated XML always uses `"Blackmagic Videohub"` as the model name to match real device exports.

**Custom Configuration**: Define your own input/output counts for specialized setups or future Videohub models. No upper limit on port counts.

## Data Format Requirements

### CSV Format
```csv
input,output,label
1,5,Camera 1
2,6,Camera 2
3,7,Graphics
```

### Excel Format
- First row should contain column headers
- Data rows follow with input/output port numbers
- Empty rows are automatically skipped

### Column Requirements
- **Input**: Required, must be integers within device range
- **Output**: Required, must be integers within device range  
- **Label**: Optional, used for route descriptions

## API Endpoints

### POST /api/parse
Parse uploaded files or URL imports.

**File Upload:**
```bash
curl -X POST -F "file=@data.csv" -F "type=csv" http://localhost:3000/api/parse
```

**URL Import:**
```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{"type":"url","url":"https://docs.google.com/spreadsheets/d/..."}' \
  http://localhost:3000/api/parse
```

### POST /api/generate
Generate Videohub XML from validated data.

```bash
curl -X POST -H "Content-Type: application/json" \
  -d '{
    "rows": [{"input":"1","output":"5","label":"Camera 1"}],
    "mapping": {"input":"input","output":"output","label":"label"},
    "modelKey": "videohub-12x12"
  }' \
  http://localhost:3000/api/generate
```

## Generated XML Format

```xml
<?xml version="1.0" encoding="UTF-8"?>
<VideohubConfig majorVersion="1" minorVersion="0" model="Blackmagic Videohub">
  <Buttons>
    <Button type="Source" videoType="Input" videoIndex="0" icon="Number"/>
    <Button type="Source" videoType="Input" videoIndex="1" icon="Number"/>
    <!-- ... more input buttons ... -->
    <Button type="Destination" videoType="Output" videoIndex="0" icon="Number"/>
    <Button type="Destination" videoType="Output" videoIndex="1" icon="Number"/>
    <!-- ... more output buttons ... -->
  </Buttons>
  <List>
    <Row portType="Output" portIndex="0" filter="White"/>
    <Row portType="Output" portIndex="1" filter="White"/>
    <!-- ... more output rows ... -->
  </List>
  <Meta>
    <GeneratedBy>Videohub XML Builder</GeneratedBy>
    <GeneratedAt>2024-01-15T10:30:00.000Z</GeneratedAt>
    <RouteCount>3</RouteCount>
    <ModelKey>videohub-12x12</ModelKey>
  </Meta>
</VideohubConfig>
```

### Key Features

- **Official Format**: Matches the exact structure of real Videohub XML exports
- **Button Configuration**: Defines all input and output buttons with proper attributes
- **Output List**: Includes the `<List>` section with `<Row>` elements for each output
- **Standard Model Name**: Uses "Blackmagic Videohub" for all device configurations
- **Metadata**: Includes generation information for reference
- **0-based Indexing**: Uses Blackmagic's 0-based indexing system internally
- **No Routing Section**: Matches real exports which don't include routing information

## Development

### Project structure

```
videohub-xml-builder/
├── app/
│   ├── api/                    # POST /api/parse, /api/generate, /api/parse-advanced
│   ├── map/                    # ⚠️ Legacy route (not default UX)
│   ├── review/                 # ⚠️ Legacy route (not default UX)
│   ├── privacy/                # Privacy page
│   ├── page.tsx                # Main SPA
│   └── layout.tsx
├── components/                 # Includes UnifiedImport, DataWarnings, etc.
├── lib/                        # Parsers, models, XML build, validation
├── docs/                       # PRD, TASKS, ADR, Windows setup, …
├── __tests__/
├── .github/workflows/ci.yml    # Lint, test, build on PR/push
├── tasks.md                    # Master task checklist (with PRD)
├── quick-start.bat             # Windows convenience launcher
└── SECURITY.md
```

Legacy folders are described in [`docs/LEGACY-CODE.md`](./docs/LEGACY-CODE.md).

### Running tests

```bash
npm test
npm run test:watch
npm test -- --coverage
```

### npm scripts

- `npm run dev` — development server  
- `npm run build` / `npm start` — production  
- `npm run lint` — ESLint (same as CI)  
- `npm test` — Jest

## Deployment

- **Vercel / Node host:** `npm run build` then `npm start` (or platform defaults for Next.js 15).
- **Environment variables:** None required for core functionality. Optional: `DISABLE_LEGACY_ROUTES=true` redirects `/map` and `/review` to `/` (see [`middleware.ts`](./middleware.ts)). Document any you add in PR and [`SECURITY.md`](./SECURITY.md) / privacy copy as needed.
- **Security:** Read [`SECURITY.md`](./SECURITY.md) (headers, uploads, URL import policy). Operational headers live in `next.config.js` — keep docs in sync (PRD **E8**).
- **Docker:** Not supported in-repo; use a generic Node 20+ image if you containerize yourself.

### Example build settings (Vercel-style)

```json
{
  "buildCommand": "npm run build",
  "installCommand": "npm ci",
  "framework": "nextjs"
}
```

## Troubleshooting

### Import (file, URL, Google Sheets)

- **Size / type:** CSV or XLSX, max **10 MB** (enforced client and server).
- **Google Sheets:** The sheet must be reachable as a **public** or **anyone-with-link** export. **Excel Online “private” links** are not supported (use **File → Share → Publish to web** or download CSV and upload).
- **Direct HTTPS URLs:** Only **HTTPS**; domains must match the allowlist in [`lib/importFromUrl.ts`](./lib/importFromUrl.ts) and [`SECURITY.md`](./SECURITY.md). Timeouts apply on the server.
- **CORS / self-hosting:** Browser fetches to arbitrary URLs are not used for import; the app posts the URL to **`/api/parse`**, which fetches server-side. If you fork the app, update allowlists and docs together.

### Validation

- Port numbers must fall within the selected Videohub model; use integers in import columns as documented.
- Remove or fix completely empty rows if parsing behaves unexpectedly.

### Build and dependencies

- Use Node **`.nvmrc`** (see [Prerequisites](#prerequisites)). On Windows, run `diagnose-system.bat` if `node` is not found.
- Clean reinstall: `rm -rf node_modules && npm ci` (or delete `package-lock.json` only if you know you need to regenerate it).
- Run `npm run build` locally before deploying; avoid project roots on cloud-sync drives (see [Quick start](#quick-start)).
- **ERESOLVE / missing packages (Windows):** `scripts\windows\fix-all-dependencies.bat` or `npm run install-deps`.
- **ESLint:** Warnings are common; **errors** fail `next build`. We use `exceljs`, not the `xlsx` (SheetJS) package, for security reasons.

### Excel files

- Corrupt or odd workbooks: re-save as XLSX, try CSV export, or (for multi-table sheets) see PRD **E16** / legacy advanced mapping in [`docs/LEGACY-CODE.md`](./docs/LEGACY-CODE.md).

## Windows batch files

For Windows users, we provide convenient batch files for easy setup and launching:

| File | Purpose | When to Use |
|------|---------|-------------|
| `diagnose-system.bat` | **Check system requirements** | **When scripts don't work** |
| `quick-start.bat` | **All-in-one setup and launch** | **Recommended for daily use** |
| `upgrade-to-latest.bat` | **Upgrade to latest versions** | **When you want the newest features** |
| `setup.bat` | Install dependencies and configure | First time setup only |
| `fix-all-dependencies.bat` | **Fix all dependency conflicts** | **When you get ERESOLVE errors** |
| `launch.bat` | Start development server | After setup is complete |
| `build-and-deploy.bat` | Build for production | When ready to deploy |

**Quick Start**: Simply double-click `quick-start.bat` and the app will be ready in minutes!

See [WINDOWS-SETUP.md](./docs/WINDOWS-SETUP.md) for detailed Windows instructions.

## Security

This application implements comprehensive security measures to protect against common web vulnerabilities:

### Security Features
- **File Upload Security**: Size limits, type validation, and content sanitization
- **URL Import Security**: Domain whitelisting, HTTPS enforcement, and request timeouts
- **HTTP Security Headers**: XSS protection, clickjacking prevention, and content type validation
- **Input Validation**: All user inputs validated with Zod schemas
- **Dependency Security**: Regular audits and secure package management

### Security Commands
```bash
# Check for vulnerabilities
npm run security:audit

# Fix security issues
npm run security:fix

# Run comprehensive security check
npm run security:check
```

For detailed security information, see [SECURITY.md](./SECURITY.md).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) (tests, lint, build, CI).

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Search existing GitHub issues
3. Create a new issue with detailed description
4. Include error messages and steps to reproduce

---

**Stack:** Next.js 15, React 18, TypeScript 5.7, Tailwind CSS 3.4 — details under [Tech stack](#tech-stack).
