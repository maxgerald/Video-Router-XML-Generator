# Project Plan - Blackmagic Hardware Configuration Builder
## Development Roadmap & Milestones

**Version:** 2.0  
**Last Updated:** January 2025  
**Status:** Phase 1 - Solidification & Deployment

---

## Project Overview

**Goal:** Transform the current single-page application into a production-ready, deployable MVP, then iteratively add features to reach the full vision of intelligent, automatic configuration file generation for Blackmagic Videohub and ATEM hardware.

**Current State:** Single-page app with three-column input, modifications, live previews, and Videohub XML/TXT generation. Functional but needs solidification for deployment.

**Target State:** Full-featured app that accepts Google Drive URLs, CSV/Excel uploads, intelligently parses various table formats, and generates configuration files for both Videohub and ATEM hardware.

---

## Development Phases

### Phase 1: Solid MVP - Deploy to Production ⚡ CURRENT PHASE

**Duration:** 2-3 weeks  
**Goal:** Make current app deployment-ready with zero-error file generation

#### Milestone 1.1: Reliability & Error Handling (Week 1)
- [ ] **REQ-1.1.1:** Perfect output generation - automated tests
- [ ] **REQ-1.1.1:** Manual testing with real production data
- [ ] **REQ-1.1.2:** Implement failsafe parsing retries
- [ ] **REQ-1.1.2:** User clarification prompts for ambiguous data
- [ ] **REQ-1.1.2:** Template download fallback
- [ ] **REQ-1.1.3:** Missing data handling (inputs, outputs, routes)
- [ ] **REQ-1.1.3:** User notifications for missing/incomplete data

**Deliverable:** App handles errors gracefully, never produces incorrect files

#### Milestone 1.2: Code Quality & Cleanup (Week 1-2)
- [ ] **REQ-1.2.1:** Fix TypeScript lint errors (lines 1859, 1940)
- [ ] **REQ-1.2.1:** Eliminate all `any` types
- [ ] **REQ-1.2.2:** Extract modification logic components
- [ ] **REQ-1.2.2:** Extract preview components
- [ ] **REQ-1.2.2:** Extract validation/error display components
- [ ] **REQ-1.2.3:** Document legacy code (`/map`, `/review` pages)

**Deliverable:** Clean, maintainable codebase ready for iteration

#### Milestone 1.3: Testing & Validation (Week 2)
- [ ] **REQ-1.3.1:** Unit tests for XML generation
- [ ] **REQ-1.3.1:** Unit tests for TXT generation
- [ ] **REQ-1.3.1:** Unit tests for parsing logic
- [ ] **REQ-1.3.1:** Unit tests for modification logic
- [ ] **REQ-1.3.2:** Manual testing with 10+ real production data samples
- [ ] **REQ-1.3.2:** Verify output files import successfully into Videohub

**Deliverable:** Comprehensive test coverage, validated with real hardware

#### Milestone 1.4: Documentation & Deployment (Week 2-3)
- [ ] **REQ-1.4.1:** Create Privacy/Security page
- [ ] **REQ-1.4.1:** Link privacy page from main app
- [ ] **REQ-1.4.2:** Test build process
- [ ] **REQ-1.4.2:** Configure error logging
- [ ] **REQ-1.4.2:** Create Oracle Cloud deployment guide
- [ ] **REQ-1.4.3:** Update user documentation (quick start, examples, FAQ)
- [ ] **Deploy to production** (Oracle Cloud or alternative)

**Deliverable:** Live, production-ready app with complete documentation

**Phase 1 Success Criteria:**
- ✅ Zero errors in generated files (automated tests pass)
- ✅ Graceful error handling (failsafe retries → prompts → template)
- ✅ Real production data tested successfully
- ✅ Files import correctly into Videohub hardware
- ✅ Deployed to live website
- ✅ Privacy page published

---

### Phase 2: Google Drive Integration & Enhanced Parsing

**Duration:** 3-4 weeks  
**Goal:** Accept Google Drive URLs and intelligently parse various table formats

#### Milestone 2.1: Google Drive URL Support (Week 1-2)
- [ ] **REQ-2.1.1:** Google Sheets public link parsing
- [ ] **REQ-2.1.1:** URL format detection and conversion
- [ ] **REQ-2.1.1:** Multi-sheet workbook handling
- [ ] **REQ-2.1.3:** Error handling for invalid/inaccessible URLs
- [ ] **REQ-2.1.2:** OAuth 2.0 authentication flow (if prioritized)
- [ ] **REQ-2.1.2:** Private link support (deferred if OAuth not ready)

**Deliverable:** Users can paste Google Drive URLs and get parsed data

#### Milestone 2.2: Enhanced Auto-Parsing (Week 2-3)
- [ ] **REQ-2.2.1:** Flexible column detection (abbreviations, industry terms)
- [ ] **REQ-2.2.2:** Table layout detection (headers, transposed, merged cells)
- [ ] **REQ-2.2.3:** Imperfect data handling (partial usage, missing labels)
- [ ] **REQ-2.2.4:** Multiple parsing strategies (4+ strategies with fallback)

**Deliverable:** App parses various formats without requiring user templates

#### Milestone 2.3: Testing & Refinement (Week 3-4)
- [ ] Test with 20+ real production Google Sheets
- [ ] Refine parsing accuracy based on test results
- [ ] User feedback collection and iteration
- [ ] Performance optimization for large sheets

**Deliverable:** Reliable Google Drive parsing with high accuracy

**Phase 2 Success Criteria:**
- ✅ Google Drive URLs accepted (public links working)
- ✅ Parsing accuracy > 90% on real production data
- ✅ Users report no need to conform to templates
- ✅ Positive user feedback on parsing intelligence

---

### Phase 3: ATEM Support & Excel Upload

**Duration:** 3-4 weeks  
**Goal:** Full hardware support and Excel file upload

#### Milestone 3.1: ATEM Hardware Support (Week 1-2)
- [ ] **REQ-3.1.1:** ATEM model detection (vs Videohub)
- [ ] **REQ-3.1.2:** ATEM XML generation (routing + labels in one file)
- [ ] **REQ-3.1.3:** Dual-device support (Videohub + ATEM selection)
- [ ] **REQ-3.1.3:** Device type auto-detection
- [ ] Test ATEM XML files with real hardware

**Deliverable:** App generates ATEM configuration files

#### Milestone 3.2: Excel File Upload (Week 2-3)
- [ ] **REQ-3.2.1:** Excel file parsing (.xlsx, .xls)
- [ ] **REQ-3.2.1:** Multiple worksheet support
- [ ] **REQ-3.2.1:** Table detection within worksheets
- [ ] **REQ-3.2.2:** Sheet selection UI (if multiple sheets)
- [ ] **REQ-3.2.2:** Range selection (advanced, optional)

**Deliverable:** Users can upload Excel files directly

#### Milestone 3.3: Additional Features (Week 3-4)
- [ ] **REQ-3.3.1:** Microsoft OneDrive/SharePoint support (if prioritized)
- [ ] Integration testing (Videohub + ATEM + Excel)
- [ ] User documentation updates
- [ ] Performance optimization

**Deliverable:** Full-featured app with all Phase 3 requirements

**Phase 3 Success Criteria:**
- ✅ ATEM support fully functional
- ✅ Excel file upload working reliably
- ✅ Device auto-detection accurate
- ✅ Both Videohub and ATEM files generated correctly

---

## Implementation Guidelines for AI Coding Agents

### Critical Rules

1. **Never Break Existing Functionality**
   - All Phase 1 features must remain working throughout development
   - Test after every change
   - Preserve modification logic, previews, validation

2. **Zero Tolerance for File Generation Errors**
   - Generated XML/TXT files must be 100% correct
   - Test with real hardware before deploying
   - Never silently drop data

3. **Graceful Error Handling Always**
   - Failsafe retries before user prompts
   - Clear, non-technical error messages
   - Always provide next steps/actions

4. **Privacy & Security First**
   - No data persistence
   - Clear data after session
   - No third-party data sharing
   - Transparent privacy policy

5. **Incremental Development**
   - One feature at a time
   - Test thoroughly before moving on
   - Document changes
   - Don't skip ahead to later phases

### Code Quality Standards

1. **TypeScript**
   - Strict mode enabled
   - No `any` types
   - Proper type definitions
   - Resolve all lint errors

2. **Component Organization**
   - Keep components focused and small
   - Extract reusable logic
   - Clear separation of concerns

3. **Testing**
   - Unit tests for critical functions
   - Integration tests for parsing logic
   - Manual testing with real data

4. **Documentation**
   - Code comments for complex logic
   - Update README with new features
   - Document API changes

### Phase-Specific Guidelines

#### Phase 1: Solidification
- **Focus:** Reliability, error handling, testing
- **No new features:** Only bug fixes, improvements, cleanup
- **Priority:** Perfect output generation > Code organization > Documentation

#### Phase 2: Google Drive & Parsing
- **Focus:** URL handling, parsing intelligence
- **Approach:** Start simple (public links), add complexity later (authentication)
- **Priority:** Google Drive URLs > Enhanced parsing > OAuth (if needed)

#### Phase 3: ATEM & Excel
- **Focus:** New hardware support, new file types
- **Approach:** Reuse existing patterns, maintain consistency
- **Priority:** ATEM support > Excel upload > Additional cloud services

---

## Risk Management

### High-Risk Areas

1. **Parsing Accuracy (Phase 2)**
   - **Risk:** Various table formats may not parse correctly
   - **Mitigation:** Multiple parsing strategies, user prompts, template fallback

2. **ATEM XML Format (Phase 3)**
   - **Risk:** ATEM XML structure may differ from Videohub
   - **Mitigation:** Thorough documentation review, hardware testing

3. **Google Drive Authentication (Phase 2)**
   - **Risk:** OAuth complexity may delay deployment
   - **Mitigation:** Start with public links, defer authentication to later milestone

### Medium-Risk Areas

1. **File Size & Performance**
   - **Risk:** Large files may cause performance issues
   - **Mitigation:** Monitor usage, optimize, add pagination if needed

2. **Browser Compatibility**
   - **Risk:** Features may not work in all browsers
   - **Mitigation:** Test in Chrome, Safari, Edge before each deployment

---

## Success Metrics

### Phase 1 Metrics
- **Reliability:** 100% accurate file generation (zero errors)
- **Error Handling:** < 5% user abandonment on parsing errors
- **Performance:** < 2 seconds parsing, < 1 second file generation
- **Deployment:** Live website accessible and functional

### Phase 2 Metrics
- **Google Drive:** > 90% success rate on valid URLs
- **Parsing Accuracy:** > 90% correct parsing on real production data
- **User Satisfaction:** Positive feedback on parsing intelligence

### Phase 3 Metrics
- **ATEM Support:** 100% accurate ATEM XML generation
- **Excel Upload:** > 95% success rate on valid Excel files
- **Device Detection:** > 95% accurate auto-detection

---

## Timeline Summary

| Phase | Duration | Start | End |
|-------|----------|-------|-----|
| **Phase 1** | 2-3 weeks | Week 1 | Week 3 |
| **Phase 2** | 3-4 weeks | Week 4 | Week 7 |
| **Phase 3** | 3-4 weeks | Week 8 | Week 11 |
| **Total** | 8-11 weeks | - | - |

**Note:** Timeline is approximate and depends on:
- Complexity of Google Drive integration
- Parsing intelligence requirements
- ATEM XML format complexity
- Testing and refinement needs

---

## Next Steps

### Immediate (This Week)
1. ✅ Review and approve PRD
2. ✅ Review and approve Project Plan
3. ⏳ Prioritize Phase 1 milestones
4. ⏳ Begin Milestone 1.1 (Reliability & Error Handling)

### Short Term (Next 2 Weeks)
1. Complete Phase 1 milestones
2. Deploy to production
3. Collect initial user feedback
4. Plan Phase 2 details

### Medium Term (Next 2 Months)
1. Complete Phase 2 (Google Drive + Parsing)
2. Complete Phase 3 (ATEM + Excel)
3. Iterate based on user feedback
4. Plan Phase 4 enhancements

---

**Document Status:** Ready for Implementation  
**Maintainer:** Development Team  
**Review Cycle:** Weekly during active development
