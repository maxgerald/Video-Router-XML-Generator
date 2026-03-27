# Multi-Table I/O Sheet Guide

**For Engineers & Producers Working with Complex I/O Documents**

---

## The Real-World Problem

Most I/O documents aren't simple. They contain **multiple tables on a single sheet**, each serving a different purpose:

### The Three Layers of Routing:

```
┌─────────────────────────────────────────────────────────┐
│  TABLE 1: Physical Input Labels                        │
│  ┌──────────────┬────────────────────────────────────┐ │
│  │ INPUT        │ DESCRIPTION/LABEL                  │ │
│  ├──────────────┼────────────────────────────────────┤ │
│  │ INPUT 1      │ Camera 1 - Player 1                │ │
│  │ INPUT 2      │ Camera 2 - Player 2                │ │
│  │ INPUT 3      │ Graphics PC                        │ │
│  │ INPUT 4      │ Playback Server                    │ │
│  └──────────────┴────────────────────────────────────┘ │
│  What's physically plugged into input ports            │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  TABLE 2: Physical Output Labels                       │
│  ┌──────────────┬────────────────────────────────────┐ │
│  │ OUTPUT       │ DESCRIPTION/LABEL                  │ │
│  ├──────────────┼────────────────────────────────────┤ │
│  │ OUTPUT 1     │ ATEM Input 1                       │ │
│  │ OUTPUT 2     │ ATEM Input 2                       │ │
│  │ OUTPUT 3     │ Monitor 1                          │ │
│  │ OUTPUT 4     │ Monitor 2                          │ │
│  │ OUTPUT 5     │ Recorder                           │ │
│  │ ...          │ ...                                │ │
│  │ OUTPUT 10    │ Backup Router Input                │ │
│  └──────────────┴────────────────────────────────────┘ │
│  What's physically plugged into output ports           │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  TABLE 3: Signal Routing (Software Routes)             │
│  ┌─────────┬──────────────┬─────────────┬────────────┐ │
│  │ INPUT   │ SIGNAL/SRC   │ ORIGINATION │ DEST       │ │
│  ├─────────┼──────────────┼─────────────┼────────────┤ │
│  │ ATEM-IN1│ CAM 1        │ VH - OUT 1  │ ATEM - IN1 │ │
│  │ ATEM-IN2│ CAM 2        │ VH - OUT 2  │ ATEM - IN2 │ │
│  │ MON-1   │ PGM Feed     │ VH - OUT 3  │ MONITOR 1  │ │
│  │ REC-1   │ Clean Feed   │ VH - OUT 5  │ RECORDER   │ │
│  └─────────┴──────────────┴─────────────┴────────────┘ │
│  Which input signals route to which outputs            │
└─────────────────────────────────────────────────────────┘
```

### Why This Matters:

**Example Scenario:**
- 12x12 Videohub router
- Only 4 devices plugged into **inputs** (cameras)
- But 10 devices taking **outputs** from it (monitors, ATEMs, recorders)

You need:
1. **Input table** → Label the 4 inputs that have devices
2. **Output table** → Label all 10 outputs that have devices
3. **Routing table** → Define which of those 4 inputs route to which of those 10 outputs

---

## Common Issues & Solutions

### Issue #1: Copy/Paste Errors in Headers 🐛

**Problem:** Headers get copied between tables and don't match actual data.

**Example:**
```
Table 1 has: DESTINATION | SIGNAL/SOURCE | ORIGINATION
Table 2 has: DESTINATION | SIGNAL/SOURCE | ORIGINATION  ← Copied headers!
But Table 2 data is actually showing INPUTS, not DESTINATIONS
```

**Solution:**
- ✅ **Look at the data, not just headers** when selecting columns
- ✅ Use the **Data Preview** to verify column content
- ✅ Select each table separately in Advanced Mapping

### Issue #2: Multiple Tables on One Sheet 📊

**Problem:** Current version treats entire sheet as one table.

**Workaround (Current):**
1. Go to **Advanced Mapping**
2. Define **specific ranges** for each table
3. Example: 
   - Input Labels: `A5:C15`
   - Output Labels: `A18:C35`
   - Routing: `A38:F100`

**Future Enhancement:**
- Auto-detect table boundaries (blank rows, repeated headers)
- Present each table separately for mapping
- Allow generating XML from specific table

### Issue #3: Mixed Physical & Virtual Routes 🔀

**Problem:** Some sheets mix port labels with routing in same table.

**Current Approach:**
- Focus on the **routing table** (the one with origination → destination)
- Port labels can be added manually in Videohub device after import

**Best Practice:**
- Use the table that shows **signal flow** (what routes to what)
- Ignore tables that are just lists of port labels
- You can always relabel ports later on the device

---

## Engineer's Workflow

Based on experienced engineer/producer perspective:

### Step 1: Identify Table Types 🔍

Open the sheet and scan for:

#### **Input Label Table:**
```
INPUT    | NAME/DESCRIPTION
INPUT 1  | Camera 1 - Player 1
INPUT 2  | Camera 2 - Player 2
INPUT 3  | Graphics PC
```
→ Skip this for routing, use for reference

#### **Output Label Table:**
```
OUTPUT    | NAME/DESCRIPTION  
OUTPUT 1  | ATEM Input 1
OUTPUT 2  | ATEM Input 2
OUTPUT 3  | Monitor 1
```
→ Skip this for routing, use for reference

#### **Routing Table:** ⭐ **THIS IS WHAT YOU WANT**
```
INPUT          | SIGNAL/SOURCE     | ORIGINATION      | DESTINATION
ATEM - INPUT 1 | CAM 41 - PLAYER 1 | TCG BM SDI OUT 1 | TCG ATEM - IN 1
```
→ Use this for XML generation

### Step 2: Use Advanced Mapping 🎯

1. **Upload file** → Automatically goes to Advanced Mapping (for multi-sheet files)
2. **Select the I/O sheet** you want (e.g., "TCG IO", "VG IO")
3. **Look at the Data Preview**:
   - Scroll through to find your routing table
   - Note the row numbers where it starts/ends
4. **Define the range** for your routing table:
   - Example: `A7:F50` (if routing data is rows 7-50)
5. **Set orientation**: Usually "Rows" (headers in first row)
6. **Add range** and verify preview shows correct data
7. **Map columns**:
   - Input: Usually INPUT or DESTINATION column
   - Output: Usually ORIGINATION or OUTPUT column
   - Label: Usually SIGNAL/SOURCE or DESCRIPTION
8. **Continue to review**

### Step 3: Validate & Generate ✅

1. Review the data summary
2. Select your Videohub model
3. Check for validation errors
4. Generate XML
5. Import to Videohub device

---

## Quick Reference: Column Identification

### Thinking Like an Engineer 🧠

When you see a table, ask yourself:

#### **Is this showing physical connections?**
Look for:
- Simple lists: "INPUT 1, INPUT 2, INPUT 3..."
- Just labels/names
- No source → destination flow
→ This is a **label table** (skip for routing)

#### **Is this showing signal flow?**
Look for:
- Multiple device references in each row
- Direction indicators (from → to)
- Both source AND destination info
→ This is a **routing table** (use this!)

### Common Column Patterns:

#### Pattern 1: Standard Routing
```
ORIGINATION → DESTINATION
(source device output) → (destination device input)
```

#### Pattern 2: Full Signal Path
```
SIGNAL/SOURCE → ORIGINATION → DESTINATION
(what it is) → (where from) → (where to)
```

#### Pattern 3: Device-Centric
```
INPUT → OUTPUT → ROUTE
(input port #) → (output port #) → (route status)
```

---

## Tips for Complex Sheets

### When Headers Are Wrong 🔧

1. **Ignore the header text**
2. **Look at first 3-5 data rows**
3. **Ask**: "What do these cells actually contain?"
4. Manually select based on **content**, not **header name**

### When Multiple Devices Mix 🎭

Some sheets have:
```
TCG ATEM routes (rows 5-30)
VG ATEM routes (rows 35-60)
GO ATEM routes (rows 65-90)
```

**Solution:**
- Define **separate ranges** for each device
- Enable "Multiple Device Mode"
- Name each range (TCG, VG, GO)
- Generate separate XML files, or
- Combine them if going to same Videohub

### When Data is Sparse 📉

Some rows have data in first 3 columns only, others use columns 5-7.

**Solution:**
- Define range that includes ALL used columns
- System will handle sparse data
- Empty cells are ignored in routing

---

## Future Enhancements 🚀

### Planned Features:

1. **Auto-Table Detection**
   - Identify separate tables on same sheet
   - Present each table separately
   - Suggest which is routing vs. labels

2. **Smart Column Correction**
   - Detect when headers don't match data
   - Suggest corrections
   - Learn from user selections

3. **Device Label Import**
   - Extract port labels from label tables
   - Include in XML generation
   - Separate from routing data

4. **Multi-Device Flow**
   - Handle routing through multiple devices
   - Example: Camera → Router 1 → Router 2 → ATEM
   - Generate complete signal path

---

## Example: Real Production Sheet

### Sample Structure:
```
Row 1-4:   Title, event info, equipment list
Row 5:     [BLANK]
Row 6:     Headers: DESTINATION | SIGNAL/SOURCE | ORIGINATION | ...
Row 7-45:  Routing data for TCG production
Row 46-47: [BLANK]
Row 48:    Headers: INPUT | DESCRIPTION | ... (← wrong header copied!)
Row 49-90: More routing data for VG production
Row 91-92: [BLANK]
Row 93:    Headers: OUTPUT | LABEL | ...
Row 94-120: Output labels (not routing)
```

### How to Handle:
```
Range 1: A6:F45   → TCG Routing Table
  - Input: DESTINATION
  - Output: ORIGINATION
  - Label: SIGNAL/SOURCE

Range 2: A48:F90  → VG Routing Table
  - Input: First column (ignore header name "INPUT")
  - Output: Third column (ignore header name "ORIGINATION")
  - Label: Second column

Skip: A93:C120 (just labels, not routing)
```

---

## Questions? 💬

If you encounter:
- Tables we can't handle
- Unusual formats
- Copy/paste errors we don't detect
- Anything confusing

Please share the file! This helps improve detection for everyone.

---

**Last Updated:** October 2025  
**Based On:** Real-world engineer/producer workflow  
**Status:** Living document - will update as we see more patterns

