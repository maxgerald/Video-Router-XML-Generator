# Videohub XML Builder - Application Flow Decision Tree

## Document Purpose
This document provides a comprehensive functional skeleton of how the Videohub XML Builder application works, serving as a reference for future development and maintenance.

**Last Updated:** November 16, 2025
**Version:** 1.1.0 (Post-Efficiency Improvements)

---

## High-Level Application Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION ENTRY POINT                   │
│                      (app/page.tsx - /)                      │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
        ┌───────────────────┴───────────────────┐
        │                                       │
        ▼                                       ▼
┌───────────────┐                      ┌───────────────┐
│  FILE UPLOAD  │                      │  URL IMPORT   │
│  (CSV/XLSX)   │                      │ (Google Sheets│
│               │                      │  Direct URLs) │
└───────────────┘                      └───────────────┘
        │                                       │
        └───────────────────┬───────────────────┘
                            │
                            ▼
                ┌───────────────────────┐
                │   PARSE API ROUTE     │
                │  (/api/parse)         │
                └───────────────────────┘
                            │
                            ▼
        ┌───────────────────┴───────────────────┐
        │                                       │
        ▼                                       ▼
┌──────────────────┐                  ┌──────────────────┐
│  SIMPLE FILE     │                  │  COMPLEX FILE    │
│  (Basic CSV/XLSX)│                  │  (Multi-sheet    │
│                  │                  │   Excel)         │
└──────────────────┘                  └──────────────────┘
        │                                       │
        ▼                                       ▼
┌──────────────────┐                  ┌──────────────────┐
│  COLUMN MAPPING  │                  │  ADVANCED        │
│  PAGE (/map)     │                  │  MAPPING         │
│                  │                  │  (On Upload Page)│
└──────────────────┘                  └──────────────────┘
        │                                       │
        └───────────────────┬───────────────────┘
                            │
                            ▼
                ┌───────────────────────┐
                │   REVIEW & VALIDATE   │
                │   PAGE (/review)      │
                └───────────────────────┘
                            │
                            ▼
                ┌───────────────────────┐
                │   GENERATE API        │
                │   (/api/generate)     │
                └───────────────────────┘
                            │
                            ▼
                ┌───────────────────────┐
                │   XML FILE DOWNLOAD    │
                └───────────────────────┘
```

---

## Detailed Flow Decision Tree

### 1. APPLICATION ENTRY POINT (`app/page.tsx` - Route: `/`)

#### 1.1 Initial State
- **Component:** Main upload page
- **State Variables:**
  - `fileBuffer`: ArrayBuffer of uploaded file
  - `processingStatus`: 'idle' | 'parsing' | 'validating' | 'complete' | 'error'
  - `showAdvancedMapping`: Boolean flag for complex Excel files
  - `parsedData`: Parsed CSV/XLSX data structure
  - `error`: Error message string

#### 1.2 Input Method Decision
```
User Action
    │
    ├─► Drag & Drop File
    │   └─► handleFileDrop()
    │       └─► Validate file type & size
    │           └─► Call /api/parse
    │
    ├─► Click Upload Button
    │   └─► File Picker Dialog
    │       └─► handleFileSelect()
    │           └─► Call /api/parse
    │
    └─► Enter URL
        └─► handleUrlImport()
            └─► Validate URL
                └─► Call /api/parse with URL
```

#### 1.3 File Type Detection
```
File Received
    │
    ├─► CSV File (.csv)
    │   └─► type = 'csv'
    │       └─► Simple parsing path
    │
    ├─► Excel File (.xlsx)
    │   └─► type = 'xlsx'
    │       └─► Check for multiple sheets
    │           ├─► Single sheet → Simple path
    │           └─► Multiple sheets → Advanced mapping path
    │
    └─► Invalid Type
        └─► Show error message
```

#### 1.4 Processing Path Decision
```
Parse API Response
    │
    ├─► requiresAdvancedMapping = true
    │   └─► Show AdvancedMapping component
    │       └─► User configures:
    │           - Sheet selection
    │           - Table/range selection
    │           - Data orientation
    │           - Column mapping
    │
    └─► requiresAdvancedMapping = false
        └─► Store parsedData in sessionStorage
            └─► Navigate to /map
```

---

### 2. PARSE API ROUTE (`app/api/parse/route.ts`)

#### 2.1 Request Type Detection
```
POST /api/parse
    │
    ├─► Content-Type: multipart/form-data
    │   └─► FILE UPLOAD PATH
    │       │
    │       ├─► Extract file from FormData
    │       ├─► Validate file size (max 10MB)
    │       ├─► Validate file type (CSV/XLSX)
    │       ├─► Validate MIME type
    │       ├─► Validate file extension matches type
    │       │
    │       ├─► If CSV:
    │       │   └─► parseCsv(text)
    │       │       └─► Return { headers, rows, errors }
    │       │
    │       └─► If XLSX:
    │           ├─► getXlsxSheets(buffer)
    │           ├─► parseXlsx(buffer)
    │           └─► Return { headers, rows, errors, sheets, requiresAdvancedMapping }
    │
    └─► Content-Type: application/json
        └─► URL IMPORT PATH
            │
            ├─► Extract { type: 'url', url } from body
            ├─► Validate URL format
            ├─► importFromUrl(url)
            │   ├─► Validate domain whitelist
            │   ├─► Convert Google Sheets URL if needed
            │   ├─► Fetch data with timeout
            │   └─► Return { data, contentType }
            │
            └─► Parse imported data
                ├─► If CSV → parseCsv(data)
                └─► If XLSX → parseXlsx(buffer)
```

#### 2.2 Security Validations
- **File Size:** Maximum 10MB
- **File Types:** Only CSV and XLSX allowed
- **MIME Types:** Validated against whitelist
- **Extension Match:** File extension must match declared type
- **URL Domain:** Whitelisted domains only (Google Sheets, etc.)
- **Request Timeout:** 30 seconds for URL imports

---

### 3. SIMPLE FILE PATH - Column Mapping (`app/map/page.tsx`)

#### 3.1 Page Load
```
Component Mount
    │
    ├─► Read parsedData from sessionStorage
    │   └─► If missing → Show error, redirect to /
    │
    └─► Initialize ColumnMapper component
        └─► Auto-suggest column mappings
```

#### 3.2 Column Mapping Process
```
ColumnMapper Component
    │
    ├─► Auto-Detection
    │   └─► suggestColumnMapping(headers)
    │       ├─► Search for: input, in, src, source, port_in
    │       ├─► Search for: output, out, dest, destination, port_out
    │       └─► Search for: label, name, title, description
    │
    ├─► User Selection
    │   ├─► Input Column (required)
    │   ├─► Output Column (required)
    │   └─► Label Column (optional)
    │
    ├─► Validation
    │   ├─► Both input and output must be selected
    │   ├─► Input and output must be different columns
    │   └─► Show validation errors if invalid
    │
    └─► Continue Button
        └─► Store mapping in sessionStorage
            └─► Navigate to /review
```

---

### 4. ADVANCED MAPPING PATH (`components/AdvancedMapping.tsx`)

#### 4.1 Advanced Mapping Flow
```
AdvancedMapping Component
    │
    ├─► Load Sheets
    │   └─► getXlsxSheets(fileBuffer)
    │       └─► Display sheet selector
    │
    ├─► Sheet Selection
    │   └─► Load default preview (A1:T100)
    │       └─► Auto-detect ranges
    │
    ├─► Table Detection (Optional)
    │   └─► Detect Excel tables
    │       └─► User selects table
    │           └─► Load table preview
    │
    ├─► Range Configuration
    │   ├─► Auto-detect ranges
    │   ├─► Manual range selection
    │   └─► Data orientation (rows/columns)
    │
    ├─► Column Mapping
    │   ├─► Input column selection
    │   ├─► Output column selection
    │   └─► Label column selection
    │
    └─► Process Ranges
        └─► Call /api/parse-advanced
            └─► Navigate to /review
```

#### 4.2 Range Detection Logic
```
detectRanges(headers, rows, sheetName)
    │
    ├─► Analyze column patterns
    │   ├─► Look for "Input" columns
    │   ├─► Look for "Output" columns
    │   └─► Identify data boundaries
    │
    ├─► Analyze row patterns
    │   ├─► Find header rows
    │   ├─► Find data start rows
    │   └─► Find data end rows
    │
    └─► Return DetectedRange[]
        └─► { range, orientation, confidence }
```

---

### 5. REVIEW & VALIDATION PAGE (`app/review/page.tsx`)

#### 5.1 Page Initialization
```
Component Mount
    │
    ├─► Read parsedData from sessionStorage
    ├─► Read columnMapping from sessionStorage
    │
    └─► If missing data → Show error, redirect
```

#### 5.2 Model Selection
```
User Selects Videohub Model
    │
    ├─► Predefined Model
    │   └─► getVideohubModel(modelKey)
    │       └─► Get model specs (inputs, outputs)
    │
    └─► Custom Model
        └─► User enters input/output counts
            └─► createCustomModel(inputs, outputs)
```

#### 5.3 Validation Process
```
Model Selected + Data Available
    │
    ├─► Debounce Check (v1.1.0)
    │   ├─► Dropdown change → Validate immediately
    │   └─► Custom input change → Debounce 500ms
    │
    └─► validateMapping(rows, mapping, model)
        │
        ├─► For each row:
        │   ├─► Extract input value
        │   ├─► Extract output value
        │   ├─► Extract label (optional)
        │   │
        │   ├─► Validate input port range (1 to model.inputs)
        │   ├─► Validate output port range (1 to model.outputs)
        │   ├─► Check for duplicate routes
        │   └─► Check for empty/invalid values
        │
        └─► Return ValidationResult
            ├─► isValid: boolean
            ├─► errors: string[]
            ├─► warnings: string[]
            └─► validRoutes: RouteData[]
```

**Performance Note (v1.1.0):** Validation is now debounced by 500ms for custom input fields to prevent excessive re-renders during typing. Dropdown changes trigger immediate validation.

#### 5.4 XML Generation
```
User Clicks "Generate XML"
    │
    ├─► Validation Check
    │   └─► Must have validRoutes.length > 0
    │
    ├─► Prepare Request
    │   ├─► Convert validRoutes to API format
    │   ├─► Include modelKey
    │   └─► POST to /api/generate
    │
    └─► Handle Response
        ├─► Extract filename from Content-Disposition header
        ├─► Create blob from response
        ├─► Create download link
        └─► Trigger download
```

---

### 6. GENERATE API ROUTE (`app/api/generate/route.ts`)

#### 6.1 Request Validation
```
POST /api/generate
    │
    ├─► Validate Request Body (Zod Schema)
    │   ├─► routes: Array<{ input, output, label }>
    │   ├─► modelKey: string
    │   ├─► inputLabels: string[] (optional)
    │   ├─► outputLabels: string[] (optional)
    │   └─► fileType: 'xml' | 'labels' | 'both' (optional)
    │
    └─► Get Videohub Model
        ├─► Predefined model → getVideohubModel(modelKey)
        └─► Custom model → createCustomModel(inputs, outputs)
```

#### 6.2 File Type Decision
```
fileType Parameter
    │
    ├─► 'xml' (default)
    │   └─► buildVideohubXml(routes, model)
    │       ├─► Create XML root element
    │       ├─► Add Buttons section (inputs & outputs)
    │       ├─► Add List section (output rows)
    │       ├─► Add Meta section (metadata)
    │       └─► Return XML string
    │
    ├─► 'labels'
    │   └─► buildVideohubLabels(inputLabels, outputLabels, model)
    │       └─► Return labels text file
    │
    └─► 'both'
        └─► Generate both XML and labels
            └─► Create ZIP file with both
                └─► Return ZIP download
```

#### 6.3 XML Structure Generation
```
buildVideohubXml(routes, model)
    │
    ├─► Create root: <VideohubConfig>
    │   ├─► model="Blackmagic Videohub"
    │   ├─► majorVersion="1"
    │   └─► minorVersion="0"
    │
    ├─► Add <Buttons> section
    │   ├─► Input buttons (1 to model.inputs)
    │   │   └─► type="Source", videoType="Input", videoIndex (0-based)
    │   └─► Output buttons (1 to model.outputs)
    │       └─► type="Destination", videoType="Output", videoIndex (0-based)
    │
    ├─► Add <List> section
    │   └─► Output rows (1 to model.outputs)
    │       └─► portType="Output", portIndex (0-based), filter="White"
    │
    └─► Add <Meta> section
        ├─► GeneratedBy: "Videohub XML Builder"
        ├─► GeneratedAt: ISO timestamp
        ├─► RouteCount: routes.length
        └─► ModelKey: model.key
```

---

## Data Flow Through Application

### Session Storage Keys
1. **`parsedData`**: Contains parsed CSV/XLSX data
   ```typescript
   {
     headers: string[];
     rows: Array<Record<string, string>>;
     source: 'file' | 'url';
     filename?: string;
     url?: string;
   }
   ```

2. **`columnMapping`**: Contains column mapping configuration
   ```typescript
   {
     input: string;
     output: string;
     label?: string;
   }
   ```

3. **`mappingOptions`**: Contains advanced mapping options (optional)
   ```typescript
   {
     rangeOrientation: 'rows' | 'columns';
     ignoreVariableRows: boolean;
     variableRowCount: number;
     specificRange: boolean;
     rangeStart: string;
     rangeEnd: string;
   }
   ```

### State Management Flow
```
Upload Page (/)
    │
    ├─► Parse file/URL
    │   └─► Store in sessionStorage['parsedData']
    │
    └─► Navigate to /map
        │
        └─► Column Mapping
            └─► Store in sessionStorage['columnMapping']
                │
                └─► Navigate to /review
                    │
                    ├─► Read sessionStorage['parsedData']
                    ├─► Read sessionStorage['columnMapping']
                    │
                    └─► Generate XML
                        └─► Download file
```

---

## Key Components & Their Responsibilities

### Core Components

1. **`FileDrop.tsx`**
   - Handles drag-and-drop file uploads
   - Validates file types
   - Triggers file processing

2. **`UnifiedImport.tsx`**
   - File drop / browse and URL import
   - Delegates to **`/api/parse`** (same flow as legacy `UrlImport`, removed as duplicate)

3. **`ColumnMapper.tsx`**
   - Auto-suggests column mappings
   - Allows manual column selection
   - Validates mapping configuration

4. **`AdvancedMapping.tsx`**
   - Handles complex Excel file mapping
   - Sheet selection
   - Table/range detection
   - Data orientation configuration

5. **`DataPreview.tsx`**
   - Displays parsed data preview
   - Shows column mappings
   - Highlights mapped columns

6. **`MappingOptions.tsx`**
   - Configuration options for data parsing
   - Range orientation settings
   - Variable row handling

### Utility Libraries

1. **`lib/parseCsv.ts`**
   - CSV parsing logic
   - Column name suggestion
   - Error handling

2. **`lib/parseXlsx.ts`**
   - Excel file parsing
   - Sheet enumeration
   - Range-based parsing
   - Table detection

3. **`lib/validateMapping.ts`**
   - Route validation against Videohub models
   - Port range checking
   - Duplicate detection
   - Error/warning generation

4. **`lib/buildVideohubXml.ts`**
   - XML generation
   - Label file generation
   - Filename generation

5. **`lib/models.ts`**
   - Videohub model definitions
   - Custom model creation
   - Port range validation

6. **`lib/parsing/`** (NEW - Efficiency Improvements)
   - **`broadcastIdentifiers.ts`**: Broadcast identifier filtering (SMPTE, SDI standards)
   - **`numberExtraction.ts`**: Optimized number extraction with pre-compiled regex patterns
   - **`stringSimilarity.ts`**: String similarity calculation with memoization cache
   - **`threeColumnParser.ts`**: Optimized three-column parsing with pre-computed maps

7. **`lib/utils/labelGeneration.ts`** (NEW)
   - Label generation utilities
   - Default label creation

8. **`hooks/useDebounce.ts`** (NEW)
   - Debounce hook for delaying expensive operations
   - Used for validation debouncing (500ms delay)

---

## Error Handling Flow

### Error Types & Handling

1. **File Upload Errors**
   - File too large → Show error, prevent upload
   - Invalid file type → Show error, prevent upload
   - Corrupted file → Show error, allow retry

2. **Parsing Errors**
   - Invalid CSV format → Show errors, allow correction
   - Excel parsing failure → Show error, suggest advanced mapping
   - Empty file → Show error, allow new upload

3. **Validation Errors**
   - Port out of range → Show specific error per row
   - Missing required columns → Show error, redirect to mapping
   - Duplicate routes → Show warning, allow generation

4. **Generation Errors**
   - Invalid model → Show error, allow model reselection
   - No valid routes → Show error, prevent generation
   - API failure → Show error, allow retry

---

## Navigation Flow

```
/ (Upload)
    │
    ├─► Success → /map
    │
    └─► Advanced Mapping → Stay on / (show AdvancedMapping component)
        └─► Success → /review

/map (Column Mapping)
    │
    ├─► Back → /
    │
    └─► Continue → /review

/review (Review & Generate)
    │
    ├─► Back → /map
    │
    ├─► Start Over → / (clear sessionStorage)
    │
    └─► Generate XML → Download file (stay on page)
```

---

## Advanced Features

### 1. Three-Column Parsing Mode
- **Location:** `lib/parsing/threeColumnParser.ts` (v1.1.0 - extracted from `app/page.tsx`)
- **Purpose:** Handles Excel files with Input Labels, Output Labels, and Signal/Route columns
- **Logic:**
  - Matches signal routes to input labels (optimized with pre-computed maps)
  - Extracts port numbers from labels (optimized with pre-compiled regex)
  - Creates routes from matched pairs
  - Handles unmatched routes with similarity matching (cached calculations)
- **Performance:** O(1) label lookups using pre-computed maps instead of O(n) iterations

### 2. Broadcast Identifier Filtering
- **Location:** `lib/parsing/broadcastIdentifiers.ts` (v1.1.0 - extracted)
- **Purpose:** Prevents extraction of broadcast standards (SMPTE 2110, SDI standards, etc.) as port numbers
- **Implementation:** `isBroadcastIdentifier()` function with optimized early returns
- **Filters:** SMPTE standards, SDI standards, resolutions, frame rates, model numbers

### 3. Intelligent Number Extraction
- **Location:** `lib/parsing/numberExtraction.ts` (v1.1.0 - extracted)
- **Optimization:** Pre-compiled regex patterns for better performance
- **Priority 1:** Numbers after "Input" or "Output" keywords
- **Priority 2:** Numbers after common prefixes (Camera, Port, Channel, etc.)
- **Priority 3:** All numbers (filtered by broadcast identifiers)

### 4. Multi-Device Support
- Supports multiple Videohub models (8x8 to 120x120)
- Custom model configuration
- Automatic port range validation

---

## Performance Considerations

### Current Implementation
- **Client-side parsing:** CSV parsing happens in browser
- **Server-side parsing:** Excel files parsed on server
- **Session storage:** Data persisted between pages
- **Lazy loading:** Advanced mapping components loaded on demand

### Optimization Opportunities
- See efficiency analysis document for detailed recommendations

---

## Security Features

1. **File Validation**
   - Size limits (10MB)
   - Type validation (CSV/XLSX only)
   - MIME type checking
   - Extension matching

2. **URL Import Security**
   - Domain whitelisting
   - HTTPS enforcement
   - Request timeouts
   - Content type validation

3. **Input Sanitization**
   - Zod schema validation
   - Port range checking
   - XSS prevention in labels

---

## Future Development Notes

### Known Limitations
1. URL import partially implemented (Google Sheets works, Excel Online pending)
2. No device push functionality (download only)
3. Single workbook processing (no batch)
4. No XML import/edit (one-way conversion)

### Potential Enhancements
1. Batch file processing
2. XML import and editing
3. Direct device configuration push
4. Template system for common configurations
5. History/undo functionality
6. Export to multiple formats

---

## Maintenance Notes

### Key Files to Monitor
- `app/page.tsx` - Main upload logic (3222 lines - refactoring in progress)
- `app/api/parse/route.ts` - Core parsing API
- `app/api/generate/route.ts` - XML generation API
- `lib/validateMapping.ts` - Validation logic
- `lib/buildVideohubXml.ts` - XML generation logic
- `lib/parsing/` - Parsing utilities (NEW - extracted for better organization)

### Performance Optimizations (v1.1.0)
- **Debouncing**: Validation debounced by 500ms in review page
- **Memoization**: React.memo on DataPreview, useMemo for expensive calculations
- **Caching**: Similarity calculations cached (max 1000 entries)
- **Optimized parsing**: Pre-computed maps for O(1) label lookups

### Testing Considerations
- Unit tests exist for core parsing and validation
- Integration tests needed for full flow
- E2E tests recommended for critical paths
- Performance tests recommended for large datasets

### Recent Changes (v1.1.0)
- Extracted utility functions to `lib/parsing/` for better organization
- Added debouncing hooks in `hooks/useDebounce.ts`
- Optimized string operations with pre-compiled regex
- Added memoization to prevent unnecessary re-renders
- See `CHANGELOG.md` for complete change history

---

**End of Document**

