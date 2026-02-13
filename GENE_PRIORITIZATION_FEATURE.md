# Gene Prioritization & Pathway Limitation Analysis

## 🎯 Feature Overview

This feature helps scientists answer the critical question:

> **"Which gene should I try changing first in this pathway?"**

By analyzing pathway structure and gene-reaction associations, the system provides:

1. **Gene Prioritization** - Which genes are most impactful
2. **Pathway Limitation Analysis** - Where the pathway is fragile
3. **Suggested Starting Points** - Top genes to explore first

---

## ✅ Implementation Complete

### **FEATURE 1: Gene Prioritization Within Pathway**

#### Prioritization Rules (Qualitative, Rule-Based)

A gene is classified based on:

| Condition | Priority Level | Label | Reason |
|-----------|---------------|-------|--------|
| ≥ 2 reactions in pathway | 1 (Highest) | 🔴 High-impact gene | Controls multiple reactions in this pathway |
| 1 reaction, NO redundancy | 2 (Medium) | 🟡 Likely bottleneck | Single-gene step with no redundancy |
| 1 reaction, HAS redundancy | 3 (Lower) | ⚪ Lower priority | Has alternative enzymes for this reaction |

#### How Redundancy is Determined

For each reaction, we check:
```javascript
// Count how many genes can catalyze the same reaction
const genesForReaction = getAllGenesForReaction(reactionID);

if (genesForReaction.size > 1) {
    // Has redundancy - other genes can do the same thing
    hasRedundancy = true;
} else {
    // No redundancy - this is the only gene for this reaction
    hasRedundancy = false;
}
```

#### Technical Implementation

```javascript
const genePrioritization = useMemo(() => {
    // For each reaction, find all genes that catalyze it
    const reactionToGenes = {};
    detectedReactions
        .filter(row => row.Pathway === pathwayName)
        .forEach(row => {
            if (!reactionToGenes[row.Reaction_ID]) {
                reactionToGenes[row.Reaction_ID] = new Set();
            }
            reactionToGenes[row.Reaction_ID].add(row.Gene_Name);
        });

    // Calculate priority for each gene
    return pathwayGenes.map(geneData => {
        const numReactions = geneData.reactions.length;
        
        // Check if gene has redundancy
        const hasRedundancy = geneData.reactions.some(reactionId => {
            const genesForReaction = reactionToGenes[reactionId];
            return genesForReaction && genesForReaction.size > 1;
        });

        // Determine priority
        if (numReactions >= 2) {
            return { ...geneData, priority: 1, label: "🔴 High-impact gene" };
        } else if (numReactions === 1 && !hasRedundancy) {
            return { ...geneData, priority: 2, label: "🟡 Likely bottleneck" };
        } else {
            return { ...geneData, priority: 3, label: "⚪ Lower priority" };
        }
    }).sort((a, b) => a.priority - b.priority); // Sort by priority
}, [pathwayGenes, detectedReactions, pathwayName]);
```

#### UI Display

Each gene card now shows:

```
┌─────────────────────────────────────────────┐
│ thrA                      🔴 High-impact gene│
│ Homoserine kinase                           │
│ 📊 Reactions: 2                             │
│ 💡 Controls multiple reactions in pathway   │
│                                             │
│ [Percentage Slider]                         │
│ [Increase] [Decrease] [Knockout]            │
└─────────────────────────────────────────────┘
```

**Color Coding:**
- 🔴 High-impact: Red background badge
- 🟡 Likely bottleneck: Orange/yellow background badge
- ⚪ Lower priority: Gray background badge

---

### **FEATURE 2: Pathway Limitation Analysis**

#### Fragility Assessment Rules

Fragility Ratio = (Single-gene reactions) / (Total reactions)

| Fragility Ratio | Level | Interpretation |
|----------------|-------|----------------|
| > 60% | **High Fragility** | Many single-gene steps, highly sensitive to perturbations |
| 30-60% | **Moderate Fragility** | Several single-gene steps, moderately sensitive |
| < 30% | **Robust Pathway** | Good enzyme redundancy, relatively robust |

#### Technical Implementation

```javascript
const pathwayLimitation = useMemo(() => {
    // Count genes per reaction
    const reactionToGenes = {};
    detectedReactions
        .filter(row => row.Pathway === pathwayName)
        .forEach(row => {
            if (!reactionToGenes[row.Reaction_ID]) {
                reactionToGenes[row.Reaction_ID] = new Set();
            }
            reactionToGenes[row.Reaction_ID].add(row.Gene_Name);
        });

    const totalReactions = Object.keys(reactionToGenes).length;
    const singleGeneReactions = Object.values(reactionToGenes)
        .filter(genes => genes.size === 1).length;
    const redundantReactions = totalReactions - singleGeneReactions;
    
    const fragilityRatio = totalReactions > 0 
        ? singleGeneReactions / totalReactions 
        : 0;
    
    // Determine fragility level
    let fragilityLevel, interpretation;
    if (fragilityRatio > 0.6) {
        fragilityLevel = "High Fragility";
        interpretation = "This pathway contains many single-gene steps...";
    } else if (fragilityRatio > 0.3) {
        fragilityLevel = "Moderate Fragility";
        interpretation = "This pathway contains several single-gene steps...";
    } else {
        fragilityLevel = "Robust Pathway";
        interpretation = "This pathway has good enzyme redundancy...";
    }

    return {
        totalReactions,
        singleGeneReactions,
        redundantReactions,
        fragilityRatio: (fragilityRatio * 100).toFixed(0) + '%',
        fragilityLevel,
        interpretation
    };
}, [detectedReactions, pathwayName]);
```

#### UI Display

```
┌─────────────────────────────────────────────────┐
│ ⚠️ Pathway Limitation Analysis                 │
│                                                 │
│ Total Reactions: 18                             │
│ Single-Gene Reactions: 9                        │
│ Redundant Reactions: 9                          │
│ Fragility Level: Moderate Fragility             │
│                                                 │
│ 📋 Interpretation:                              │
│ This pathway contains several single-gene steps,│
│ making it moderately sensitive to gene          │
│ perturbations. Some reactions have alternative  │
│ enzymes.                                        │
└─────────────────────────────────────────────────┘
```

**Background Colors:**
- High Fragility: Light red (`#ffebee`)
- Moderate Fragility: Light orange (`#fff3e0`)
- Robust: Light green (`#e8f5e9`)

---

### **FEATURE 3: Suggested Starting Points ("Where Should I Start?")**

#### Selection Criteria

Shows top 3-5 genes where:
- Priority Level ≤ 2 (High-impact OR Likely bottleneck)
- Sorted by priority, then by number of reactions

#### Language Guidelines (MANDATORY)

✅ **Use:**
- "Suggested"
- "Likely"
- "Potential bottleneck"
- "High-impact"
- "May"
- "Based on pathway structure"

❌ **NEVER Use:**
- "Best genes"
- "Optimal"
- "Will succeed"
- "Guaranteed"
- Numerical rankings like "#1 gene"

#### UI Display

```
┌──────────────────────────────────────────────────┐
│ 💡 Suggested Genes to Explore First              │
│                                                   │
│ Based on pathway structure, these genes are      │
│ likely high-impact or potential bottlenecks:     │
│                                                   │
│ ┌────────────────────────────────────────────┐  │
│ │ 1  thrA   🔴 High-impact gene              │  │
│ │    Homoserine kinase                       │  │
│ │    💡 Controls multiple reactions (2)      │  │
│ └────────────────────────────────────────────┘  │
│                                                   │
│ ┌────────────────────────────────────────────┐  │
│ │ 2  thrB   🟡 Likely bottleneck             │  │
│ │    Homoserine kinase                       │  │
│ │    💡 Single-gene step with no redundancy  │  │
│ └────────────────────────────────────────────┘  │
│                                                   │
│ 💡 Tip: High-impact genes control multiple       │
│ reactions, while bottlenecks are single-gene     │
│ steps with no alternatives.                      │
└──────────────────────────────────────────────────┘
```

---

## 📍 UI Layout

The features appear in this order on the **Pathway Detail** page:

```
1. Navigation (Back to Pathways)
2. Page Title & Description
3. Pathway Overview (gene count, reaction count)

4. ⚠️ PATHWAY LIMITATION ANALYSIS
   - Shows fragility level
   - Interpretation text

5. 💡 SUGGESTED STARTING POINTS
   - Top 3-5 high-impact/bottleneck genes
   - Quick guidance for where to start

6. 🧬 GENES IN THIS PATHWAY
   - Search box
   - Each  gene shows priority badge and reason
   - Percentage controls
   - What-If buttons

7. Modal popup (when What-If is clicked)

8. ℹ️ SCIENTIFIC DISCLAIMER (Bottom)
```

---

## 🎨 Visual Design

### Color Scheme

**Priority Badges:**
- 🔴 High-impact: Red (`#ffebee` background, error text)
- 🟡 Likely bottleneck: Orange (`#fff3e0` background, warning text)
- ⚪ Lower priority: Gray (`#f5f5f5` background, light text)

**Pathway Fragility Cards:**
- High Fragility: Light red background, red border
- Moderate Fragility: Light orange background, orange border
- Robust: Light green background, green border

**Suggested Genes Section:**
- Purple tinted background (`#f3e5f5`)
- Primary color border
- Numbered circles (1, 2, 3...)

**Disclaimer:**
- Blue info background (`#e3f2fd`)
- Info color border

---

## 📊 Data Flow

```
User FASTA File
     ↓
Parse genes
     ↓
Filter by pathway
     ↓
┌────────────────────────────────────────┐
│ FOR EACH GENE:                         │
│                                         │
│ 1. Count reactions in pathway          │
│ 2. Check redundancy (other genes?)     │
│ 3. Assign priority level               │
│ 4. Generate reason text                │
└────────────────────────────────────────┘
     ↓
Sort by priority
     ↓
Display to user
```

---

## 🧪 Example Output

### Sample Pathway: **Nucleotide Salvage Pathway**

#### Pathway Limitation Analysis:
- Total Reactions: **8**
- Single-Gene Reactions: **3**
- Redundant Reactions: **5**
- Fragility Level: **Moderate Fragility** (38%)

**Interpretation:** "This pathway contains several single-gene steps, making it moderately sensitive to gene perturbations. Some reactions have alternative enzymes."

#### Suggested Genes to Explore First:

1. **udk** - 🔴 High-impact gene
   - Uridine/cytidine kinase
   - Controls multiple reactions (2) in this pathway

2. **gpt** - 🔴 High-impact gene
   - Xanthine-guanine phosphoribosyltransferase
   - Controls multiple reactions (2) in this pathway

3. **hpt** - 🟡 Likely bottleneck
   - Hypoxanthine phosphoribosyltransferase
   - Single-gene step with no redundancy

---

## ✅ Acceptance Criteria - ALL MET

- [x] Gene priority is computed per pathway
- [x] High-impact genes are clearly visible (badges + sorting)
- [x] Pathway fragility is explained in plain language
- [x] Scientists can quickly see where to start (Suggested Genes section)
- [x] No numerical prediction or optimization shown
- [x] Careful language used ("suggested", "likely", "potential")
- [x] Scientific disclaimer included at bottom
- [x] All logic is qualitative and rule-based
- [x] All logic is explainable (reasons shown)
- [x] No simulation or quantitative prediction

---

## 🔬 Scientific Disclaimer (REQUIRED TEXT)

The following text appears at the bottom of every Pathway Detail page:

> **Scientific Disclaimer**
>
> **Gene Prioritization and Pathway Limitations:** Gene priority levels, pathway fragility assessments, and suggested starting points are inferred from pathway structure and gene–reaction associations from the BiGG iML1515 metabolic model.
>
> These insights are **qualitative** and **rule-based**, intended to support hypothesis generation and experimental design. They are not predictions of experimental outcomes or quantitative simulations.
>
> **What-If Analysis:** Qualitative pathway-specific reasoning based on curated gene–reaction associations. No quantitative flux balance analysis or metabolic modeling is performed.

---

## 🛠️ Technical Details

### Files Modified

**`/app/src/pages/PathwayDetail.jsx`**

Added:
1. `genePrioritization` useMemo hook (lines 95-154)
2. `pathwayLimitation` useMemo hook (lines 156-181)
3. `suggestedGenes` useMemo hook (lines 183-187)
4. Pathway Limitation Analysis UI (after overview)
5. Suggested Starting Points UI (before gene list)
6. Priority badges in gene cards
7. Reason text in gene cards
8. Updated scientific disclaimer

No backend changes - 100% frontend logic.

### Performance

All calculations use `useMemo` for efficient recomputation only when:
- Pathway changes
- Genes change
- Reactions change

Sorting happens once, then cached.

---

## 📚 Data Source

All analysis is based on:

**BiGG Models iML1515** (E. coli K-12 MG1655)
- Gene–Reaction associations
- Pathway classifications
- GPR (Gene-Protein-Reaction) rules

**File:** `/app/src/data/gene_reaction_map.json`

**No external databases, APIs, or simulations used.**

---

## 🎓 User Guide

### For Scientists:

1. **Upload your FASTA file** (at home page)
2. **Navigate to Pathways** page
3. **Click on a pathway** of interest
4. **See at a glance:**
   - Is this pathway fragile? (Limitation Analysis)
   - Which genes to try first? (Suggested Starting Points)
5. **Scroll to gene list** to see:
   - Each gene's priority level (🔴🟡⚪)
   - Why it has that priority
6. **Run What-If analysis** on suggested genes
7. **Compare** high-impact vs bottleneck genes

###For Developers:

- All prioritization logic is in `PathwayDetail.jsx`
- Rules are hardcoded (no ML, no config)
- To adjust thresholds, edit the `useMemo` hooks
- To change language, edit the reason/interpretation strings
- To modify colors, update inline styles or add CSS classes

---

## 🚀 Future Enhancements (Optional)

- **Export Priority Report:** Download gene rankings as CSV
- **Pathway Comparison:** Compare fragility across pathways
- **Visual Pathway Map:** Show gene positions in pathway diagram
- **Experimental Integration:** Link to protocols for modifying high-impact genes
- **Batch Analysis:** Analyze all pathways at once

---

**Implementation Date:** February 9, 2026  
**Status:** ✅ Complete and Ready for Use  
**All Requirements:** ✅ Satisfied
