# AI Coding Agent Development Checklist
## Phase 1: Solid MVP - Step-by-Step Guide

**Purpose:** This checklist guides AI coding agents through Phase 1 development with clear, actionable steps and validation criteria.

**Critical Rules:**
1. **Never break existing functionality** - Test after every change
2. **Zero tolerance for file errors** - Generated files must be 100% correct
3. **Incremental development** - Complete one task before moving to the next
4. **Test thoroughly** - Verify each change works before proceeding

---

## Pre-Development Setup

### Initial Assessment
- [ ] Review current codebase structure
- [ ] Identify all existing features that must be preserved
- [ ] Run existing tests: `npm test` (note current pass/fail status)
- [ ] Run TypeScript check: `npx tsc --noEmit` (note all errors)
- [ ] Review `PROJECT-STATUS.md` to understand current state
- [ ] Review `PRD.md` to understand requirements
- [ ] Review `PHASE-1-TECH-SPECS.md` for detailed technical requirements

### Environment Setup
- [ ] Verify Node.js version (18+ or 20+)
- [ ] Verify dependencies installed: `npm install`
- [ ] Verify app runs locally: `npm run dev`
- [ ] Verify app builds: `npm run build`
- [ ] Create feature branch: `git checkout -b phase-1-milestone-1.1`

---

## Milestone 1.1: Reliability & Error Handling

### Task 1.1.1: Perfect Output Generation - XML Validation

**Objective:** Ensure XML files are 100% correct

**Steps:**
1. [ ] Review `lib/buildVideohubXml.ts` implementation
2. [ ] Identify all XML generation functions
3. [ ] Create validation function: `validateGeneratedXML(xmlContent, expectedRoutes, model)`
4. [ ] Add validation checks:
   - [ ] All routes present in XML
   - [ ] Port numbers are 0-based (Blackmagic standard)
   - [ ] Port numbers within device range
   - [ ] XML structure matches Blackmagic format
   - [ ] No malformed XML syntax
5. [ ] Test validation function with known-good XML
6. [ ] Test validation function with bad XML (should catch errors)
7. [ ] Integrate validation into XML generation flow
8. [ ] Add error handling if validation fails

**Validation:**
- [ ] `validateGeneratedXML` function exists and works
- [ ] Validation catches missing routes
- [ ] Validation catches incorrect port numbers
- [ ] Validation catches malformed XML
- [ ] Generated XML passes validation

**Testing:**
- [ ] Run: `npm test -- buildVideohubXml.test.ts`
- [ ] All XML generation tests pass
- [ ] Test with real Videohub hardware (if available)

**Before Moving On:**
- [ ] All XML validation tests pass
- [ ] Generated XML files are validated before download
- [ ] No errors in generated XML files

---

### Task 1.1.2: Perfect Output Generation - TXT Validation

**Objective:** Ensure TXT files are 100% correct

**Steps:**
1. [ ] Review TXT generation function in `lib/buildVideohubXml.ts`
2. [ ] Create validation function: `validateGeneratedTXT(txtContent, model, inputLabels, outputLabels)`
3. [ ] Add validation checks:
   - [ ] Correct label count (matches model)
   - [ ] No labels exceed 32 characters
   - [ ] Empty labels filled with defaults
   - [ ] File encoding is UTF-8
   - [ ] Proper line endings
4. [ ] Test validation function with known-good TXT
5. [ ] Test validation function with bad TXT (should catch errors)
6. [ ] Integrate validation into TXT generation flow
7. [ ] Add error handling if validation fails

**Validation:**
- [ ] `validateGeneratedTXT` function exists and works
- [ ] Validation catches incorrect label counts
- [ ] Validation catches labels exceeding 32 chars
- [ ] Generated TXT passes validation

**Testing:**
- [ ] Run: `npm test -- buildVideohubXml.test.ts`
- [ ] All TXT generation tests pass
- [ ] Test with real Videohub hardware (if available)

**Before Moving On:**
- [ ] All TXT validation tests pass
- [ ] Generated TXT files are validated before download
- [ ] No errors in generated TXT files

---

### Task 1.1.3: Add Automated Tests for XML/TXT Generation

**Objective:** Comprehensive test coverage for file generation

**Steps:**
1. [ ] Review existing tests in `__tests__/buildVideohubXml.test.ts`
2. [ ] Add test: "should generate XML with all routes included"
3. [ ] Add test: "should use 0-based port indexing in XML"
4. [ ] Add test: "should validate port ranges against model"
5. [ ] Add test: "should handle maximum label length (32 chars)"
6. [ ] Add test: "should escape special XML characters"
7. [ ] Add test: "should include all required XML sections"
8. [ ] Add test: "should match Blackmagic Videohub XML format exactly"
9. [ ] Add test: "should generate TXT with correct number of labels"
10. [ ] Add test: "should truncate labels to 32 characters"
11. [ ] Add test: "should fill empty labels with defaults"
12. [ ] Run all tests: `npm test -- buildVideohubXml.test.ts`
13. [ ] Ensure 100% pass rate

**Validation:**
- [ ] Minimum 10 test cases added
- [ ] All tests pass (100% pass rate)
- [ ] Tests cover edge cases (empty data, max data, special chars)

**Before Moving On:**
- [ ] Test coverage for XML/TXT generation is > 90%
- [ ] All new tests pass
- [ ] Existing tests still pass (no regression)

---

### Task 1.1.4: Implement Failsafe Parsing Strategies

**Objective:** Multiple parsing strategies with fallback

**Steps:**
1. [ ] Review current parsing implementation in `app/page.tsx`
2. [ ] Identify `parseThreeColumns` function
3. [ ] Create parsing strategy structure:
   ```typescript
   interface ParsingStrategy {
     name: string;
     priority: number;
     attempt: (inputLabels, outputLabels, signalRoutes) => ParsingResult;
   }
   ```
4. [ ] Implement Strategy 1: Standard three-column (verify current implementation works)
5. [ ] Implement Strategy 2: Two-column route format ("Input → Output")
6. [ ] Implement Strategy 3: Single-column number extraction
7. [ ] Create `parseWithFailsafe` function that tries strategies in order
8. [ ] Test each strategy independently
9. [ ] Test failsafe flow (Strategy 1 fails → tries Strategy 2, etc.)

**Validation:**
- [ ] All 3 parsing strategies implemented
- [ ] Strategies are tried in priority order
- [ ] Failed strategies don't cause errors (graceful fallback)
- [ ] Successful strategy returns valid routes

**Testing:**
- [ ] Test with data that Strategy 1 should handle
- [ ] Test with data that Strategy 2 should handle
- [ ] Test with data that Strategy 3 should handle
- [ ] Test with data that none should handle (should proceed to user prompts)

**Before Moving On:**
- [ ] At least 3 parsing strategies implemented
- [ ] Failsafe flow works (tries strategies in order)
- [ ] No errors when strategies fail (graceful handling)

---

### Task 1.1.5: Create User Clarification Prompts

**Objective:** Ask user questions when parsing fails

**Steps:**
1. [ ] Create component: `components/ParsingPrompt.tsx`
2. [ ] Design UI for column selection prompt
3. [ ] Design UI for format confirmation prompt
4. [ ] Design UI for manual entry prompt (last resort)
5. [ ] Implement prompt state management
6. [ ] Integrate prompts into parsing flow (when all strategies fail)
7. [ ] Add "Skip" option (proceed to template)
8. [ ] Test prompts with various scenarios

**Validation:**
- [ ] `ParsingPrompt` component exists and works
- [ ] Prompts are clear and non-technical
- [ ] User can answer prompts or skip
- [ ] Prompts lead to successful parsing when answered correctly

**Testing:**
- [ ] Test column selection prompt
- [ ] Test format confirmation prompt
- [ ] Test skip option (proceeds to template)
- [ ] Test that answered prompts result in successful parsing

**Before Moving On:**
- [ ] User prompts are functional
- [ ] Prompts are user-friendly (non-technical language)
- [ ] Prompts integrate with parsing flow

---

### Task 1.1.6: Create Template Download Fallback

**Objective:** Provide template when all parsing fails

**Steps:**
1. [ ] Create template file: `public/templates/videohub-template.csv`
2. [ ] Format template correctly (Input Labels, Output Labels, Signal/Route)
3. [ ] Create component: `components/TemplateDownload.tsx`
4. [ ] Implement download functionality
5. [ ] Add "Try Again" button (re-upload after formatting)
6. [ ] Integrate template download into error flow
7. [ ] Test template download and re-upload flow

**Validation:**
- [ ] Template file exists and is correctly formatted
- [ ] Template downloads successfully
- [ ] Template format matches app expectations
- [ ] User can re-upload after downloading template

**Testing:**
- [ ] Download template file
- [ ] Verify template format (open in spreadsheet)
- [ ] Fill template with sample data
- [ ] Re-upload filled template (should parse successfully)

**Before Moving On:**
- [ ] Template download works
- [ ] Template format is correct
- [ ] Re-upload flow works

---

### Task 1.1.7: Implement Missing Data Handling

**Objective:** Handle incomplete data gracefully

**Steps:**
1. [ ] Create function: `handleMissingInputLabels(inputLabels, maxInputs)`
2. [ ] Implement default label generation ("Input 01", "Input 02", etc.)
3. [ ] Create function: `handleMissingOutputLabels(outputLabels, maxOutputs)`
4. [ ] Implement default label generation ("Output 01", "Output 02", etc.)
5. [ ] Create function: `handleMissingRoutes(signalRoutes, inputLabels, outputLabels, fillStrategy)`
6. [ ] Implement parallel mapping (Input N → Output N)
7. [ ] Implement specific route mapping (all outputs → one input)
8. [ ] Integrate missing data handlers into parsing flow
9. [ ] Create warning notification component: `components/DataWarnings.tsx`
10. [ ] Display warnings when data is missing

**Validation:**
- [ ] Missing input labels are filled with defaults
- [ ] Missing output labels are filled with defaults
- [ ] Missing routes are handled according to fill strategy
- [ ] Warnings are displayed to user
- [ ] User can proceed despite warnings

**Testing:**
- [ ] Test with completely missing input labels
- [ ] Test with completely missing output labels
- [ ] Test with completely missing routes
- [ ] Test with partially missing data
- [ ] Verify warnings are clear and non-technical

**Before Moving On:**
- [ ] All missing data scenarios are handled
- [ ] Warnings are displayed correctly
- [ ] Generated files are valid despite missing data

---

### Milestone 1.1 Complete Checklist

- [ ] REQ-1.1.1: XML validation implemented and tested
- [ ] REQ-1.1.1: TXT validation implemented and tested
- [ ] REQ-1.1.1: Automated tests added (> 10 test cases)
- [ ] REQ-1.1.2: Failsafe parsing strategies implemented (3+ strategies)
- [ ] REQ-1.1.2: User prompts implemented
- [ ] REQ-1.1.2: Template download implemented
- [ ] REQ-1.1.3: Missing data handling implemented
- [ ] REQ-1.1.3: Warning notifications implemented
- [ ] All tests pass
- [ ] No regression in existing functionality

**Before Moving to Milestone 1.2:**
- [ ] All Milestone 1.1 tasks complete
- [ ] Code committed and tested
- [ ] Review `PHASE-1-TECH-SPECS.md` Milestone 1.2 requirements

---

## Milestone 1.2: Code Quality & Cleanup

### Task 1.2.1: Fix TypeScript Errors

**Objective:** Resolve all TypeScript compilation errors

**Steps:**
1. [ ] Run TypeScript check: `npx tsc --noEmit`
2. [ ] List all TypeScript errors
3. [ ] Fix error at line 1859 (type comparison issue)
4. [ ] Fix error at line 1940 (type mismatch)
5. [ ] Search for `any` types: `grep -r ": any" app/ lib/ components/`
6. [ ] Replace each `any` type with proper type
7. [ ] Run TypeScript check again (should be zero errors)
8. [ ] Run ESLint: `npm run lint`
9. [ ] Fix any ESLint errors
10. [ ] Verify fixes don't break functionality

**Validation:**
- [ ] `npx tsc --noEmit` runs with zero errors
- [ ] Zero `any` types in production code
- [ ] `npm run lint` runs with zero errors

**Before Moving On:**
- [ ] All TypeScript errors resolved
- [ ] All lint errors resolved
- [ ] No functionality broken

---

### Task 1.2.2: Extract Modification Panel Component

**Objective:** Extract modification logic into separate component

**Steps:**
1. [ ] Identify all modification-related state in `app/page.tsx`
2. [ ] Create hook: `lib/hooks/useModifications.ts`
3. [ ] Move modification state to hook
4. [ ] Create component: `components/ModificationPanel.tsx`
5. [ ] Move modification UI to component
6. [ ] Move `applyTextTransformations` to `lib/utils/modifications.ts`
7. [ ] Update `app/page.tsx` to use new component and hook
8. [ ] Test modification functionality (should work identically)

**Validation:**
- [ ] `ModificationPanel` component exists
- [ ] `useModifications` hook exists
- [ ] Modification logic moved to `lib/utils/modifications.ts`
- [ ] All modifications work identically to before

**Before Moving On:**
- [ ] Modification panel extracted successfully
- [ ] No functionality regression
- [ ] Code is more maintainable

---

### Task 1.2.3: Extract Preview Components

**Objective:** Extract preview logic into separate components

**Steps:**
1. [ ] Create component: `components/LivePreview.tsx`
2. [ ] Move live parsing preview state and UI to component
3. [ ] Create component: `components/PreparedOutputPreview.tsx`
4. [ ] Move prepared output preview state and UI to component
5. [ ] Update `app/page.tsx` to use new components
6. [ ] Test preview functionality (should work identically)

**Validation:**
- [ ] `LivePreview` component exists
- [ ] `PreparedOutputPreview` component exists
- [ ] Both previews work identically to before

**Before Moving On:**
- [ ] Preview components extracted successfully
- [ ] No functionality regression

---

### Task 1.2.4: Extract Validation Display Component

**Objective:** Extract validation display logic

**Steps:**
1. [ ] Create component: `components/ValidationDisplay.tsx`
2. [ ] Move validation display UI to component
3. [ ] Update `app/page.tsx` to use new component
4. [ ] Test validation display (should work identically)

**Validation:**
- [ ] `ValidationDisplay` component exists
- [ ] Validation display works identically to before

**Before Moving On:**
- [ ] Validation display extracted successfully
- [ ] No functionality regression

---

### Task 1.2.5: Extract Data Input Table Component

**Objective:** Extract data input table

**Steps:**
1. [ ] Create component: `components/DataInputTable.tsx`
2. [ ] Move table input state and UI to component
3. [ ] Update `app/page.tsx` to use new component
4. [ ] Test data input (should work identically)

**Validation:**
- [ ] `DataInputTable` component exists
- [ ] Data input works identically to before

**Before Moving On:**
- [ ] Data input table extracted successfully
- [ ] No functionality regression

---

### Task 1.2.6: Extract Download Buttons Component

**Objective:** Extract download logic

**Steps:**
1. [ ] Create component: `components/DownloadButtons.tsx`
2. [ ] Move download button UI to component
3. [ ] Update `app/page.tsx` to use new component
4. [ ] Test download functionality (should work identically)

**Validation:**
- [ ] `DownloadButtons` component exists
- [ ] Download functionality works identically to before

**Before Moving On:**
- [ ] Download buttons extracted successfully
- [ ] No functionality regression

---

### Task 1.2.7: Verify Component Extraction

**Objective:** Ensure extraction is complete and successful

**Steps:**
1. [ ] Measure `app/page.tsx` line count (should be < 1000 lines)
2. [ ] Verify all extracted components are < 500 lines each
3. [ ] Run full test suite: `npm test`
4. [ ] Test end-to-end workflow manually
5. [ ] Verify no functionality regression

**Validation:**
- [ ] `app/page.tsx` is < 1000 lines
- [ ] All components are focused and single-purpose
- [ ] All tests pass
- [ ] End-to-end workflow works

**Before Moving On:**
- [ ] Component extraction complete
- [ ] Code is more maintainable
- [ ] No functionality broken

---

### Task 1.2.8: Document Legacy Code

**Objective:** Mark legacy code for future reference

**Steps:**
1. [ ] Create file: `docs/LEGACY-CODE.md`
2. [ ] List all legacy files (`app/map/`, `app/review/`, etc.)
3. [ ] Document purpose and status of each legacy file
4. [ ] Add code comments to legacy files: `/** LEGACY CODE - NOT USED IN CURRENT FLOW */`
5. [ ] Update README to reference legacy code doc

**Validation:**
- [ ] `docs/LEGACY-CODE.md` exists
- [ ] All legacy files are documented
- [ ] Legacy files have code comments

**Before Moving On:**
- [ ] Legacy code is documented
- [ ] Future developers can identify legacy vs current code

---

### Milestone 1.2 Complete Checklist

- [ ] REQ-1.2.1: TypeScript errors fixed
- [ ] REQ-1.2.1: All `any` types eliminated
- [ ] REQ-1.2.2: Component extraction complete
- [ ] REQ-1.2.2: `app/page.tsx` reduced to < 1000 lines
- [ ] REQ-1.2.3: Legacy code documented
- [ ] All tests pass
- [ ] No functionality regression

**Before Moving to Milestone 1.3:**
- [ ] All Milestone 1.2 tasks complete
- [ ] Code committed and tested
- [ ] Review `PHASE-1-TECH-SPECS.md` Milestone 1.3 requirements

---

## Milestone 1.3: Testing & Validation

### Task 1.3.1: Add Comprehensive Automated Tests

**Objective:** High test coverage for critical functions

**Steps:**
1. [ ] Review existing test files
2. [ ] Expand `buildVideohubXml.test.ts` (add 5+ more test cases)
3. [ ] Create `parseThreeColumns.test.ts` (10+ test cases)
4. [ ] Create `modifications.test.ts` (10+ test cases)
5. [ ] Create `validation.test.ts` (5+ test cases)
6. [ ] Run test coverage: `npm test -- --coverage`
7. [ ] Verify coverage targets met (> 90% for critical functions)
8. [ ] Fix any failing tests

**Validation:**
- [ ] Test coverage > 90% for XML/TXT generation
- [ ] Test coverage > 90% for parsing logic
- [ ] Test coverage > 90% for modification logic
- [ ] All tests pass (100% pass rate)

**Before Moving On:**
- [ ] Comprehensive test suite added
- [ ] Coverage targets met
- [ ] All tests pass

---

### Task 1.3.2: Manual Testing with Real Data

**Objective:** Validate with actual production data

**Steps:**
1. [ ] Collect 10+ real production data samples
2. [ ] Create test plan for each sample
3. [ ] Test Scenario 1: Perfect data (3+ samples)
4. [ ] Test Scenario 2: Missing labels (2+ samples)
5. [ ] Test Scenario 3: Missing routes (2+ samples)
6. [ ] Test Scenario 4: Imperfect formatting (2+ samples)
7. [ ] Test Scenario 5: Large dataset (1+ sample)
8. [ ] Import generated XML into Videohub hardware (if available)
9. [ ] Import generated TXT into Videohub hardware (if available)
10. [ ] Document test results
11. [ ] Fix any issues found

**Validation:**
- [ ] All 10+ samples parse successfully
- [ ] Generated files are valid (no import errors)
- [ ] All routes are correct (verified in hardware)
- [ ] All labels are correct (verified in hardware)

**Before Moving On:**
- [ ] Manual testing complete
- [ ] All issues fixed
- [ ] Test report created

---

### Milestone 1.3 Complete Checklist

- [ ] REQ-1.3.1: Automated tests added (> 90% coverage)
- [ ] REQ-1.3.1: All tests pass
- [ ] REQ-1.3.2: Manual testing with 10+ real samples
- [ ] REQ-1.3.2: Hardware validation complete

**Before Moving to Milestone 1.4:**
- [ ] All Milestone 1.3 tasks complete
- [ ] Code committed and tested
- [ ] Review `PHASE-1-TECH-SPECS.md` Milestone 1.4 requirements

---

## Milestone 1.4: Documentation & Deployment

### Task 1.4.1: Create Privacy/Security Page

**Objective:** Explain data handling and security

**Steps:**
1. [ ] Create page: `app/privacy/page.tsx`
2. [ ] Write content for 5 required sections
3. [ ] Style page (clear, readable)
4. [ ] Add link from main app (footer or navigation)
5. [ ] Review content for accuracy

**Validation:**
- [ ] Privacy page exists and is accessible
- [ ] Content covers all required sections
- [ ] Privacy page is linked from main app

**Before Moving On:**
- [ ] Privacy page complete
- [ ] Content is accurate

---

### Task 1.4.2: Prepare for Deployment

**Objective:** Deploy app to production

**Steps:**
1. [ ] Test build: `npm run build`
2. [ ] Verify build succeeds without errors
3. [ ] Create `.env.example` (document environment variables)
4. [ ] Create deployment guide: `docs/DEPLOYMENT-ORACLE-CLOUD.md`
5. [ ] Configure error logging (if implementing)
6. [ ] Deploy to production environment
7. [ ] Verify app is accessible via HTTPS
8. [ ] Test app functionality in production

**Validation:**
- [ ] Build succeeds
- [ ] App deployed to production
- [ ] App accessible via HTTPS
- [ ] All functionality works in production

**Before Moving On:**
- [ ] App is deployed
- [ ] Deployment guide created

---

### Task 1.4.3: Update User Documentation

**Objective:** Complete user-facing documentation

**Steps:**
1. [ ] Update `README.md` (reflects current app)
2. [ ] Create `docs/QUICK-START.md`
3. [ ] Create `docs/FAQ.md`
4. [ ] Create/Update `docs/TROUBLESHOOTING.md`
5. [ ] Link documentation from main app

**Validation:**
- [ ] All documentation is accurate
- [ ] Documentation is user-friendly
- [ ] Documentation is accessible from app

**Before Moving On:**
- [ ] User documentation complete

---

### Milestone 1.4 Complete Checklist

- [ ] REQ-1.4.1: Privacy page created and linked
- [ ] REQ-1.4.2: Build process verified
- [ ] REQ-1.4.2: Deployment guide created
- [ ] REQ-1.4.2: App deployed to production
- [ ] REQ-1.4.3: User documentation updated

---

## Phase 1 Final Validation

### Complete Phase 1 Checklist

**Milestone 1.1:**
- [ ] All reliability and error handling tasks complete

**Milestone 1.2:**
- [ ] All code quality and cleanup tasks complete

**Milestone 1.3:**
- [ ] All testing and validation tasks complete

**Milestone 1.4:**
- [ ] All documentation and deployment tasks complete

**Final Checks:**
- [ ] All Phase 1 requirements met
- [ ] All tests pass (100% pass rate)
- [ ] App deployed and accessible
- [ ] Documentation complete
- [ ] No functionality regression
- [ ] Ready for user testing

**Before Proceeding to Phase 2:**
- [ ] Phase 1 is complete and validated
- [ ] User feedback collected (if available)
- [ ] Review `PRD.md` Phase 2 requirements
- [ ] Plan Phase 2 implementation

---

## Development Best Practices

### Code Quality
- Write clear, self-documenting code
- Add comments for complex logic
- Follow TypeScript best practices
- Keep components focused and small

### Testing
- Test after every change
- Run full test suite before committing
- Test edge cases (empty data, max data, special chars)
- Test with real data when possible

### Git Workflow
- Commit frequently with clear messages
- Create feature branches for each milestone
- Test before merging to main
- Document changes in commit messages

### Documentation
- Update documentation as you develop
- Document complex functions
- Update README when adding features
- Keep technical specs up to date

---

**Document Status:** Ready for Use  
**Last Updated:** January 2025  
**Next Review:** After Phase 1 completion
