# Phase 1 Technical Specifications
## Solid MVP - Deploy to Production

**Version:** 1.0  
**Last Updated:** January 2025  
**Status:** Ready for Implementation

---

## Overview

Phase 1 focuses on making the current single-page application deployment-ready by ensuring **100% reliability**, comprehensive error handling, code quality improvements, thorough testing, and complete documentation.

**Critical Success Factor:** Generated XML and TXT files must be **perfect** - zero errors, zero missing data, 100% hardware-compatible.

---

## Milestone 1.1: Reliability & Error Handling

### REQ-1.1.1: Perfect Output Generation

#### Objective
Ensure generated XML and TXT files are 100% correct with zero errors, missing routes, incorrect port numbers, or malformed syntax.

#### Technical Requirements

**1. XML Generation Validation**

**File:** `lib/buildVideohubXml.ts`

**Requirements:**
- All routes must be included in output
- Port numbers must be 0-based (Blackmagic standard)
- Port numbers must be within device range (1-based for validation, 0-based for XML)
- XML structure must match Blackmagic Videohub format exactly
- No malformed XML (proper escaping, proper structure)
- All required XML sections present (`<VideohubConfig>`, `<Buttons>`, `<List>`, `<Meta>`)

**Validation Checks:**
```typescript
// Example validation structure needed
interface XMLValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  routeCount: number;
  expectedRouteCount: number;
  portRangeValid: boolean;
  structureValid: boolean;
}

function validateGeneratedXML(xmlContent: string, expectedRoutes: RouteData[], model: VideohubModel): XMLValidationResult {
  // Implementation:
  // 1. Parse XML and verify structure
  // 2. Count routes in XML vs expected routes
  // 3. Verify all routes are present
  // 4. Verify port numbers are in range
  // 5. Verify XML syntax is valid
  // 6. Return detailed validation result
}
```

**2. TXT Generation Validation**

**File:** `lib/buildVideohubXml.ts`

**Requirements:**
- All input labels included (one per line, up to model.inputs)
- All output labels included (one per line, up to model.outputs)
- Labels truncated to 32 characters max
- Empty labels filled with defaults ("Input 01", "Output 01", etc.)
- File encoding: UTF-8
- Line endings: LF or CRLF (platform-agnostic)

**Validation Checks:**
```typescript
interface TXTValidationResult {
  isValid: boolean;
  errors: string[];
  inputLabelCount: number;
  outputLabelCount: number;
  expectedInputCount: number;
  expectedOutputCount: number;
  maxLengthExceeded: string[]; // Labels that exceed 32 chars
}

function validateGeneratedTXT(txtContent: string, model: VideohubModel, inputLabels: string[], outputLabels: string[]): TXTValidationResult {
  // Implementation:
  // 1. Parse TXT file (split by lines)
  // 2. Count input vs output labels
  // 3. Verify label count matches model
  // 4. Verify no label exceeds 32 characters
  // 5. Verify encoding and format
}
```

**3. Automated Testing**

**File:** `__tests__/buildVideohubXml.test.ts` (expand existing)

**Test Cases Required:**
```typescript
describe('XML Generation - Perfect Output', () => {
  it('should generate XML with all routes included', () => {
    // Test: 12x12 model, 12 routes → XML must contain all 12 routes
  });
  
  it('should use 0-based port indexing in XML', () => {
    // Test: Input 1, Output 5 → XML should use index 0 and 4
  });
  
  it('should validate port ranges against model', () => {
    // Test: 12x12 model, route with input 13 → should error
  });
  
  it('should handle maximum label length (32 chars)', () => {
    // Test: Label > 32 chars → should be truncated to 32
  });
  
  it('should escape special XML characters', () => {
    // Test: Labels with &, <, >, quotes → properly escaped
  });
  
  it('should include all required XML sections', () => {
    // Test: XML must have VideohubConfig, Buttons, List, Meta
  });
  
  it('should match Blackmagic Videohub XML format exactly', () => {
    // Test: Compare against known-good XML file from actual hardware
  });
});

describe('TXT Generation - Perfect Output', () => {
  it('should generate TXT with correct number of labels', () => {
    // Test: 12x12 model → 12 input lines + 12 output lines
  });
  
  it('should truncate labels to 32 characters', () => {
    // Test: Label > 32 chars → truncated in TXT
  });
  
  it('should fill empty labels with defaults', () => {
    // Test: Missing label → "Input 01" or "Output 01"
  });
  
  it('should handle special characters in labels', () => {
    // Test: Labels with special chars → properly encoded
  });
});
```

#### Implementation Checklist

- [ ] Review `lib/buildVideohubXml.ts` implementation
- [ ] Add XML structure validation function
- [ ] Add route completeness validation (all routes present)
- [ ] Add port range validation (0-based indexing correct)
- [ ] Add TXT format validation function
- [ ] Add label count validation (matches model)
- [ ] Add label length validation (max 32 chars)
- [ ] Create automated test suite (minimum 10 test cases)
- [ ] Test with known-good XML/TXT files from actual Videohub hardware
- [ ] Verify all edge cases (empty routes, max labels, special characters)
- [ ] Document validation functions in code comments

#### Acceptance Criteria

✅ **XML Generation:**
- All routes from input data appear in generated XML
- Port numbers are 0-based (Blackmagic standard)
- No port numbers exceed device range
- XML structure matches Blackmagic format exactly
- All test cases pass (100% pass rate)

✅ **TXT Generation:**
- All input/output labels appear in generated TXT
- Label count matches device model
- No label exceeds 32 characters
- Empty labels filled with defaults
- All test cases pass (100% pass rate)

✅ **Hardware Validation:**
- Generated XML imports successfully into Videohub hardware (tested)
- Generated TXT imports successfully into Videohub hardware (tested)

---

### REQ-1.1.2: Graceful Error Handling

#### Objective
Implement failsafe parsing retries, user clarification prompts, and template fallback to handle all parsing scenarios gracefully.

#### Technical Requirements

**1. Failsafe Parsing Strategies**

**File:** `app/page.tsx` (or extract to `lib/parsing/parseStrategies.ts`)

**Parsing Strategy Hierarchy:**
```
Strategy 1: Standard Three-Column Detection (Current Implementation)
  → Try: Detect Input, Output, Signal/Route columns
  → If fails: Try Strategy 2

Strategy 2: Two-Column Route Format Detection
  → Try: Parse "Input → Output" format from Signal/Route column
  → Extract numbers from route string
  → Match to Input/Output labels by position or similarity
  → If fails: Try Strategy 3

Strategy 3: Single-Column Number Extraction
  → Try: Extract all numbers from all columns
  → Assume sequential mapping (row N → row N)
  → If fails: Try Strategy 4

Strategy 4: User-Guided Parsing
  → Ask user: "Which column contains input labels?"
  → Ask user: "Which column contains output labels?"
  → Ask user: "Which column contains routing information?"
  → If user cannot answer: Try Strategy 5

Strategy 5: Template Download Fallback
  → Provide downloadable template file
  → Show instructions: "Please format your data like this template"
  → Offer to try again after user formats data
```

**Implementation Pattern:**
```typescript
interface ParsingStrategy {
  name: string;
  priority: number;
  attempt: (inputLabels: string[], outputLabels: string[], signalRoutes: string[]) => ParsingResult;
}

interface ParsingResult {
  success: boolean;
  routes?: RouteData[];
  errors?: string[];
  warnings?: string[];
  requiresUserInput?: UserPrompt[];
}

interface UserPrompt {
  type: 'column_selection' | 'confirmation' | 'manual_entry';
  question: string;
  options?: string[];
  callback: (answer: any) => ParsingResult;
}

const parsingStrategies: ParsingStrategy[] = [
  {
    name: 'Standard Three-Column',
    priority: 1,
    attempt: parseThreeColumnStandard,
  },
  {
    name: 'Two-Column Route Format',
    priority: 2,
    attempt: parseTwoColumnRouteFormat,
  },
  {
    name: 'Single-Column Number Extraction',
    priority: 3,
    attempt: parseSingleColumnNumbers,
  },
];

async function parseWithFailsafe(inputLabels: string[], outputLabels: string[], signalRoutes: string[]): Promise<ParsingResult> {
  // Try strategies in priority order
  for (const strategy of parsingStrategies.sort((a, b) => a.priority - b.priority)) {
    const result = strategy.attempt(inputLabels, outputLabels, signalRoutes);
    if (result.success) {
      return result;
    }
  }
  
  // If all strategies fail, prompt user
  return promptUserForClarification(inputLabels, outputLabels, signalRoutes);
}
```

**2. User Clarification Prompts**

**Component:** Create `components/ParsingPrompt.tsx`

**UI Requirements:**
- Modal or inline prompt
- Clear, non-technical language
- Visual column highlighting
- Example data shown
- Skip option (proceed to template)

**Example Prompts:**
```typescript
// Prompt Type 1: Column Selection
{
  type: 'column_selection',
  question: 'Which column contains the input labels? (e.g., "Camera 1", "Graphics")',
  options: ['Column 1 (Input Labels)', 'Column 2 (Output Labels)', 'Column 3 (Signal/Route)'],
}

// Prompt Type 2: Data Format Confirmation
{
  type: 'confirmation',
  question: 'Is your routing information in the format "Input → Output"? (e.g., "1 → 5")',
  options: ['Yes', 'No'],
}

// Prompt Type 3: Manual Entry (Last Resort)
{
  type: 'manual_entry',
  question: 'Please enter the input and output port numbers manually:',
  // Show form with input/output fields
}
```

**3. Template Download Fallback**

**File:** `public/templates/videohub-template.csv`

**Template Format:**
```csv
Input Labels,Output Labels,Signal/Route
Camera 1,PGM,1 → 1
Graphics,PVW,2 → 2
Recorder,Stream,3 → 3
```

**Component:** Create `components/TemplateDownload.tsx`

**Features:**
- Download button for CSV template
- Instructions: "Format your data like this template and try again"
- "Try Again" button to re-upload

**Implementation:**
```typescript
function handleTemplateDownload() {
  const templateContent = `Input Labels,Output Labels,Signal/Route
Camera 1,PGM,1 → 1
Graphics,PVW,2 → 2
Recorder,Stream,3 → 3`;
  
  const blob = new Blob([templateContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'videohub-template.csv';
  a.click();
  URL.revokeObjectURL(url);
}
```

**4. Error Display Component**

**Component:** Create or enhance `components/ErrorDisplay.tsx`

**Requirements:**
- Clear error messages (no technical jargon)
- Actionable guidance ("Try this next...")
- Visual indicators (icons, colors)
- Expandable error details (for debugging)
- Retry options

**Error Message Examples:**
```
❌ Could not parse your table automatically.

We tried multiple methods but couldn't identify which columns contain:
- Input labels
- Output labels  
- Routing information

What you can do:
1. Check the template format (Download Template)
2. Answer a few questions to help us parse (Ask Questions)
3. Re-format your data and try again (Try Again)
```

#### Implementation Checklist

- [ ] Create parsing strategy hierarchy (5 strategies)
- [ ] Implement Strategy 1: Standard three-column (verify current implementation)
- [ ] Implement Strategy 2: Two-column route format
- [ ] Implement Strategy 3: Single-column number extraction
- [ ] Create user prompt component (`ParsingPrompt.tsx`)
- [ ] Implement Strategy 4: User-guided parsing
- [ ] Create template file (`public/templates/videohub-template.csv`)
- [ ] Create template download component (`TemplateDownload.tsx`)
- [ ] Implement Strategy 5: Template fallback
- [ ] Enhance error display component with actionable guidance
- [ ] Test all strategies with various data formats
- [ ] Test user prompts with real scenarios
- [ ] Test template download and re-upload flow
- [ ] Document parsing strategies in code comments

#### Acceptance Criteria

✅ **Failsafe Retries:**
- App tries at least 3 parsing strategies before prompting user
- Each strategy has clear success/failure criteria
- Failed strategies log warnings (not errors) for debugging

✅ **User Prompts:**
- Clear, non-technical language in all prompts
- Visual column highlighting when helpful
- User can skip prompts and proceed to template
- Prompts lead to successful parsing when answered correctly

✅ **Template Fallback:**
- Template file is downloadable and correctly formatted
- Instructions are clear and actionable
- User can re-upload after formatting data
- Template format matches app expectations exactly

✅ **Error Messages:**
- All error messages are user-friendly (no technical jargon)
- Error messages include actionable next steps
- Error messages do not blame user or data ("Couldn't parse" not "Invalid data")

---

### REQ-1.1.3: Missing Data Handling

#### Objective
Handle incomplete/missing data gracefully with user notifications and intelligent defaults.

#### Technical Requirements

**1. Missing Input Labels**

**Scenarios:**
- Some rows have input labels, some don't
- All input labels missing
- Input labels partially empty (empty strings)

**Handling:**
```typescript
function handleMissingInputLabels(inputLabels: string[], maxInputs: number): {
  labels: string[];
  warnings: string[];
  missingCount: number;
} {
  const filledLabels = [...inputLabels];
  const warnings: string[] = [];
  let missingCount = 0;
  
  // Fill up to maxInputs
  for (let i = inputLabels.length; i < maxInputs; i++) {
    filledLabels.push(`Input ${String(i + 1).padStart(2, '0')}`);
    missingCount++;
  }
  
  // Check for empty strings in provided labels
  inputLabels.forEach((label, index) => {
    if (!label || !label.trim()) {
      filledLabels[index] = `Input ${String(index + 1).padStart(2, '0')}`;
      missingCount++;
    }
  });
  
  if (missingCount > 0) {
    warnings.push(`${missingCount} input label(s) were missing and filled with defaults.`);
  }
  
  return { labels: filledLabels, warnings, missingCount };
}
```

**User Notification:**
```
⚠️ Notice: 5 input labels were missing and filled with defaults:
- Row 8: "Input 08"
- Row 9: "Input 09"
...
```

**2. Missing Output Labels**

**Similar to input labels, but use "Output" prefix:**
```typescript
function handleMissingOutputLabels(outputLabels: string[], maxOutputs: number): {
  labels: string[];
  warnings: string[];
  missingCount: number;
} {
  // Same logic as input labels, but use "Output" prefix
}
```

**3. Missing Routes**

**Scenarios:**
- Signal/Route column completely empty
- Some rows have routes, some don't
- Route format unrecognized

**Handling:**
```typescript
function handleMissingRoutes(
  signalRoutes: string[],
  inputLabels: string[],
  outputLabels: string[],
  fillStrategy: 'parallel' | 'specific' | 'skip'
): {
  routes: RouteData[];
  warnings: string[];
  missingCount: number;
} {
  const routes: RouteData[] = [];
  const warnings: string[] = [];
  let missingCount = 0;
  
  // If Signal/Route column is completely empty
  const hasAnyRoutes = signalRoutes.some(route => route && route.trim());
  
  if (!hasAnyRoutes) {
    // Apply fill strategy
    if (fillStrategy === 'parallel') {
      // 1-to-1 mapping: Input N → Output N
      const maxRows = Math.max(inputLabels.length, outputLabels.length);
      for (let i = 0; i < maxRows; i++) {
        routes.push({
          input: i + 1,
          output: i + 1,
          label: `${inputLabels[i] || `Input ${i + 1}`} → ${outputLabels[i] || `Output ${i + 1}`}`,
        });
      }
      warnings.push('No routing data found. Using parallel mapping (Input N → Output N).');
    } else if (fillStrategy === 'specific') {
      // All outputs → specific input (from user setting)
      // Implementation depends on user preference
    } else {
      // Skip routes, only generate labels
      warnings.push('No routing data found. Only labels will be generated (no routes).');
    }
  } else {
    // Some routes missing - fill with defaults
    signalRoutes.forEach((route, index) => {
      if (!route || !route.trim()) {
        missingCount++;
        // Apply fill strategy for this specific missing route
        if (fillStrategy === 'parallel' && index < inputLabels.length && index < outputLabels.length) {
          routes.push({
            input: index + 1,
            output: index + 1,
            label: `${inputLabels[index]} → ${outputLabels[index]}`,
          });
        }
      } else {
        // Parse existing route
        const parsed = parseRoute(route);
        if (parsed) {
          routes.push(parsed);
        }
      }
    });
    
    if (missingCount > 0) {
      warnings.push(`${missingCount} route(s) were missing and filled using your selected strategy.`);
    }
  }
  
  return { routes, warnings, missingCount };
}
```

**4. User Notification System**

**Component:** Enhance existing validation display or create `components/DataWarnings.tsx`

**Requirements:**
- Show warnings in non-intrusive way (not errors)
- Group related warnings
- Allow user to acknowledge warnings
- Show summary: "X warnings, continue anyway?"

**UI Example:**
```
⚠️ Data Warnings (3)

1. 5 input labels were missing and filled with defaults
2. 2 routes were missing and filled with parallel mapping
3. Label "This is a very long label that exceeds the maximum character count" was truncated to 32 characters

[Continue Anyway] [Fix Data]
```

#### Implementation Checklist

- [ ] Implement `handleMissingInputLabels` function
- [ ] Implement `handleMissingOutputLabels` function
- [ ] Implement `handleMissingRoutes` function
- [ ] Integrate missing data handlers into parsing flow
- [ ] Create warning notification component (`DataWarnings.tsx`)
- [ ] Add warning display to main page
- [ ] Test with completely missing input labels
- [ ] Test with completely missing output labels
- [ ] Test with completely missing routes
- [ ] Test with partially missing data
- [ ] Test with empty strings in data
- [ ] Verify warnings are clear and actionable
- [ ] Verify defaults are appropriate (sequential, labeled correctly)

#### Acceptance Criteria

✅ **Missing Input Labels:**
- App generates default labels ("Input 01", "Input 02", etc.)
- User is notified of missing labels
- Generated TXT file contains all labels (up to model max)

✅ **Missing Output Labels:**
- App generates default labels ("Output 01", "Output 02", etc.)
- User is notified of missing labels
- Generated TXT file contains all labels (up to model max)

✅ **Missing Routes:**
- App applies user-selected fill strategy (parallel, specific, skip)
- User is notified of missing routes
- Generated XML contains appropriate routes or no routes (based on strategy)

✅ **User Notifications:**
- All missing data scenarios generate warnings (not errors)
- Warnings are clear and non-technical
- User can proceed despite warnings (with acknowledgment)

---

## Milestone 1.2: Code Quality & Cleanup

### REQ-1.2.1: TypeScript Errors Resolution

#### Objective
Resolve all TypeScript lint errors and ensure type safety throughout the codebase.

#### Technical Requirements

**1. Fix Type Errors**

**File:** `app/page.tsx` (and related files)

**Known Errors:**
- Line 1859: Type comparison issue with "labels" and "both"
- Line 1940: Type mismatch for "both" parameter

**Fix Pattern:**
```typescript
// Current (problematic):
if (fileType === 'labels' || fileType === 'both') {
  // ...
}

// Fixed:
type FileType = 'xml' | 'labels' | 'both';

function handleDownloadFile(fileType: FileType) {
  if (fileType === 'xml') {
    // Handle XML only
  } else if (fileType === 'labels') {
    // Handle labels only
  } else if (fileType === 'both') {
    // Handle both
  }
}
```

**2. Eliminate `any` Types**

**Find all `any` types:**
```bash
# Search for 'any' types in TypeScript files
grep -r ": any" app/ lib/ components/
```

**Replace with proper types:**
```typescript
// Before:
function processData(data: any): any {
  // ...
}

// After:
interface ProcessedData {
  routes: RouteData[];
  warnings: string[];
}

function processData(data: RawData): ProcessedData {
  // ...
}
```

**3. Type Safety Checklist**

- [ ] Run TypeScript compiler: `npx tsc --noEmit`
- [ ] Fix all compilation errors
- [ ] Run ESLint: `npm run lint`
- [ ] Fix all lint errors
- [ ] Search for `any` types: `grep -r ": any"`
- [ ] Replace all `any` with proper types
- [ ] Verify no implicit `any` (check tsconfig.json strict mode)
- [ ] Add type definitions for all function parameters
- [ ] Add return types to all functions
- [ ] Document complex types in JSDoc comments

#### Implementation Checklist

- [ ] Run full TypeScript check (`npx tsc --noEmit`)
- [ ] List all TypeScript errors
- [ ] Fix line 1859 type comparison issue
- [ ] Fix line 1940 type mismatch issue
- [ ] Search for all `any` types in codebase
- [ ] Replace `any` types with proper types
- [ ] Add missing type definitions
- [ ] Verify strict mode is enabled in `tsconfig.json`
- [ ] Run ESLint and fix all errors
- [ ] Verify no new errors introduced
- [ ] Test that fixes don't break functionality

#### Acceptance Criteria

✅ **TypeScript Compilation:**
- `npx tsc --noEmit` runs with zero errors
- All type errors resolved
- No implicit `any` types

✅ **Type Safety:**
- Zero `any` types in production code (may have some in tests)
- All function parameters have types
- All function return types are defined
- Complex types are documented

✅ **Linting:**
- `npm run lint` runs with zero errors
- All ESLint rules pass
- Code follows TypeScript best practices

---

### REQ-1.2.2: Component Extraction

#### Objective
Break down `app/page.tsx` (3,300+ lines) into smaller, maintainable components without changing functionality.

#### Technical Requirements

**1. Component Extraction Strategy**

**Current Structure:** `app/page.tsx` contains everything:
- State management (50+ useState hooks)
- Parsing logic
- Modification logic
- Preview components
- Validation display
- Download handlers

**Target Structure:**
```
app/
  page.tsx (main orchestrator, ~500-800 lines)
  
components/
  ModificationPanel.tsx (all modification checkboxes/inputs)
  LivePreview.tsx (live parsing preview table)
  PreparedOutputPreview.tsx (prepared output preview table)
  ValidationDisplay.tsx (validation errors/warnings display)
  DeviceSelector.tsx (device selection dropdown)
  DataInputTable.tsx (three-column input table)
  DownloadButtons.tsx (download button group)
  
lib/
  hooks/
    useModifications.ts (modification state and logic)
    useParsing.ts (parsing state and logic)
    useValidation.ts (validation state and logic)
  utils/
    modifications.ts (modification transformation functions)
    parsing.ts (parsing helper functions)
```

**2. Extraction Pattern**

**Example: Modification Panel**
```typescript
// Before: All in app/page.tsx
const [truncateToMaxLength, setTruncateToMaxLength] = useState(true);
const [truncateToSpecificLength, setTruncateToSpecificLength] = useState(false);
// ... 20+ more modification states
// ... 200+ lines of modification UI

// After: components/ModificationPanel.tsx
interface ModificationPanelProps {
  modifications: ModificationState;
  onChange: (modifications: ModificationState) => void;
}

export function ModificationPanel({ modifications, onChange }: ModificationPanelProps) {
  // All modification UI and logic here
  // ~200-300 lines, focused and testable
}

// app/page.tsx
const [modifications, setModifications] = useState<ModificationState>(defaultModifications);
// ...
<ModificationPanel modifications={modifications} onChange={setModifications} />
```

**3. Custom Hooks Pattern**

**Example: useModifications Hook**
```typescript
// lib/hooks/useModifications.ts
interface ModificationState {
  truncateToMaxLength: boolean;
  truncateToSpecificLength: boolean;
  specificTruncateLength: string;
  shortenLabels: boolean;
  removeVowels: boolean;
  // ... all modification state
}

export function useModifications(initialState?: Partial<ModificationState>) {
  const [modifications, setModifications] = useState<ModificationState>({
    truncateToMaxLength: true,
    truncateToSpecificLength: false,
    // ... defaults
    ...initialState,
  });
  
  const applyModifications = useCallback((text: string): string => {
    // All modification logic here
    return applyTextTransformations(text, modifications);
  }, [modifications]);
  
  return {
    modifications,
    setModifications,
    applyModifications,
  };
}

// app/page.tsx
const { modifications, setModifications, applyModifications } = useModifications();
```

**4. Extraction Checklist**

**Step 1: Extract Modification Logic**
- [ ] Create `components/ModificationPanel.tsx`
- [ ] Move all modification state to `useModifications` hook
- [ ] Move modification UI to `ModificationPanel`
- [ ] Move `applyTextTransformations` to `lib/utils/modifications.ts`
- [ ] Test modification functionality works identically

**Step 2: Extract Preview Components**
- [ ] Create `components/LivePreview.tsx`
- [ ] Create `components/PreparedOutputPreview.tsx`
- [ ] Move preview state and UI to respective components
- [ ] Test previews update correctly

**Step 3: Extract Validation Display**
- [ ] Create `components/ValidationDisplay.tsx`
- [ ] Create `components/DataWarnings.tsx`
- [ ] Move validation display logic to components
- [ ] Test validation display shows correctly

**Step 4: Extract Data Input**
- [ ] Create `components/DataInputTable.tsx`
- [ ] Move table input state and UI to component
- [ ] Test data input works identically

**Step 5: Extract Download Logic**
- [ ] Create `components/DownloadButtons.tsx`
- [ ] Move download handlers to component or hook
- [ ] Test download functionality works

**Step 6: Clean Up Main Page**
- [ ] Remove extracted code from `app/page.tsx`
- [ ] Ensure `app/page.tsx` is < 1000 lines
- [ ] Verify all functionality still works
- [ ] Test end-to-end workflow

#### Implementation Checklist

- [ ] Analyze `app/page.tsx` structure (identify logical sections)
- [ ] Create component extraction plan (list components to extract)
- [ ] Extract Modification Panel component
- [ ] Extract Preview components (Live + Prepared Output)
- [ ] Extract Validation Display component
- [ ] Extract Data Input Table component
- [ ] Extract Download Buttons component
- [ ] Create custom hooks (useModifications, useParsing, useValidation)
- [ ] Move utility functions to lib/utils/
- [ ] Update imports in `app/page.tsx`
- [ ] Test all functionality works identically
- [ ] Verify no functionality regression
- [ ] Measure component size reduction (target: < 1000 lines in page.tsx)

#### Acceptance Criteria

✅ **Component Extraction:**
- `app/page.tsx` reduced to < 1000 lines (ideally < 800)
- All extracted components are < 500 lines each
- Components are focused and single-purpose
- Components are properly typed with TypeScript

✅ **Functionality Preservation:**
- All features work identically to before extraction
- No regression in functionality
- All user interactions work as expected
- Performance is maintained or improved

✅ **Code Quality:**
- Components are reusable and testable
- Custom hooks encapsulate logic properly
- Utility functions are pure (no side effects where possible)
- Code is more maintainable and easier to understand

---

### REQ-1.2.3: Legacy Code Documentation

#### Objective
Document legacy code (`/map`, `/review` pages) for potential reuse without deleting it.

#### Technical Requirements

**1. Legacy Code Marking**

**Files to Document:**
- `app/map/page.tsx`
- `app/review/page.tsx`
- `components/AdvancedMapping.tsx` (if exists)
- `components/ColumnMapper.tsx` (if exists)
- `components/DataPreview.tsx` (if exists)
- `app/api/parse/route.ts` (may be used, verify)
- `app/api/parse-advanced/route.ts` (likely legacy)

**2. Documentation Format**

**Create:** `docs/LEGACY-CODE.md`

**Structure:**
```markdown
# Legacy Code Documentation

## Overview
This document describes legacy code that is not currently used in the application flow but may be useful for future development.

**Status:** ⚠️ Legacy - Not actively used in current single-page application flow

## Legacy Files

### app/map/page.tsx
**Purpose:** Column mapping page from previous multi-page workflow
**Status:** Not used in current flow
**Potential Reuse:** May be useful for Phase 2 advanced parsing features
**Notes:** Contains column detection logic that might be reusable

### app/review/page.tsx
**Purpose:** Review and generate page from previous multi-page workflow
**Status:** Not used in current flow
**Potential Reuse:** May be useful for review/validation UI patterns
**Notes:** Contains validation display logic

## Decision Log
- [Date]: Marked as legacy - app converted to single-page architecture
- [Date]: Kept for potential reuse in Phase 2/3
```

**3. Code Comments**

**Add to each legacy file:**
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

// ... existing code ...
```

#### Implementation Checklist

- [ ] Create `docs/LEGACY-CODE.md` file
- [ ] List all legacy files with descriptions
- [ ] Add status markers to legacy files (code comments)
- [ ] Document potential reuse scenarios for each file
- [ ] Update main README to reference legacy code doc
- [ ] Verify legacy code doesn't interfere with current flow
- [ ] Consider moving legacy code to `legacy/` directory (optional, if needed)

#### Acceptance Criteria

✅ **Documentation:**
- All legacy files are documented in `docs/LEGACY-CODE.md`
- Each legacy file has a code comment explaining its status
- Documentation includes potential reuse scenarios

✅ **Code Organization:**
- Legacy code is clearly marked (won't confuse developers)
- Legacy code doesn't interfere with current application flow
- Future developers can easily identify what's legacy vs current

---

## Milestone 1.3: Testing & Validation

### REQ-1.3.1: Automated Testing

#### Objective
Add comprehensive unit tests for critical functions to ensure reliability.

#### Technical Requirements

**1. Test File Structure**

```
__tests__/
  buildVideohubXml.test.ts (expand existing)
  parseThreeColumns.test.ts (new)
  modifications.test.ts (new)
  validation.test.ts (new)
  integration.test.ts (new)
```

**2. Test Coverage Requirements**

**Target Coverage:**
- XML generation: 100%
- TXT generation: 100%
- Parsing logic: > 90%
- Modification logic: > 90%
- Validation logic: > 90%

**3. Test Cases by Function**

**XML Generation Tests** (`buildVideohubXml.test.ts`):
- [ ] Generate XML with all routes
- [ ] 0-based port indexing
- [ ] Port range validation
- [ ] Label truncation (32 chars)
- [ ] XML escaping (special characters)
- [ ] Required XML sections present
- [ ] Empty routes handling
- [ ] Maximum routes (120x120 model)
- [ ] Custom model handling

**TXT Generation Tests** (`buildVideohubXml.test.ts`):
- [ ] Correct label count (matches model)
- [ ] Label truncation (32 chars)
- [ ] Empty label defaults
- [ ] Special character encoding
- [ ] Input/output separation
- [ ] Maximum labels (120x120 model)

**Parsing Tests** (`parseThreeColumns.test.ts`):
- [ ] Standard three-column parsing
- [ ] Header row detection
- [ ] Empty row handling
- [ ] Route format parsing ("1 → 5")
- [ ] Missing data handling
- [ ] Similarity matching for unmatched routes
- [ ] Maximum rows (496)

**Modification Tests** (`modifications.test.ts`):
- [ ] Truncate to max length (32 chars)
- [ ] Truncate to specific length
- [ ] Remove vowels
- [ ] Remove double letters
- [ ] Remove spaces
- [ ] Separate words with hyphens
- [ ] Whitelist protection
- [ ] Port prefix prepending
- [ ] Uppercase standardization
- [ ] Modification order (whitelist → shorten → uppercase → truncate)

**Validation Tests** (`validation.test.ts`):
- [ ] Port range validation
- [ ] Route completeness
- [ ] Missing data detection
- [ ] Error categorization
- [ ] Warning generation

**Integration Tests** (`integration.test.ts`):
- [ ] End-to-end: Paste data → Parse → Modify → Generate XML/TXT
- [ ] End-to-end: Real production data sample
- [ ] End-to-end: Error handling flow
- [ ] End-to-end: Missing data flow

#### Implementation Checklist

- [ ] Set up test configuration (Jest, if not already done)
- [ ] Review existing tests (`buildVideohubXml.test.ts`)
- [ ] Expand XML generation tests (10+ test cases)
- [ ] Expand TXT generation tests (5+ test cases)
- [ ] Create parsing tests (`parseThreeColumns.test.ts`)
- [ ] Create modification tests (`modifications.test.ts`)
- [ ] Create validation tests (`validation.test.ts`)
- [ ] Create integration tests (`integration.test.ts`)
- [ ] Run test coverage: `npm test -- --coverage`
- [ ] Verify coverage meets targets (> 90% for critical functions)
- [ ] Document test execution in README

#### Acceptance Criteria

✅ **Test Coverage:**
- XML generation: 100% coverage
- TXT generation: 100% coverage
- Parsing logic: > 90% coverage
- Modification logic: > 90% coverage
- All tests pass (100% pass rate)

✅ **Test Quality:**
- Tests cover edge cases (empty data, max data, special characters)
- Tests cover error scenarios (invalid data, missing data)
- Tests are maintainable and well-documented
- Tests run quickly (< 30 seconds for full suite)

---

### REQ-1.3.2: Manual Testing with Real Data

#### Objective
Test app with actual production data to ensure real-world reliability.

#### Technical Requirements

**1. Test Data Collection**

**Obtain 10+ Real Production Data Samples:**
- Various table formats
- Different naming conventions
- Imperfect data (missing values, extra columns)
- Different router sizes (8x8, 12x12, 20x20, 40x40, 120x120)
- Various label styles (short, long, abbreviations)

**2. Test Scenarios**

**Scenario 1: Perfect Data**
- Complete three-column table
- All labels present
- All routes present
- Standard naming conventions
- **Expected:** Perfect XML/TXT generation, no warnings

**Scenario 2: Missing Labels**
- Some input labels missing
- Some output labels missing
- **Expected:** Defaults filled, warnings shown, valid output

**Scenario 3: Missing Routes**
- No Signal/Route column data
- **Expected:** Parallel mapping applied, warnings shown, valid output

**Scenario 4: Imperfect Formatting**
- Extra columns
- Empty rows
- Non-standard headers
- **Expected:** Parsing succeeds, warnings for ignored data, valid output

**Scenario 5: Large Dataset**
- 120x120 router data
- Maximum labels
- **Expected:** All data processed, valid output, reasonable performance

**3. Hardware Validation**

**Test Generated Files in Actual Videohub Hardware:**
- Import XML file into Videohub software
- Import TXT file into Videohub software
- Verify all routes are correct
- Verify all labels are correct
- Verify no import errors

#### Implementation Checklist

- [ ] Collect 10+ real production data samples
- [ ] Create test data repository (private, secure)
- [ ] Test Scenario 1: Perfect data (3+ samples)
- [ ] Test Scenario 2: Missing labels (2+ samples)
- [ ] Test Scenario 3: Missing routes (2+ samples)
- [ ] Test Scenario 4: Imperfect formatting (2+ samples)
- [ ] Test Scenario 5: Large dataset (1+ sample)
- [ ] Import generated XML into Videohub hardware (test with real hardware)
- [ ] Import generated TXT into Videohub hardware (test with real hardware)
- [ ] Document test results (pass/fail, issues found)
- [ ] Fix any issues found during testing
- [ ] Re-test fixed issues
- [ ] Create test report document

#### Acceptance Criteria

✅ **Real Data Testing:**
- All 10+ production data samples parse successfully
- Generated files are valid (no import errors in Videohub)
- All routes are correct (verified in hardware)
- All labels are correct (verified in hardware)

✅ **Hardware Validation:**
- Generated XML imports successfully into Videohub hardware
- Generated TXT imports successfully into Videohub hardware
- No data loss or corruption
- Hardware displays correct routes and labels

✅ **Issue Resolution:**
- All issues found during testing are fixed
- Fixed issues are re-tested and verified
- Test report documents all findings and resolutions

---

## Milestone 1.4: Documentation & Deployment

### REQ-1.4.1: Privacy/Security Page

#### Objective
Create a privacy policy page explaining data handling and security measures.

#### Technical Requirements

**1. Privacy Page Content**

**Create:** `app/privacy/page.tsx` or `app/about/privacy/page.tsx`

**Required Sections:**
1. **Data Collection**
   - What data is collected (uploaded files)
   - How data is used (parsing, file generation)
   - What data is NOT collected (no analytics, no storage)

2. **Data Processing**
   - Where data is processed (browser/client-side, server for API calls)
   - How long data is kept (in memory only, cleared after session)
   - Data transmission (only for file processing, no third parties)

3. **Data Storage**
   - No persistent storage (no database)
   - No file storage (files processed in memory only)
   - Session data cleared on browser close

4. **Security Measures**
   - HTTPS enforcement
   - Secure headers (CSP, HSTS, etc.)
   - Input validation and sanitization
   - No third-party data sharing

5. **User Rights**
   - Data deletion (automatic, no action needed)
   - Data access (all processing happens in browser)
   - Data portability (download your generated files)

**2. Privacy Page Design**

**Requirements:**
- Clear, readable layout
- Plain language (no legal jargon)
- Organized sections with headers
- Link from main app footer/navigation

**Example Structure:**
```typescript
export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1>Privacy & Data Security</h1>
      
      <section>
        <h2>How We Handle Your Data</h2>
        <p>...</p>
      </section>
      
      <section>
        <h2>What Data We Collect</h2>
        <p>...</p>
      </section>
      
      {/* More sections */}
    </div>
  );
}
```

**3. Link from Main App**

**Add to:** `app/page.tsx` or `app/layout.tsx` (footer)

```typescript
<footer>
  <Link href="/privacy">Privacy & Data Security</Link>
</footer>
```

#### Implementation Checklist

- [ ] Create privacy page component (`app/privacy/page.tsx`)
- [ ] Write privacy policy content (5 sections minimum)
- [ ] Style privacy page (clear, readable)
- [ ] Add link from main app (footer or navigation)
- [ ] Review privacy content for accuracy
- [ ] Test privacy page accessibility (screen readers, etc.)
- [ ] Verify privacy page is accessible from main app

#### Acceptance Criteria

✅ **Privacy Page:**
- Privacy page exists and is accessible
- Content covers all required sections
- Content is clear and non-technical
- Privacy page is linked from main app

✅ **Content Accuracy:**
- All statements about data handling are accurate
- No false claims about security or privacy
- Content matches actual app behavior

---

### REQ-1.4.2: Deployment Readiness

#### Objective
Prepare app for production deployment with all necessary configuration and documentation.

#### Technical Requirements

**1. Build Process**

**Verify:**
- [ ] `npm run build` completes successfully
- [ ] Build output is correct (`.next` directory)
- [ ] No build warnings or errors
- [ ] Build size is reasonable (< 5MB for production bundle)

**2. Environment Variables**

**Document Required Variables:**
```bash
# .env.example
# No environment variables required for Phase 1
# Future phases may require:
# GOOGLE_DRIVE_CLIENT_ID= (Phase 2)
# GOOGLE_DRIVE_CLIENT_SECRET= (Phase 2)
```

**3. Error Logging**

**Configure Error Logging:**
- [ ] Set up error logging service (optional for Phase 1, recommended)
- [ ] Configure error boundaries in React
- [ ] Log errors without user data (privacy requirement)
- [ ] Clear logs after 24 hours (if logging implemented)

**4. Performance Monitoring**

**Optional but Recommended:**
- [ ] Set up performance monitoring (e.g., Vercel Analytics, if using Vercel)
- [ ] Monitor page load times
- [ ] Monitor API response times
- [ ] Set up alerts for errors or performance degradation

**5. Oracle Cloud Deployment Guide**

**Create:** `docs/DEPLOYMENT-ORACLE-CLOUD.md`

**Include:**
- Oracle Cloud setup steps
- Node.js runtime configuration
- Build command configuration
- Environment variable setup
- Domain/SSL configuration
- Monitoring and logging setup

**Alternative Deployment Options:**
- Vercel (easiest for Next.js)
- Netlify
- Railway
- Docker deployment (if containerization needed)

#### Implementation Checklist

- [ ] Test build process: `npm run build`
- [ ] Verify build output is correct
- [ ] Document environment variables (create `.env.example`)
- [ ] Configure error logging (if implementing)
- [ ] Set up performance monitoring (if implementing)
- [ ] Create Oracle Cloud deployment guide
- [ ] Test deployment on staging environment (if available)
- [ ] Verify HTTPS is enabled
- [ ] Verify security headers are set
- [ ] Test app functionality in production environment

#### Acceptance Criteria

✅ **Build Process:**
- `npm run build` completes without errors
- Build output is production-ready
- No build warnings

✅ **Deployment:**
- App is deployed to production environment
- App is accessible via HTTPS
- Security headers are configured correctly
- Error logging is configured (if implemented)

✅ **Documentation:**
- Deployment guide is complete and accurate
- Environment variables are documented
- Deployment process is repeatable

---

### REQ-1.4.3: User Documentation

#### Objective
Update user-facing documentation for Phase 1 deployment.

#### Technical Requirements

**1. Update README.md**

**Sections to Update:**
- Quick start guide (reflects current single-page app)
- Usage guide (three-column input, not file upload)
- Features list (current features only)
- Troubleshooting (common issues)

**2. Create Quick Start Guide**

**Create:** `docs/QUICK-START.md`

**Include:**
- Step-by-step instructions
- Screenshots (optional but helpful)
- Example data format
- Common troubleshooting

**3. Create FAQ**

**Create:** `docs/FAQ.md`

**Common Questions:**
- "What format should my data be in?"
- "What if my table has extra columns?"
- "What if some labels are missing?"
- "How do I use the modifications?"
- "Can I use this with private data?"

**4. Create Troubleshooting Guide**

**Update:** `docs/TROUBLESHOOTING.md` (or add to README)

**Common Issues:**
- "App can't parse my table" → Try template, check format
- "Generated file has errors" → Check validation warnings
- "Some routes are missing" → Check Signal/Route column
- "Labels are truncated" → Check modification settings

#### Implementation Checklist

- [ ] Update README.md (reflects current app state)
- [ ] Create Quick Start guide (`docs/QUICK-START.md`)
- [ ] Create FAQ (`docs/FAQ.md`)
- [ ] Create/Update Troubleshooting guide
- [ ] Add example data formats
- [ ] Add screenshots (if possible)
- [ ] Test documentation accuracy (follow instructions yourself)
- [ ] Link documentation from main app (help menu or footer)

#### Acceptance Criteria

✅ **Documentation Quality:**
- All documentation is accurate and up-to-date
- Documentation is clear and non-technical
- Documentation covers common use cases
- Documentation includes examples

✅ **Documentation Accessibility:**
- Documentation is easy to find (linked from app)
- Documentation is well-organized
- Documentation answers common questions

---

## Phase 1 Completion Checklist

### Milestone 1.1: Reliability & Error Handling
- [ ] REQ-1.1.1: Perfect output generation (XML + TXT)
- [ ] REQ-1.1.1: Automated tests (100% pass rate)
- [ ] REQ-1.1.1: Hardware validation (files import correctly)
- [ ] REQ-1.1.2: Failsafe parsing retries (5 strategies)
- [ ] REQ-1.1.2: User clarification prompts
- [ ] REQ-1.1.2: Template download fallback
- [ ] REQ-1.1.3: Missing data handling (inputs, outputs, routes)
- [ ] REQ-1.1.3: User notifications for missing data

### Milestone 1.2: Code Quality & Cleanup
- [ ] REQ-1.2.1: TypeScript errors resolved (zero errors)
- [ ] REQ-1.2.1: All `any` types eliminated
- [ ] REQ-1.2.2: Component extraction completed
- [ ] REQ-1.2.2: `app/page.tsx` reduced to < 1000 lines
- [ ] REQ-1.2.3: Legacy code documented

### Milestone 1.3: Testing & Validation
- [ ] REQ-1.3.1: Automated tests added (> 90% coverage)
- [ ] REQ-1.3.1: All tests pass (100% pass rate)
- [ ] REQ-1.3.2: Manual testing with 10+ real data samples
- [ ] REQ-1.3.2: Hardware validation (files work in Videohub)

### Milestone 1.4: Documentation & Deployment
- [ ] REQ-1.4.1: Privacy/Security page created
- [ ] REQ-1.4.1: Privacy page linked from main app
- [ ] REQ-1.4.2: Build process verified
- [ ] REQ-1.4.2: Deployment guide created
- [ ] REQ-1.4.2: App deployed to production
- [ ] REQ-1.4.3: User documentation updated

### Final Validation
- [ ] All Phase 1 requirements met
- [ ] All tests pass
- [ ] App deployed and accessible
- [ ] Documentation complete
- [ ] Ready for user testing and feedback

---

**Document Status:** Ready for Implementation  
**Next Steps:** Begin Milestone 1.1 (Reliability & Error Handling)
