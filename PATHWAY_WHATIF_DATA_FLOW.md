# Pathway What-If Analysis - Data Flow Documentation

## Overview
The Pathway-centric What-If analysis uses **three data sources** working together:

```
┌─────────────────────────────────────────────────────────────────────┐
│                    USER UPLOADS FASTA FILE                          │
│                    (E. coli K-12 MG1655 genes)                      │
└────────────────────────┬────────────────────────────────────────────┘
                         │
                         ▼
                   ┌──────────────┐
                   │ Client-Side  │
                   │ FASTA Parser │
                   └──────┬───────┘
                          │
                          ├─► Extracts gene names: ["udk", "gpt", "hpt", "adk", ...]
                          │
                          ▼
        ┌─────────────────────────────────────────────┐
        │        STORED IN GenomeContext              │
        │        (React Context / State)              │
        └─────────────────┬───────────────────────────┘
                          │
                          ▼
        ┌─────────────────────────────────────────────┐
        │     PATHWAY DETAIL PAGE USES 3 SOURCES:     │
        └─────────────────┬───────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   SOURCE 1   │  │   SOURCE 2   │  │   SOURCE 3   │
│  Parsed      │  │gene_summary  │  │ gene_reaction│
│  FASTA       │  │   .json      │  │   _map.json  │
│  (uploaded)  │  │ (static)     │  │  (static)    │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                 │
       │                 │                 │
       └─────────────────┴─────────────────┘
                         │
                         ▼
            ┌────────────────────────┐
            │   FILTERED DATA        │
            │   (Only genes in both  │
            │    uploaded FASTA AND  │
            │    reference datasets) │
            └────────────┬───────────┘
                         │
                         ▼
            ┌────────────────────────┐
            │  PATHWAY GROUPING      │
            │  - Filter by pathway   │
            │  - Count reactions     │
            │  - Build gene list     │
            └────────────┬───────────┘
                         │
                         ▼
            ┌────────────────────────┐
            │   WHAT-IF ENGINE       │
            │   (Rule-based logic)   │
            │   + User % input       │
            └────────────┬───────────┘
                         │
                         ▼
            ┌────────────────────────┐
            │  QUALITATIVE OUTPUT    │
            │  (Displayed to user)   │
            └────────────────────────┘
```

---

## Data Source Details

### 📁 **Source 1: Uploaded FASTA File**
- **Type**: User-uploaded file (client-side)
- **Location**: Stored in React Context (`GenomeContext`)
- **Content**: Gene sequences from E. coli K-12 MG1655
- **Parsing**: Done by `fastaParser.js` in the browser
- **Storage**: In-memory only (not persisted)

**Example FASTA:**
```fasta
>udk
ATGACTGCTAGC...
>gpt
ATGGCTAGCTA...
```

**Parsed Output:**
```javascript
parsedGenes = [
  { gene_name: "udk", sequence: "ATGACTGCTAGC..." },
  { gene_name: "gpt", sequence: "ATGGCTAGCTA..." }
]
```

---

### 📁 **Source 2: gene_summary.json**
- **Type**: Static reference file
- **Location**: `/app/src/data/gene_summary.json`
- **Source**: NCBI Gene database
- **Purpose**: Provides gene annotations and descriptions
- **Size**: Contains metadata for E. coli K-12 MG1655 genes

**Structure:**
```json
[
  {
    "Gene_Name": "udk",
    "Locus_Tag": "b2066",
    "Product": "Uridine/cytidine kinase",
    "Metabolic_Class": "Metabolic enzyme",
    "Function": "Nucleotide salvage pathway"
  }
]
```

**Used For:**
- Displaying gene product names
- Filtering metabolic vs non-metabolic genes
- Providing context in the UI

---

### 📁 **Source 3: gene_reaction_map.json**
- **Type**: Static reference file
- **Location**: `/app/src/data/gene_reaction_map.json`
- **Source**: BiGG Models - iML1515 (E. coli metabolic model)
- **Purpose**: Maps genes → reactions → pathways
- **Size**: ~38,000 entries

**Structure:**
```json
[
  {
    "Gene_Name": "udk",
    "Locus_Tag": "b2066",
    "Reaction_ID": "CYTDK2",
    "Reaction_Name": "Cytidine kinase (GTP)",
    "Pathway": "Nucleotide Salvage Pathway",
    "GPR": "b2066"
  }
]
```

**Used For:**
- Identifying which pathway(s) each gene belongs to
- Counting reactions per gene in each pathway
- Building pathway-specific gene lists
- **⭐ THIS IS THE KEY DATA SOURCE FOR WHAT-IF LOGIC**

---

## How PathwayDetail.jsx Uses the Data

### Step 1: Filter by Uploaded Genes
```javascript
// Get gene names from uploaded FASTA
const geneNames = parsedGenes.map(g => g.gene_name);
// ["udk", "gpt", "hpt", "adk"]

// Filter gene_reaction_map to only include uploaded genes
const detectedReactions = geneReactionMap.filter(r => 
    geneNames.includes(r.Gene_Name)
);
```

### Step 2: Filter by Selected Pathway
```javascript
// Only get genes that belong to THIS pathway
const pathwayGenes = detectedReactions
    .filter(row => row.Pathway === "Nucleotide Salvage Pathway")
    .reduce((acc, row) => {
        if (!acc[row.Gene_Name]) {
            acc[row.Gene_Name] = {
                gene: row.Gene_Name,
                reactions: []
            };
        }
        acc[row.Gene_Name].reactions.push(row.Reaction_ID);
        return acc;
    }, {});
```

**Result:**
```javascript
{
  "udk": { gene: "udk", reactions: ["CYTDK2"] },
  "gpt": { gene: "gpt", reactions: ["XPPT", "HXPRT"] },
  "hpt": { gene: "hpt", reactions: ["HXPRT"] }
}
```

### Step 3: What-If Reasoning
```javascript
function generatePathwayWhatIf({ gene, pathway, action, reactions, percentage }) {
    const n = reactions.length; // How many reactions this gene catalyzes
    
    // Rule-based logic (NO AI, NO simulation)
    if (action === "increase" && n > 1) {
        return `Increasing ${gene} expression by ${percentage}% may relieve 
                bottlenecks at multiple steps in ${pathway}. With ${n} reactions 
                affected...`;
    }
    // ... more rules
}
```

---

## Key Points

### ✅ **All Processing is Client-Side**
- No backend API calls
- Data files are bundled with the React app
- FASTA parsing happens in the browser

### ✅ **Data is Filtered Three Times**
1. **By uploaded genes** → Only genes in user's FASTA
2. **By pathway** → Only genes in selected pathway
3. **By action** → Different reasoning for increase/decrease/knockout

### ✅ **Reasoning is Rule-Based**
- No machine learning
- No numerical simulation
- No flux balance analysis
- Just qualitative logic based on:
  - Number of reactions (`n`)
  - Percentage change
  - Action type (increase/decrease/knockout)

---

## Example Complete Flow

**User uploads FASTA with:**
- udk
- gpt
- hpt

**System checks gene_reaction_map.json:**
- udk → 1 reaction in "Nucleotide Salvage Pathway"
- gpt → 2 reactions in "Nucleotide Salvage Pathway"
- hpt → 1 reaction in "Nucleotide Salvage Pathway"

**User navigates to "Nucleotide Salvage Pathway"**

**User selects:**
- Gene: gpt
- Action: Increase
- Percentage: 75%

**System generates:**
```
Gene: gpt
Action: Increase
Expression Change: 75%
Pathway: Nucleotide Salvage Pathway

Increasing gpt expression by 75% may relieve bottlenecks at multiple steps 
in Nucleotide Salvage Pathway. With 2 reactions affected, this could 
significantly enhance pathway flux. However, downstream reactions or substrate 
availability may become limiting factors...
```

---

## Data Update Instructions

### If you want to update the reference data:

1. **gene_summary.json**
   - Fetch from NCBI Gene database
   - Script: `scripts/parse_ncbi_xml.py`

2. **gene_reaction_map.json**
   - Extract from BiGG Models (iML1515)
   - Contains gene-protein-reaction (GPR) associations
   - Source: http://bigg.ucsd.edu/models/iML1515

3. **FASTA files**
   - Any E. coli K-12 MG1655 FASTA file works
   - Gene names must match those in reference datasets
   - Download from NCBI GenBank

---

## Important: No Data Persistence

⚠️ **The uploaded FASTA is NOT saved:**
- Stored only in React Context (in-memory)
- Lost on page refresh
- Never sent to server
- Not in localStorage

This is by design for privacy and simplicity.
