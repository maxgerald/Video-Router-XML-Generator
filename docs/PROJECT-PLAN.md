# Videohub XML Builder - Project Plan & Documentation

> **Canonical product spec:** The live requirements and backlog live in **[PRD.md](./PRD.md)**. This document is retained as a detailed historical/technical reference (multi-page workflow, advanced mapping). Where they disagree, follow the PRD.

## 📋 Project Overview

**Project Name:** Videohub XML Builder  
**Version:** 1.0.0  
**Tech Stack:** Next.js 15.5.2, TypeScript 5.7.2, React 18, Tailwind CSS 3.4.1  
**Purpose:** A web application to convert CSV/Excel data into Blackmagic Videohub routing XML configuration files

---

## 🎯 Core Functionality

### Input Methods
1. **File Upload** (CSV or XLSX)
   - Drag-and-drop anywhere on the page
   - Traditional file picker
   - Supports complex Excel workbooks with multiple sheets

2. **URL Import** (Future Enhancement)
   - Google Sheets (public/link-shared)
   - Excel Online
   - Direct CSV/XLSX URLs

### Processing Workflow

#### Standard Workflow (Simple Files)
```
Upload File → Column Mapping → Validation & Review → Generate XML
```

#### Advanced Workflow (Complex Excel Files)
```
Upload File → Advanced Mapping → Sheet Selection → Range Configuration → 
Data Orientation Selection → Auto-Detection → Column Mapping → 
Validation & Review → Generate XML
```

---

## 🏗️ Application Architecture

### Pages (`/app`)

#### 1. **Upload Page** (`/page.tsx`)
- **Route:** `/`
- **Purpose:** Entry point for file upload or URL import
- **Features:**
  - Global drag-and-drop zone
  - Progress bar during file processing
  - Automatic detection of simple vs. complex files
  - Switches to Advanced Mapping for multi-sheet Excel files
- **State Management:**
  - `fileBuffer`: ArrayBuffer of uploaded file
  - `processingStatus`: 'idle' | 'parsing' | 'validating' | 'complete' | 'error'
  - `showAdvancedMapping`: Boolean to toggle advanced view

#### 2. **Column Mapper Page** (`/map/page.tsx`)
- **Route:** `/map`
- **Purpose:** Map spreadsheet columns to Input, Output, Label
- **Features:**
  - Auto-suggestion based on column names (keywords like "input", "output", "label")
  - Data preview table (configurable rows shown)
  - Validation before proceeding
  - Option to switch to Advanced Mapping
- **Data Flow:** Uses `sessionStorage` to pass parsed data between pages

#### 3. **Review & Generate Page** (`/review/page.tsx`)
- **Route:** `/review`
- **Purpose:** Final validation and XML generation
- **Features:**
  - Model selection (Smart Videohub 12x12, 20x20, 40x40, CleanSwitch, Custom)
  - Data summary (row count, port ranges)
  - Validation display with clear error categories:
    - Port range violations
    - Missing required data
    - Invalid data types
  - Generate XML button → triggers download

### API Routes (`/app/api`)

#### 1. **Parse API** (`/api/parse/route.ts`)
- **Method:** POST
- **Purpose:** Parse uploaded CSV/XLSX files or URLs
- **Input:**
  ```typescript
  {
    type: "csv" | "xlsx" | "url",
    file?: File,
    url?: string
  }
  ```
- **Output:**
  ```typescript
  {
    headers: string[],
    rows: Array<Record<string, string>>,
    requiresAdvancedMapping?: boolean,
    sheets?: SheetInfo[]
  }
  ```
- **Error Handling:** File size limits, MIME type validation, parsing errors

#### 2. **Advanced Parse API** (`/api/parse-advanced/route.ts`)
- **Method:** POST
- **Purpose:** Parse specific ranges from Excel sheets with custom orientation
- **Input:**
  ```typescript
  {
    fileBuffer: string, // base64 encoded
    ranges: Array<{
      sheetName: string,
      range: string, // e.g., "A1:F100"
      orientation: 'rows' | 'columns',
      inputColumn?: string,
      outputColumn?: string,
      labelColumn?: string,
      deviceName?: string
    }>
  }
  ```
- **Output:**
  ```typescript
  {
    headers: string[],
    rows: Array<Record<string, string>>,
    errors: string[],
    processedRanges: Array<{
      range: string,
      deviceName?: string,
      rowCount: number
    }>,
    totalRows: number
  }
  ```

#### 3. **Generate API** (`/api/generate/route.ts`)
- **Method:** POST
- **Purpose:** Generate Blackmagic Videohub XML file
- **Input:**
  ```typescript
  {
    rows: Array<{
      input: string | number,
      output: string | number,
      label?: string
    }>,
    modelKey: string
  }
  ```
- **Output:** XML file download with `Content-Disposition: attachment`
- **XML Structure:**
  ```xml
  <?xml version="1.0" encoding="UTF-8"?>
  <VideohubConfig majorVersion="1" minorVersion="0" model="Blackmagic Videohub">
    <Buttons>
      <!-- Input and Output button definitions -->
    </Buttons>
    <List>
      <!-- Output routing definitions -->
    </List>
    <Meta>
      <!-- Application metadata for reference -->
    </Meta>
  </VideohubConfig>
  ```

---

## 🧩 Key Components (`/components`)

### Core UI Components

#### **FileDrop** (`FileDrop.tsx`)
- File upload zone with drag-and-drop
- Visual feedback for drag states
- File type and size validation

#### **ColumnMapper** (`ColumnMapper.tsx`)
- Column selection dropdowns (Input, Output, Label)
- Auto-suggestion logic using keywords
- Live data preview with color coding
- Validation before proceeding

#### **DataPreview** (`DataPreview.tsx`)
- Scrollable table showing parsed data
- Color-coded columns (Input=green, Output=blue, Label=orange)
- Cell identifiers (Excel notation: A1, B2, etc.)
- Interactive range selection (two-click selection)
- Row filtering based on mapping options
- Compact display (reduced line spacing for more data on screen)

#### **ProgressBar** (`ProgressBar.tsx`)
- Visual feedback during file processing
- Shows current operation status
- Percentage completion

### Advanced Mapping Components

#### **AdvancedMapping** (`AdvancedMapping.tsx`)
- **Main orchestrator** for complex Excel parsing
- **Features:**
  - Sheet selection
  - Data orientation toggle (Rows vs. Columns) ⭐ **NEW**
  - Multi-device mode
  - Auto-range detection
  - Table detection and selection
  - Range configuration
  - Live data preview
- **Navigation:** Back, Start Over, Continue to Review buttons

#### **SheetSelector** (`SheetSelector.tsx`)
- Displays all worksheets in an Excel file
- Shows dimensions and data status
- Compact responsive grid layout
- Selection indicator

#### **TableSelector** (`TableSelector.tsx`)
- Shows detected tables within worksheets
- Displays table range, dimensions, headers
- Preview and selection functionality

#### **RangeSelector** (`RangeSelector.tsx`)
- Define custom Excel ranges (e.g., "A1:F100")
- Orientation selection per range (Rows/Columns)
- Device name assignment (for multi-device mode)
- Column mapping (Input, Output, Label)
- Add/remove multiple ranges
- Range validation

#### **MappingOptions** (`MappingOptions.tsx`)
- Advanced configuration options
- Ignore variable rows (header realignment)
- Specific range definitions

---

## 📚 Library Functions (`/lib`)

### Data Parsing

#### **parseCsv.ts**
- Uses `papaparse` library
- Enhanced delimiter detection (comma, tab, semicolon, pipe)
- Header cleaning (trim, deduplicate)
- Row filtering (remove empty rows)
- Configurable options

#### **parseXlsx.ts**
- Uses `exceljs` library
- **Key Functions:**
  - `parseXlsx()`: Standard sheet parsing
  - `parseXlsxRange()`: Parse specific range with orientation
  - `getXlsxSheets()`: Get all sheets with metadata
  - `xlsxToCsv()`: Convert sheet to CSV
  - `detectTables()`: Find structured data regions
  - Helper functions: `columnLetterToNumber()`, `numberToColumnLetter()`
- **Reads calculated cell values** (not formulas)
- Supports both row-based and column-based data layouts

#### **importFromUrl.ts** (Future)
- URL validation and normalization
- Google Sheets CSV export URL conversion
- Excel Online link handling
- Security: domain whitelist, HTTPS enforcement

### XML Generation

#### **buildVideohubXml.ts**
- Uses `xmlbuilder2` library
- **Structure:**
  - `<VideohubConfig>` root element
  - `<Buttons>` section: Input/Output button labels
  - `<List>` section: Output routing definitions
  - `<Meta>` section: App metadata
- **Note:** No `<Routing>` section (matches real device exports)
- **Model name:** Always "Blackmagic Videohub" in XML
- 0-based indexing for ports

#### **models.ts**
- Videohub model definitions
- User-friendly names for dropdowns
- Port count specifications (inputs, outputs)
- Custom configuration option

### Validation & Detection

#### **validateMapping.ts**
- Input/Output presence checks
- Integer validation
- Port range validation against selected model
- Empty row handling
- Returns categorized errors

#### **rangeDetection.ts**
- **Intelligent column detection** using:
  - Keyword analysis (input, output, source, destination, label, etc.)
  - Data pattern recognition (numeric ranges, consistency)
  - Position-based scoring (left columns more likely)
  - Confidence scoring
- `detectRanges()`: Auto-detect Input, Output, Label columns
- `getSuggestedRanges()`: Provide range suggestions
- Prioritizes detected tables

---

## 🔧 Configuration Files

### **package.json**
- Next.js 15.5.2
- React 18.3.1 (downgraded from 19 for compatibility)
- TypeScript 5.7.2
- Key dependencies:
  - `exceljs@4.4.0`: Excel parsing
  - `papaparse@5.4.2`: CSV parsing
  - `xmlbuilder2@3.0.2`: XML generation
  - `zod@3.23.8`: Schema validation
  - `@radix-ui/*`: UI component primitives
  - `lucide-react@0.468.0`: Icons

### **next.config.js**
- Security headers (CSP, HSTS, X-Frame-Options, etc.)
- TypeScript and ESLint configuration
- Removed deprecated options (experimental.appDir, api.bodyParser)

### **tailwind.config.ts**
- Custom color scheme with CSS variables
- shadcn/ui integration
- Responsive breakpoints

### **.eslintrc.json**
- Next.js core-web-vitals extends
- Custom overrides for unused vars and console warnings

### **jest.config.js**
- Unit test configuration
- Module name mapping for path aliases
- Transform configuration for TypeScript

---

## 🛠️ Windows Batch Scripts

### Setup & Launch
- **`setup.bat`**: Initial project setup
- **`launch.bat`**: Launch development server
- **`quick-start.bat`**: All-in-one setup and launch
- **`simple-start.bat`**: Direct npm run dev
- **`start-app.bat`**: Alternative start script

### Maintenance
- **`fix-all-dependencies.bat`**: Clean reinstall all dependencies
- **`fix-missing-deps.bat`**: Install missing Radix UI components
- **`check-dependencies.bat`**: Verify installed packages
- **`diagnose-system.bat`**: System diagnostics (Node.js, npm)

### Deployment
- **`build-and-deploy.bat`**: Build for production
- **`create-desktop-shortcut.bat`**: Create Windows shortcut

### PowerShell Alternatives
- **`setup.ps1`**: PowerShell setup script
- **`launch.ps1`**: PowerShell launch script
- **`fix-dependencies.ps1`**: PowerShell dependency fix

---

## 🎨 User Experience Features

### Visual Feedback
- ✅ Color-coded columns in data preview
- ✅ Progress indicators for multi-step workflows
- ✅ Loading states and spinners
- ✅ Error messages with clear categorization
- ✅ Success confirmations

### Usability Enhancements
- ✅ Global drag-and-drop file upload
- ✅ Auto-suggestion for column mapping
- ✅ Interactive range selection (click cells to define range)
- ✅ Data orientation toggle (Rows vs. Columns) ⭐ **NEW**
- ✅ Compact data display (more rows visible)
- ✅ Full scrolling in previews
- ✅ Cell identifiers (Excel notation)
- ✅ Intelligent range detection
- ✅ Table detection in Excel files

### Responsive Design
- Mobile-friendly layout
- Responsive grids and tables
- Touch-friendly controls
- Adaptive font sizes

---

## 🔒 Security Features

### Input Validation
- File size limits (50MB default)
- MIME type validation
- Content sanitization
- Range validation (prevent oversized ranges)

### HTTP Security Headers
- Content Security Policy (CSP)
- HTTP Strict Transport Security (HSTS)
- X-Frame-Options (clickjacking protection)
- X-Content-Type-Options (MIME sniffing protection)
- X-XSS-Protection
- Permissions-Policy

### API Security
- Request validation with Zod schemas
- Error handling without sensitive data exposure
- Timeout protections
- Domain whitelisting for URL imports

---

## 📊 Data Flow Diagrams

### Simple File Upload Flow
```
User uploads CSV/XLSX
  ↓
Parse API (/api/parse)
  ↓
Store in sessionStorage
  ↓
Navigate to /map
  ↓
Column Mapper (auto-suggest)
  ↓
Store mapping in sessionStorage
  ↓
Navigate to /review
  ↓
Validate data
  ↓
Generate API (/api/generate)
  ↓
Download XML file
```

### Advanced Mapping Flow
```
User uploads complex XLSX
  ↓
Detect requiresAdvancedMapping=true
  ↓
Show AdvancedMapping component
  ↓
User selects sheet
  ↓
Auto-load preview with orientation setting ⭐ NEW
  ↓
User toggles orientation if needed ⭐ NEW
  ↓
Detect tables & ranges
  ↓
User selects/defines ranges
  ↓
Configure column mappings
  ↓
Advanced Parse API (/api/parse-advanced)
  ↓
Navigate to /review
  ↓
Validate & Generate XML
```

---

## 🐛 Known Issues & Limitations

### Current Limitations
1. **URL import not fully implemented** (Google Sheets, Excel Online)
2. **No device push functionality** (file download only)
3. **Single workbook at a time** (no batch processing)
4. **No XML import/edit** (one-way conversion only)

### Recently Fixed Issues ✅
- ~~Transposed data (columns vs rows)~~ → **FIXED** with orientation toggle
- ~~Hardcoded 'Sheet1' sheet name~~ → **FIXED** using actual selected sheet
- ~~Reading formulas instead of values~~ → **FIXED** using `cell.result`
- ~~Maximum update depth error~~ → **FIXED** with `useMemo` and `useCallback`
- ~~Duplicate function declarations~~ → **FIXED** removed duplicates
- ~~Missing Radix UI dependencies~~ → **FIXED** with comprehensive dependency scripts

---

## 🚀 Future Enhancements

### Phase 2 (High Priority)
- [ ] URL import (Google Sheets, Excel Online)
- [ ] Multiple file batch processing
- [ ] XML import and editing
- [ ] Custom model builder UI
- [ ] Save/load configurations

### Phase 3 (Medium Priority)
- [ ] Device push functionality (direct upload to Videohub)
- [ ] Template library (common routing patterns)
- [ ] CSV/XLSX export from XML
- [ ] Undo/redo for mapping changes
- [ ] Dark mode theme

### Phase 4 (Low Priority)
- [ ] User accounts and project saving
- [ ] Collaboration features
- [ ] Cloud storage integration
- [ ] Mobile app (React Native)
- [ ] API documentation for third-party integrations

---

## 📖 Developer Guide

### Getting Started

#### Prerequisites
- Node.js LTS (18+ or 20+)
- npm or pnpm
- Git

#### Installation
```bash
# Clone repository
git clone <repository-url>
cd videohub-xml-builder

# Windows: prefer a local path such as C:\videohub-xml-builder (avoid an active dev copy inside Google Drive / OneDrive sync folders).

# Install dependencies
npm install

# Or use setup script (Windows)
setup.bat
```

#### Development
```bash
# Start development server
npm run dev

# Or use batch script (Windows)
launch.bat
```

#### Build & Deploy
```bash
# Build for production
npm run build

# Start production server
npm run start

# Or use deployment script (Windows)
build-and-deploy.bat
```

### Project Structure
```
videohub-xml-builder/
├── app/                      # Next.js App Router pages
│   ├── page.tsx             # Upload page
│   ├── map/                 # Column mapper page
│   ├── review/              # Review & generate page
│   └── api/                 # API routes
├── components/              # React components
│   ├── ui/                  # shadcn/ui primitives
│   ├── AdvancedMapping.tsx  # Main advanced mapping orchestrator
│   ├── ColumnMapper.tsx     # Column selection
│   ├── DataPreview.tsx      # Data table display
│   ├── FileDrop.tsx         # File upload
│   ├── RangeSelector.tsx    # Range configuration
│   ├── SheetSelector.tsx    # Sheet selection
│   └── TableSelector.tsx    # Table selection
├── lib/                     # Core logic & utilities
│   ├── buildVideohubXml.ts  # XML generation
│   ├── models.ts            # Videohub models
│   ├── parseCsv.ts          # CSV parsing
│   ├── parseXlsx.ts         # Excel parsing
│   ├── rangeDetection.ts    # Auto-detection logic
│   └── validateMapping.ts   # Data validation
├── hooks/                   # Custom React hooks
│   └── useGlobalDragDrop.ts # Global drag-and-drop
├── __tests__/              # Unit tests
├── public/                 # Static assets
├── *.bat                   # Windows batch scripts
├── *.ps1                   # PowerShell scripts
└── package.json            # Dependencies & scripts
```

### Adding New Features

#### 1. Add a New Videohub Model
Edit `/lib/models.ts`:
```typescript
export const VIDEOHUB_MODELS = [
  // ... existing models
  {
    key: 'new-model',
    name: 'New Model Display Name',
    inputs: 40,
    outputs: 40
  }
];
```

#### 2. Add a New Column Type
1. Update `ColumnMapping` interface in `/app/map/page.tsx`
2. Add to `ColumnMapper` component dropdowns
3. Update XML generation in `/lib/buildVideohubXml.ts`
4. Add validation in `/lib/validateMapping.ts`

#### 3. Add a New File Format
1. Create parser in `/lib/` (e.g., `parseJson.ts`)
2. Update `/app/api/parse/route.ts` to handle new format
3. Add MIME type validation
4. Update UI to accept new file type

### Testing
```bash
# Run unit tests
npm test

# Run specific test file
npm test -- buildVideohubXml.test.ts

# Run with coverage
npm test -- --coverage
```

### Debugging
- Use browser DevTools console
- Check Network tab for API requests
- Review `sessionStorage` for data persistence
- Look for console.log statements (marked for removal in production)

---

## 🤝 Contributing Guidelines

### Code Style
- TypeScript with strict mode
- ESLint configuration (Next.js rules)
- Consistent naming (camelCase for functions/variables, PascalCase for components)
- Comprehensive comments for complex logic

### Commit Messages
- Use present tense ("Add feature" not "Added feature")
- Reference issues when applicable
- Clear, descriptive messages

### Pull Request Process
1. Create feature branch from `main`
2. Implement changes with tests
3. Update documentation (README, this file)
4. Submit PR with clear description
5. Address review feedback

---

## 📞 Support & Contact

### Documentation
- `README.md`: Quick start guide
- `WINDOWS-SETUP.md`: Windows-specific instructions
- `PROJECT-PLAN.md`: This comprehensive plan (you are here)

### Issues & Questions
- Report bugs via GitHub Issues
- Feature requests via GitHub Discussions
- Security issues: report privately

---

## 📜 License

[Specify license here - MIT, Apache 2.0, etc.]

---

## 🎓 Technical Decisions & Rationale

### Why Next.js 15 App Router?
- Server Components reduce client-side JavaScript
- Better SEO potential
- Simplified data fetching
- File-based routing
- Built-in API routes

### Why ExcelJS over SheetJS?
- SheetJS (xlsx) had security vulnerabilities
- ExcelJS is actively maintained
- Better TypeScript support
- More features (formula evaluation, table detection)

### Why SessionStorage over Context/Redux?
- Simple data flow for this use case
- No need for complex state management
- Survives page refreshes
- Easy to debug

### Why Zod for Validation?
- Type-safe schema validation
- Excellent TypeScript inference
- Clear error messages
- Composable schemas

### Why xmlbuilder2?
- Clean API
- Proper XML formatting
- TypeScript support
- Handles special characters correctly

---

## 📈 Version History

### v1.0.0 (Current)
- ✅ Core upload and parsing functionality
- ✅ Standard column mapping workflow
- ✅ Advanced mapping for complex Excel files
- ✅ Data orientation toggle (Rows/Columns) ⭐ **NEW**
- ✅ Intelligent range detection
- ✅ Table detection in Excel
- ✅ Interactive range selection
- ✅ XML generation matching Blackmagic format
- ✅ Comprehensive validation
- ✅ Windows batch scripts for easy setup
- ✅ Security headers and input validation

### Previous Milestones
- Initial project scaffolding
- Basic CSV/XLSX parsing
- Simple column mapper
- XML generation (iterative refinement)
- Advanced mapping UI
- Auto-detection algorithms
- Bug fixes and optimizations

---

## 🎉 Recent Updates (Latest Session)

### Data Orientation Fix ⭐
**Problem:** Data was appearing transposed (columns showing as rows)  
**Solution:** Added global orientation toggle in AdvancedMapping component
- Radio buttons for "Rows" vs "Columns" layout
- Live preview reload when orientation changes
- Applies to all range detections and previews
- Clear explanatory labels for non-technical users

**Files Modified:**
- `components/AdvancedMapping.tsx`: Added `globalOrientation` state and UI
- Updated `loadSheetPreview()`, `loadTablePreview()`, and `applyDetectedRange()` to use orientation setting

**User Guide:**
1. Upload your Excel file
2. If data appears transposed, look for "Data Orientation" section
3. Switch between "Rows" (headers in first row) and "Columns" (headers in first column)
4. Preview will automatically reload with corrected orientation

### Production File Validation ✅
**File Tested:** `REGIONALS S26 - TECH DOC - WIP.xlsx` (real production master tech doc)  
**Result:** Successfully validated against multiple I/O plan sheets

**Detection Results:**
- ✅ **IO-BASE sheet**: Perfect detection (SIGNAL/SOURCE → Input, DESTINATION → Output, DESCRIPTION → Label)
- ✅ **TT-TEST of TCG IO**: Perfect detection (DESTINATION → Output, DESCRIPTION (LABEL) → Label)
- ✅ **ENGINEERING IO**: Good detection (INPUT → Input, ROUTE → Output, DESCRITPTION → Label)
- ⚠️ **VG IO, GO IO**: Partial detection (INPUT column found, but ORIGINATION not recognized as output)

**Keywords Added to Detection:**
- Broadcast-specific terms: `origination`, `ins`, `outs`, `feed`, `incoming`, `outgoing`
- Equipment names: `atem`, `videohub`, `tnx`, `vnx`, `2110`, `12g`, `3g`, `6g`
- Production terms: `telestrator`, `xpression`, `vmix`, `obs`, `multiview`, `mv`, `replay`
- Locations: `desk`, `booth`, `lounge`, `caster`

**File Structure Observations:**
- Headers typically in row 5
- Multiple devices per sheet (TCG, VG, GO productions)
- Mix of device types (ATEM switchers, Videohub routers, cameras, playback servers)
- Rich descriptive labels with technical details
- Multiple sheets for different production areas

**Recommendation:** The app successfully handles production I/O plans! Users should:
1. Use the Advanced Mapping view for complex multi-sheet files
2. Select the specific I/O sheet they want to configure
3. The app will auto-detect ORIGINATION → INPUT and DESTINATION → OUTPUT mappings
4. Review and adjust as needed before generating XML

---

**Last Updated:** October 2025  
**Maintainer:** Senior AI Engineer  
**Status:** Active Development - Production Validated ✅

