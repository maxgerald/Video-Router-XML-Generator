# Videohub XML Builder - Product Roadmap

> **Truth in labeling:** This file is **UX intent and ideas**, not a shipped-features checklist.  
> **Canonical backlog and acceptance criteria:** [`docs/PRD.md`](./PRD.md) §8–§9 and §18 (**§18.22** ship gate).  
> **Execution checklist:** [`tasks.md`](../tasks.md) and [`docs/TASKS.md`](./TASKS.md).  
> Do **not** treat checkmarks in the “Implementation Priority” section below as “done in code” unless the same item is satisfied in the PRD / `tasks.md`.

## Current state (high level)

**Shipped today (SPA on `/`):**

- Three-column paste / edit (Input Labels, Output Labels, Signal/Route)
- File upload and URL import (see `UnifiedImport`, `/api/parse`)
- Device catalog + custom model + auto-detect
- Modifications suite, live parsed / prepared previews, XML + TXT + ZIP download
- Autocomplete / unmatched-route hints (see PRD §8.9)

**Not the default path (legacy / backlog):**

- Multi-page workflow **`/map` → `/review`** (old architecture; see [`LEGACY-CODE.md`](./LEGACY-CODE.md))
- Roadmap items such as **Try Example**, **live XML preview**, **routing diagram**, **template library** — **planned** in PRD E2/E3 unless marked done in [`tasks.md`](../tasks.md)

## User Feedback
**Issue:** Users might find the tool "minimally useful" and give up before seeing the full feature set.

**Goal:** Make the tool "instantly hook" new users with immediate value and visual feedback.

---

## Proposed Enhancements (Pre-Launch Priority)

### 1. **"Try Example" Quick Start** ⭐ HIGHEST PRIORITY
**Problem:** New users don't know what to paste or how the tool works.

**Solution:** Add prominent "Try Example" button that:
- Pre-loads realistic sample data (e.g., 12x12 studio setup)
- Shows the tool working instantly
- Demonstrates the value proposition immediately
- Includes common routing patterns (cameras, graphics, recorders)

**Impact:** 
- Users see value in < 5 seconds
- No learning curve for first impression
- Demonstrates tool capabilities

**Implementation:**
- Add sample data templates (studio, broadcast truck, production)
- One-click button to load example
- Show success state immediately

---

### 2. **Live XML Preview** ⭐ HIGH PRIORITY
**Problem:** Users don't see results until the end of the workflow.

**Solution:** Add live XML preview panel that:
- Updates in real-time as user types/pastes
- Shows formatted XML output
- Highlights current route being edited
- Shows validation status inline

**Impact:**
- Immediate feedback (users see what they're creating)
- Builds confidence
- Reduces "will this work?" anxiety

**Implementation:**
- Add collapsible XML preview panel
- Update on every change (debounced)
- Syntax highlighting for XML
- Show route count and model info

---

### 3. **Visual Routing Diagram** ⭐ HIGH PRIORITY
**Problem:** Text-based interface doesn't show connections visually.

**Solution:** Add interactive routing diagram that:
- Shows input ports on left, output ports on right
- Draws lines connecting inputs to outputs
- Highlights active routes
- Shows labels on hover
- Updates in real-time

**Impact:**
- Visual confirmation of routes
- Easier to spot errors
- More engaging than text
- Professional appearance

**Implementation:**
- SVG-based diagram component
- Responsive layout
- Color-coded routes
- Interactive hover states

---

### 4. **Template Library** ⭐ MEDIUM PRIORITY
**Problem:** Users don't know common routing patterns.

**Solution:** Add template library with:
- Pre-configured routing patterns:
  - Studio Setup (cameras, graphics, recorders)
  - Broadcast Truck (multiple sources, destinations)
  - Production (live event routing)
  - Custom templates
- One-click load
- Editable after loading

**Impact:**
- Faster setup for common scenarios
- Educational (shows best practices)
- Reduces blank page anxiety

**Implementation:**
- Template data structure
- Template selector UI
- Save/load templates (localStorage)

---

### 5. **Instant Download Button** ⭐ MEDIUM PRIORITY
**Problem:** Users have to go through multiple steps to get XML.

**Solution:** Add "Download XML" button on main page that:
- Works immediately when data is valid
- Shows download count/status
- One-click export
- No need to navigate to review page

**Impact:**
- Faster workflow for simple cases
- Immediate gratification
- Reduces friction

**Implementation:**
- Generate XML client-side
- Trigger download directly
- Show validation status

---

### 6. **Smart Suggestions & Auto-complete** ⭐ MEDIUM PRIORITY
**Problem:** Users don't know what to type.

**Solution:** Enhanced auto-complete that:
- Suggests common labels (Camera 1, Graphics, Recorder, etc.)
- Learns from past entries
- Shows port numbers automatically
- Validates as you type

**Impact:**
- Faster data entry
- Fewer errors
- Better UX

**Implementation:**
- Expand existing autocomplete
- Add common label library
- Smart port number detection

---

## Implementation priority (historical sketch — verify in PRD)

Use **PRD §18** epics (E2 onboarding, E3 preview/diagram, E5 validation, …) and **`tasks.md`** for real status. The phases below are a rough ordering reference only.

### Phase 1: Quick wins (planned / partial)
1. **“Try Example”** — E2 / `tasks.md` T2.01–T2.03  
2. **Live XML preview** — E3 / T3.01–T3.07  
3. **Downloads on main page** — already in SPA; polish in E2/E17 as needed  

### Phase 2: Visual enhancements (planned)
4. **Visual routing diagram** — E3 / T3.08–T3.15  
5. **Enhanced validation / warnings** — E5 / T5.01–T5.10  

### Phase 3: Advanced features (planned / R2.0+)
6. **Template library** — E2 + E9 themes in PRD  
7. **Smart suggestions** — partial in SPA (PRD §8.9); full pass under E17 + tests  

---

## Success Metrics

### Before Launch:
- [ ] New user can see working example in < 5 seconds
- [ ] User can generate XML in < 30 seconds
- [ ] Visual feedback at every step
- [ ] Zero learning curve for basic use

### Post-Launch:
- [ ] User retention (do they come back?)
- [ ] Time to first XML generation
- [ ] Feature discovery (do they find advanced features?)
- [ ] User satisfaction scores

---

## User Journey (Improved)

### Current Journey:
1. Land on page → See empty form
2. Wonder "what do I paste here?"
3. Try to figure it out → Get confused
4. Give up or struggle through
5. Finally get XML (if they persist)

### Improved Journey:
1. Land on page → See "Try Example" button
2. Click → See working example instantly
3. See live XML preview → "Oh, this is what it does!"
4. See visual diagram → "I can see my routes!"
5. Edit data → See updates in real-time
6. Download XML → Done in 30 seconds
7. **Hook achieved** → User understands value

---

## Technical Considerations

### Performance:
- Live preview must be debounced (already implemented)
- Visual diagram must handle 100+ routes efficiently
- Templates should load instantly

### UX:
- All features should be discoverable
- No hidden functionality
- Clear visual hierarchy
- Mobile-friendly

### Code:
- Reuse existing components where possible
- Follow existing patterns
- Maintain performance optimizations
- Add tests for new features

---

## Next Steps

1. **Review this roadmap** with stakeholders
2. **Prioritize features** based on impact/effort
3. **Create detailed specs** for Phase 1 features
4. **Implement Phase 1** (Quick Wins)
5. **Test with users** before full launch
6. **Iterate** based on feedback

---

**Last Updated:** March 26, 2026  
**Status:** Intent / roadmap (verify against PRD + `tasks.md`)  
**Next review:** When R1.0 §18.22 checklist milestones move

