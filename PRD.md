# Product Requirements Document (PRD)
## Blackmagic Hardware Configuration Builder

**Version:** 1.0  
**Last Updated:** January 2025  
**Status:** Active Development - Phase 1

---

## Executive Summary

A web application that converts broadcast production routing tables (from Google Sheets, CSV, or Excel) into standardized configuration files for Blackmagic Videohub and ATEM hardware. The app eliminates manual, error-prone configuration steps by automatically parsing production documents and generating ready-to-import XML/TXT files.

**Target Users:** Live broadcast video engineers, producers, and technical teams working on live sports, live TV, and esports productions.

**Core Value Proposition:** One file upload → Instant hardware configuration (no manual connection-by-connection setup)

---

## User Personas & Use Cases

### Primary User: Live Broadcast Video Engineer

**Profile:**
- Technical professional managing video routing for live broadcasts
- Works with Google Sheets/Excel for pre-production planning
- Needs to translate planning documents into hardware configurations
- Has zero tolerance for errors (mis-routed connections = broadcast failures)

**Workflow Patterns:**
1. **NBA/MLB Crews (Weekly/Recurring)**: Same production weekly, minimal routing changes
2. **Esports Crews (Daily/Changing)**: New show daily, changing routing configurations constantly
3. **Event Production (One-off)**: Single event, complete configuration from scratch

**Pain Points:**
- Manual configuration is time-consuming (connection-by-connection)
- Human error risk during manual setup
- Pre-production docs use various formats/naming conventions
- Different crews use different shorthand/abbreviations
- Imperfect data (e.g., 20x20 router but only 6 inputs + 18 outputs used)

**Success Criteria:**
- App must produce **zero errors** in generated files
- App must handle imperfect/incomplete data gracefully
- App must accept various input formats without requiring standardized templates

---

## Product Goals

### Phase 1: Solid & Deployable MVP
**Goal:** Reliable CSV parsing → Perfect Videohub XML/TXT output

**Success Metrics:**
- ✅ 100% reliable CSV table recognition
- ✅ Zero errors in generated XML/TXT files
- ✅ Graceful error handling with user guidance
- ✅ Deployment-ready codebase

### Phase 2: Google Drive Integration & Enhanced Parsing
**Goal:** Accept Google Drive URLs, improve auto-parsing intelligence

**Success Metrics:**
- ✅ Support all Google Drive URL types (public, private, shared)
- ✅ Handle various table formats without user template requirements
- ✅ Improved parsing accuracy for imperfect data

### Phase 3: ATEM Support & Excel Upload
**Goal:** Full hardware support, Excel file parsing

**Success Metrics:**
- ✅ ATEM XML generation (all models)
- ✅ Device auto-detection (Videohub vs ATEM)
- ✅ Excel file upload and parsing
- ✅ Support for additional cloud services

---

## Technical Requirements

### Browser Support
- **Required:** Chrome, Safari, Edge (latest versions)
- **Recommended:** Chrome (primary testing target)

### Hosting & Deployment
- **Preferred Platform:** Oracle Cloud (to match other project infrastructure)
- **Alternative:** Any platform supporting Next.js 15 (Vercel, Netlify, Railway, etc.)
- **Performance Requirements:**
  - Fast response times (< 2 seconds for parsing, < 1 second for file generation)
  - Low overhead for end users
  - Reasonable bandwidth/cost efficiency

### Privacy & Security
- **Data Handling:** 
  - Files processed in memory only
  - Data cleared immediately after session closes
  - No data persistence (no database storage)
  - No data transmission to third parties
- **Privacy Page Required:** Explain data handling, no storage, no leaks
- **Security Measures:**
  - Input validation and sanitization
  - Secure headers (CSP, HSTS, etc.)
  - HTTPS enforcement

### File Size Limits
- **Initial:** No hard limits (monitor bandwidth/cost in production)
- **Consideration:** Large files (>50MB) may impact performance; handle gracefully with user feedback
- **Future:** May add limits based on production usage patterns

---

## Feature Requirements by Phase

## Phase 1: Solid MVP (Current State → Deployable)

### Current State - Preserve All Features ✅

**Core Functionality:**
1. **Three-Column Table Input**
   - Input Labels column
   - Output Labels column
   - Signal/Route column (Input → Output routing)
   - Auto-expanding rows (up to 496 rows)
   - Paste support for tab-separated data
   - Real-time parsing and validation

2. **Device Selection**
   - Support for Videohub models: 8x8, 10x10, 12x12, 20x20, 24x24, 40x40, 80x80, 120x120
   - Custom configuration option
   - Auto-detection based on data dimensions
   - Model validation against port ranges

3. **Data Modifications**
   - **Prepend Port Number to Labels**
     - Separate options for Input Labels and Output Labels
     - Defaults to both enabled when parent is checked
   - **Truncate Text Fields**
     - "Truncate to Max Length" (32 chars, default: ON)
     - "Truncate to Specific Length" (custom, max 32 chars)
     - Mutually exclusive but always clickable
   - **Shorten Labels** (parent checkbox)
     - Remove All Vowels
     - Remove Double Letters
     - Remove Spaces
     - Separate Words with Hyphens
     - Whitelist Words/Phrases (comma-separated, case-insensitive)
   - **Fill Empty Outputs**
     - Parallel Input Routes (1→1, 2→2, etc.)
     - Specific Input Route (all outputs → one input)
     - Mutually exclusive options
   - **Uppercase Standardize**
     - Converts all labels to uppercase

4. **Live Previews**
   - **Live Parsing Preview**: Shows parsed routes in real-time
   - **Prepared Output Preview**: Shows data after all modifications applied
   - Both previews are collapsible
   - Compact table styling

5. **Validation & Error Handling**
   - Real-time validation
   - Port range checking
   - Route validation
   - Clear error messages
   - Success indicators

6. **Download Options**
   - Download XML (routing configuration)
   - Download Labels TXT (label file)
   - Download Both (ZIP archive)
   - Buttons always visible, disabled when not applicable

7. **Reset Functionality**
   - Reset button in "Input & Output Data" card
   - Clears all data and resets device selection
   - Re-enables auto-detection

### Phase 1 Requirements - Solidify & Deploy

#### 1.1 Reliability & Error Handling

**REQ-1.1.1: Perfect Output Generation**
- **Priority:** CRITICAL
- **Requirement:** Generated XML and TXT files must be 100% correct
  - No missing routes
  - No incorrect port numbers
  - No malformed XML syntax
  - No truncation of required data
- **Validation:**
  - Automated tests for XML/TXT generation
  - Manual testing with real production data
  - Verify files import successfully into Videohub hardware

**REQ-1.1.2: Graceful Error Handling**
- **Priority:** CRITICAL
- **Requirement:** App must handle errors with failsafe retries
  - If parsing fails, try alternate parsing methods
  - If data is ambiguous, ask user clarifying questions
  - If parsing cannot proceed, provide sample template
- **Error Flow:**
  1. Primary parsing attempt
  2. Alternate parsing strategies (different column detection, format assumptions)
  3. User clarification prompts (e.g., "Which column contains input labels?")
  4. Template download with instructions
- **User Feedback:**
  - Clear error messages (not technical jargon)
  - Actionable guidance (what to do next)
  - No silent failures

**REQ-1.1.3: Missing Data Handling**
- **Priority:** HIGH
- **Requirement:** App must handle incomplete data gracefully
  - If inputs missing: Warn user, fill with defaults or skip
  - If outputs missing: Apply "Fill Empty Outputs" logic or skip
  - If routes missing: Use 1-to-1 mapping or warn user
  - Never silently drop data without user notification
- **Validation:**
  - Test with partial data sets
  - Test with empty columns
  - Test with missing routes

#### 1.2 Code Quality & Cleanup

**REQ-1.2.1: TypeScript Errors Resolution**
- **Priority:** MEDIUM
- **Requirement:** Resolve all TypeScript lint errors
  - Fix type mismatches (lines 1859, 1940)
  - Ensure type safety throughout codebase
  - No `any` types in production code

**REQ-1.2.2: Component Extraction**
- **Priority:** MEDIUM
- **Requirement:** Break down `app/page.tsx` (3,300+ lines) into smaller components
  - Extract modification logic into separate components
  - Extract preview components
  - Extract validation/error display components
  - Maintain current functionality (refactoring only, no feature changes)

**REQ-1.2.3: Legacy Code Documentation**
- **Priority:** LOW
- **Requirement:** Document legacy code for potential reuse
  - Mark `/map` and `/review` pages as "legacy - not used in current flow"
  - Document components that may be useful for future features
  - Do NOT delete until AI agent reviews for reuse potential

#### 1.3 Testing & Validation

**REQ-1.3.1: Automated Testing**
- **Priority:** HIGH
- **Requirement:** Add unit tests for critical functions
  - XML generation tests
  - TXT generation tests
  - Parsing logic tests
  - Validation logic tests
  - Modification logic tests

**REQ-1.3.2: Manual Testing with Real Data**
- **Priority:** CRITICAL
- **Requirement:** Test with actual production data samples
  - Various table formats
  - Imperfect data (missing values, extra columns)
  - Different naming conventions
  - Verify output files work in Videohub hardware

#### 1.4 Documentation & Deployment

**REQ-1.4.1: Privacy/Security Page**
- **Priority:** HIGH
- **Requirement:** Create privacy policy page explaining:
  - How data is handled (memory only, no storage)
  - When data is cleared (after session closes)
  - No third-party data sharing
  - Security measures in place
  - Link from main app footer/navigation

**REQ-1.4.2: Deployment Readiness**
- **Priority:** CRITICAL
- **Requirement:** App must be deployment-ready
  - All environment variables documented
  - Build process tested
  - Error logging configured
  - Performance monitoring ready
  - Oracle Cloud deployment guide (if available)

**REQ-1.4.3: User Documentation**
- **Priority:** MEDIUM
- **Requirement:** Update user-facing documentation
  - Quick start guide
  - Data format examples
  - Troubleshooting guide
  - FAQ section

---

## Phase 2: Google Drive Integration & Enhanced Parsing

### 2.1 Google Drive URL Support

**REQ-2.1.1: Google Sheets URL Parsing**
- **Priority:** HIGH
- **Requirement:** Accept Google Sheets sharing URLs
  - Public links ("Anyone with link can view")
  - Private links (requires authentication - Phase 2.1.2)
  - Shared links (with specific users)
  - Extract CSV export from Google Sheets

**REQ-2.1.2: Google Drive Authentication**
- **Priority:** MEDIUM
- **Requirement:** Handle private Google Drive links
  - OAuth 2.0 authentication flow
  - Secure token storage (session only, not persistent)
  - User permission prompts
  - Token refresh handling

**REQ-2.1.3: URL Format Detection**
- **Priority:** HIGH
- **Requirement:** Automatically detect and convert Google Drive URLs
  - Recognize various Google Drive URL formats
  - Convert to CSV export URLs
  - Handle multi-sheet workbooks (first sheet or sheet selection)
  - Error handling for invalid/inaccessible URLs

### 2.2 Enhanced Auto-Parsing Intelligence

**REQ-2.2.1: Flexible Column Detection**
- **Priority:** HIGH
- **Requirement:** Recognize various column naming conventions
  - Common abbreviations: "In", "Out", "Src", "Dst", "I/O", etc.
  - Industry-specific terms: "Origination", "Destination", "Source", "Feed"
  - Different languages (if applicable)
  - Case-insensitive matching

**REQ-2.2.2: Table Layout Detection**
- **Priority:** HIGH
- **Requirement:** Handle various table arrangements
  - Tables with headers in first row
  - Tables with headers in first column (transposed)
  - Tables with multiple header rows
  - Tables with merged cells (handle gracefully)
  - Tables with empty rows/columns (skip intelligently)

**REQ-2.2.3: Imperfect Data Handling**
- **Priority:** HIGH
- **Requirement:** Handle incomplete/imperfect data
  - Partial router usage (e.g., 20x20 router, only 6 inputs + 18 outputs used)
  - Missing labels (generate defaults or skip)
  - Duplicate routes (warn user, use first occurrence)
  - Out-of-range ports (warn user, skip invalid routes)
  - Extra columns (ignore irrelevant columns)

**REQ-2.2.4: Multiple Parsing Strategies**
- **Priority:** HIGH
- **Requirement:** Implement failsafe parsing attempts
  1. **Strategy 1:** Standard three-column detection (Input, Output, Route)
  2. **Strategy 2:** Two-column detection (Route format: "Input → Output")
  3. **Strategy 3:** Single-column detection (extract all numbers)
  4. **Strategy 4:** User-guided parsing (ask clarifying questions)
  5. **Fallback:** Template download with instructions

---

## Phase 3: ATEM Support & Advanced Features

### 3.1 ATEM Hardware Support

**REQ-3.1.1: ATEM Model Detection**
- **Priority:** HIGH
- **Requirement:** Detect ATEM hardware vs Videohub hardware
  - Analyze input data for ATEM-specific indicators
  - Support all ATEM models (universal XML format)
  - User can manually select device type if auto-detection fails

**REQ-3.1.2: ATEM XML Generation**
- **Priority:** HIGH
- **Requirement:** Generate ATEM-compatible XML files
  - XML structure matches ATEM import format
  - Includes routing connections section
  - Includes labels section (all in one XML file)
  - Validates against ATEM port ranges

**REQ-3.1.3: Dual-Device Support**
- **Priority:** MEDIUM
- **Requirement:** Support both Videohub and ATEM in same session
  - User can select device type manually
  - Auto-detection suggests device type
  - Generate appropriate files based on device type

### 3.2 Excel File Upload

**REQ-3.2.1: Excel File Parsing**
- **Priority:** MEDIUM
- **Requirement:** Accept Excel (.xlsx, .xls) file uploads
  - Parse multiple worksheets
  - Handle various Excel formats
  - Detect tables within worksheets
  - Support data orientation (rows vs columns)

**REQ-3.2.2: Excel Advanced Features**
- **Priority:** LOW
- **Requirement:** Advanced Excel parsing options
  - Sheet selection
  - Range selection (e.g., "A1:F100")
  - Orientation toggle (rows vs columns)
  - Multiple table detection

### 3.3 Additional Cloud Services

**REQ-3.3.1: Microsoft OneDrive/SharePoint**
- **Priority:** LOW
- **Requirement:** Support Microsoft cloud file URLs
  - OneDrive links
  - SharePoint links
  - Excel Online links
  - Similar authentication flow as Google Drive

**REQ-3.3.2: Other Cloud Services**
- **Priority:** LOW
- **Requirement:** Extensible architecture for additional cloud services
  - Dropbox (if requested)
  - Box (if requested)
  - Generic CSV/XLSX URLs

---

## Future Enhancements (Phase 4+)

### 4.1 Cloud Storage Export
- Allow users to export generated files directly to cloud storage
- Google Drive, OneDrive, Dropbox support
- Optional feature (users can still download locally)

### 4.2 Template Library
- Pre-built templates for common production scenarios
- NBA/MLB recurring production templates
- Esports tournament templates
- Custom template saving (localStorage)

### 4.3 Batch Processing
- Process multiple files at once
- Generate configurations for multiple devices
- Batch validation and error reporting

### 4.4 Advanced Validation
- Real-time routing conflict detection
- Port usage optimization suggestions
- Hardware compatibility warnings

---

## Non-Functional Requirements

### Performance
- **Parsing:** < 2 seconds for typical production tables (< 500 rows)
- **File Generation:** < 1 second for XML/TXT files
- **Page Load:** < 3 seconds initial load time
- **Responsiveness:** Real-time updates (< 500ms feedback)

### Reliability
- **Uptime:** 99.9% availability (for production deployments)
- **Error Rate:** < 0.1% parsing failures for valid input data
- **Data Integrity:** 100% accurate file generation (zero tolerance for errors)

### Security
- **Data Privacy:** No data persistence, cleared after session
- **Input Validation:** All inputs validated and sanitized
- **HTTPS:** Required for all deployments
- **Security Headers:** CSP, HSTS, X-Frame-Options, etc.

### Usability
- **Learning Curve:** Zero learning curve for basic use (paste → download)
- **Error Messages:** Clear, non-technical language
- **Help Documentation:** Accessible from within app
- **Mobile Friendly:** Responsive design (primary use on desktop/laptop)

---

## Success Criteria Summary

### Phase 1 Success
- ✅ 100% reliable CSV parsing
- ✅ Zero errors in generated files
- ✅ Graceful error handling with user guidance
- ✅ Deployed to live website
- ✅ Users can successfully generate Videohub XML/TXT files

### Phase 2 Success
- ✅ Google Drive URL support (public and private)
- ✅ Improved parsing accuracy for various formats
- ✅ Users don't need to conform to specific templates
- ✅ Positive user feedback on parsing intelligence

### Phase 3 Success
- ✅ ATEM support fully functional
- ✅ Excel file upload working
- ✅ Device auto-detection reliable
- ✅ Both Videohub and ATEM files generated correctly

---

## Risks & Mitigations

### Risk 1: Parsing Accuracy
- **Risk:** App fails to parse various table formats accurately
- **Mitigation:** Multiple parsing strategies, user clarification prompts, template fallback

### Risk 2: Data Privacy Concerns
- **Risk:** Users hesitant to upload sensitive production data
- **Mitigation:** Clear privacy policy, no data persistence, transparent data handling

### Risk 3: File Size & Performance
- **Risk:** Large files cause performance issues or high costs
- **Mitigation:** Monitor usage patterns, implement pagination/lazy loading if needed, set limits if necessary

### Risk 4: Google Drive Authentication Complexity
- **Risk:** OAuth flow too complex or unreliable
- **Mitigation:** Start with public links only (Phase 2.1.1), add authentication later (Phase 2.1.2)

### Risk 5: ATEM XML Format Complexity
- **Risk:** ATEM XML structure more complex than Videohub
- **Mitigation:** Thorough documentation review, testing with real ATEM hardware, iterative refinement

---

## Dependencies & Constraints

### Technical Dependencies
- Next.js 15 (App Router)
- TypeScript 5.7+
- Node.js 18+ or 20+
- Browser APIs: FileReader, URL APIs, OAuth (Phase 2)

### External Dependencies
- Google Drive API (Phase 2)
- Oracle Cloud infrastructure (hosting)
- Blackmagic hardware for testing/validation

### Constraints
- No user accounts/authentication initially (Phase 4+)
- No data persistence (privacy requirement)
- No third-party analytics (privacy requirement)
- Limited to Chrome/Safari/Edge browsers

---

## Open Questions

1. **Google Drive Authentication:** Should we support private links in Phase 2, or defer to Phase 3?
   - **Recommendation:** Start with public links (Phase 2.1.1), add authentication later (Phase 2.1.2)

2. **File Size Limits:** Should we implement hard limits, or monitor and adjust?
   - **Recommendation:** No initial limits, monitor production usage, add if needed

3. **Error Logging:** Should we log errors for debugging, or maintain zero logging for privacy?
   - **Recommendation:** Error logging for debugging (no user data), clear logs after 24 hours

4. **ATEM Testing:** Do we have access to ATEM hardware for testing?
   - **Action Required:** Verify access to ATEM hardware or documentation for XML format validation

---

**Document Status:** Draft for Review  
**Next Steps:**
1. Review PRD with stakeholders
2. Prioritize Phase 1 requirements
3. Create detailed technical specifications for Phase 1
4. Begin Phase 1 implementation
