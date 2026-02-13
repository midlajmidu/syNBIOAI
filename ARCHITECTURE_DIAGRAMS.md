# 📊 Application Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         USER'S BROWSER (Frontend Only)                  │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                            REACT APPLICATION                             │
│                           (localhost:5173)                               │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    ▼                 ▼                 ▼
            ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
            │   Router     │  │   Context    │  │  Components  │
            │ (Navigation) │  │  (Global     │  │   (UI)       │
            │              │  │   State)     │  │              │
            └──────────────┘  └──────────────┘  └──────────────┘
                    │                 │                 │
                    └─────────────────┼─────────────────┘
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                              5 MAIN PAGES                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐       │
│  │   Home     │  │   Genes    │  │   Gene     │  │  Pathways  │       │
│  │    (/)     │  │  (/genes)  │  │  Detail    │  │ (/pathways)│       │
│  │            │  │            │  │ (/genes/:) │  │            │       │
│  │  Upload    │  │  Browse    │  │  View 1    │  │  Group by  │       │
│  │  FASTA     │  │  4,290     │  │  gene      │  │  pathway   │       │
│  │            │  │  genes     │  │            │  │            │       │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘       │
│                                                                          │
│                          ┌────────────┐                                 │
│                          │  What-If   │                                 │
│                          │ (/whatif)  │                                 │
│                          │            │                                 │
│                          │  Knockout  │                                 │
│                          │  Analysis  │                                 │
│                          └────────────┘                                 │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         DATA LAYER (JSON Files)                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  gene_summary.json                                                │  │
│  │  ├─ 4,290 genes                                                   │  │
│  │  ├─ Gene names (thrA, dnaA, etc.)                                │  │
│  │  ├─ Locus tags (b0001, b0002, etc.)                              │  │
│  │  ├─ Product descriptions (NCBI)                                   │  │
│  │  └─ Protein IDs                                                   │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  gene_reaction_map.json                                           │  │
│  │  ├─ 4,753 gene-reaction associations                             │  │
│  │  ├─ Gene → Reaction mappings                                     │  │
│  │  ├─ Reaction → Pathway mappings                                  │  │
│  │  └─ GPR rules                                                     │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  iML1515.json (Reference Only)                                    │  │
│  │  ├─ Complete metabolic model                                     │  │
│  │  ├─ 1,516 genes, 2,712 reactions                                │  │
│  │  └─ Used for data extraction                                     │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

# 🔄 Data Flow Diagram

## User Upload → Gene Display

```
┌──────────────┐
│    USER      │
└──────┬───────┘
       │ Uploads genome.fasta
       ▼
┌──────────────────────────────────────┐
│      FileUpload Component            │
│  ┌────────────────────────────────┐  │
│  │  FileReader API                │  │
│  │  Reads file as text            │  │
│  └────────────┬───────────────────┘  │
└───────────────┼──────────────────────┘
                │
                ▼
┌──────────────────────────────────────┐
│       FASTA Parser                   │
│  ┌────────────────────────────────┐  │
│  │  Input: >b0001 thrA            │  │
│  │         ATGCTAGC...            │  │
│  │         >b0002 dnaA            │  │
│  │         GCTAGCTA...            │  │
│  │                                │  │
│  │  Output: [                     │  │
│  │    {gene: "thrA", length: 2463}│  │
│  │    {gene: "dnaA", length: 1422}│  │
│  │  ]                             │  │
│  └────────────┬───────────────────┘  │
└───────────────┼──────────────────────┘
                │
                ▼
┌──────────────────────────────────────┐
│      GenomeContext (State)           │
│  ┌────────────────────────────────┐  │
│  │  parsedGenes = [...]           │  │
│  │  (Available to all pages)      │  │
│  └────────────────────────────────┘  │
└──────────────────────────────────────┘
                │
                ▼
┌──────────────────────────────────────┐
│         Genes Page                   │
└──────────────────────────────────────┘
                │
    ┌───────────┼───────────┐
    ▼           ▼           ▼
┌────────┐ ┌────────┐ ┌────────┐
│ Get    │ │ Load   │ │ Load   │
│ parsed │ │ gene_  │ │ gene_  │
│ genes  │ │summary │ │reaction│
│ from   │ │ .json  │ │_map    │
│Context │ │        │ │ .json  │
└───┬────┘ └───┬────┘ └───┬────┘
    │          │          │
    └──────────┼──────────┘
               ▼
    ┌─────────────────────┐
    │   LEFT JOIN         │
    │                     │
    │  For each gene:     │
    │  ┌────────────────┐ │
    │  │ thrA           │ │
    │  │  ↓             │ │
    │  │ Find in        │ │
    │  │ gene_summary   │ │
    │  │  ↓             │ │
    │  │ Found! Use     │ │
    │  │ NCBI data      │ │
    │  └────────────────┘ │
    └──────────┬──────────┘
               ▼
    ┌─────────────────────┐
    │   Classification    │
    │                     │
    │  Product contains   │
    │  "dehydrogenase"    │
    │    ↓                │
    │  Metabolic enzyme   │
    └──────────┬──────────┘
               ▼
    ┌─────────────────────┐
    │   Apply Filters     │
    │                     │
    │  Search: "thr"      │
    │  Class: All         │
    │    ↓                │
    │  Filtered: 27 genes │
    └──────────┬──────────┘
               ▼
    ┌─────────────────────┐
    │   Paginate          │
    │                     │
    │  Total: 4,290       │
    │  Per page: 50       │
    │  Pages: 86          │
    │    ↓                │
    │  Show page 1        │
    │  (genes 1-50)       │
    └──────────┬──────────┘
               ▼
    ┌─────────────────────┐
    │   Render Table      │
    │                     │
    │  Gene | Product |...│
    │  thrA | fused... |  │
    │  dnaA | chromo...|  │
    │  ...  | ...      |  │
    └─────────────────────┘
```

---

# 🔍 Single Gene Lookup Flow

```
User clicks "View Details" for gene "thrA"
                │
                ▼
Navigate to /genes/thrA
                │
                ▼
┌────────────────────────────────────┐
│    GeneDetail Component            │
│                                    │
│  Extract "thrA" from URL           │
└──────────┬─────────────────────────┘
           │
           ▼
┌────────────────────────────────────┐
│  Load gene_summary.json            │
│                                    │
│  Find: gene_summary.find(          │
│    gene => gene.Gene_Name === "thrA"│
│  )                                 │
│                                    │
│  Result:                           │
│  {                                 │
│    Gene_Name: "thrA",              │
│    Locus_Tag: "b0002",             │
│    Product: "fused aspartate..."   │
│    Protein_ID: "NP_414543.1"       │
│  }                                 │
└──────────┬─────────────────────────┘
           │
           ▼
┌────────────────────────────────────┐
│  Load gene_reaction_map.json       │
│                                    │
│  Filter: geneReactionMap.filter(   │
│    entry => entry.Gene_Name === "thrA"│
│  )                                 │
│                                    │
│  Result:                           │
│  [                                 │
│    {                               │
│      Gene_Name: "thrA",            │
│      Reaction_Name: "Aspartate..." │
│      Pathway: "Threonine Biosynth" │
│    },                              │
│    { ... }                         │
│  ]                                 │
└──────────┬─────────────────────────┘
           │
           ▼
┌────────────────────────────────────┐
│  Group by Pathway                  │
│                                    │
│  {                                 │
│    "Threonine Biosynthesis": [     │
│      reaction1,                    │
│      reaction2                     │
│    ],                              │
│    "Amino Acid Metabolism": [...]  │
│  }                                 │
└──────────┬─────────────────────────┘
           │
           ▼
┌────────────────────────────────────┐
│  Render Gene Detail Page           │
│                                    │
│  ┌──────────────────────────────┐  │
│  │ Gene: thrA (b0002)           │  │
│  │ Product: fused aspartate...  │  │
│  │ Classification: Metabolic    │  │
│  │                              │  │
│  │ Reactions (2):               │  │
│  │  • Aspartate kinase          │  │
│  │  • Homoserine dehydrogenase  │  │
│  │                              │  │
│  │ Pathways:                    │  │
│  │  • Threonine Biosynthesis    │  │
│  └──────────────────────────────┘  │
└─────────────────────────────────────┘
```

---

# 📊 Pagination Math Breakdown

```
Given:
  Total genes = 4,290
  Per page = 50
  Current page = 5

Calculate:
  
  Step 1: Total Pages
  ────────────────────
  totalPages = ceil(4,290 / 50)
             = ceil(85.8)
             = 86 pages

  Step 2: Start Index
  ────────────────────
  startIndex = (currentPage - 1) × itemsPerPage
             = (5 - 1) × 50
             = 4 × 50
             = 200

  Step 3: End Index
  ──────────────────
  endIndex = startIndex + itemsPerPage
           = 200 + 50
           = 250

  Step 4: Slice Array
  ────────────────────
  paginatedGenes = filteredGenes.slice(200, 250)
  
  Result: Shows genes #200 through #249 (50 genes)

Pagination Controls State:
  
  Page 1 button:  Enabled (not on page 1)
  Previous:       Enabled (not on page 1)
  Current:        "Page 5 of 86"
  Next:           Enabled (not on last page)
  Last page:      Enabled (not on page 86)
```

---

# 🗂️ Data Import Method

## How JSON is Loaded

```javascript
// Method 1: Static Import (Used in the app)
// ──────────────────────────────────────────
import geneSummary from '../data/gene_summary.json';

// At build time, Vite:
// 1. Reads the JSON file
// 2. Parses it into JavaScript object
// 3. Bundles it into the app
// 4. Browser caches it

// Result: geneSummary is immediately available
console.log(geneSummary[0]);
// { Gene_Name: "aaeA", Locus_Tag: "b3241", ... }


// Method 2: Dynamic Fetch (NOT used, but possible)
// ─────────────────────────────────────────────────
const response = await fetch('/data/gene_summary.json');
const geneSummary = await response.json();

// This would require a network request
// Slower, but allows for dynamic data updates
```

## Why Static Import?

✅ Faster - No network delay  
✅ Offline capable - No server needed  
✅ Bundled - Everything in one package  
✅ Cached - Browser remembers it  
❌ Fixed data - Can't update without rebuild  

For this use case: **Static import is perfect!**

---

# 🎯 Complete Request-Response Flow

```
User Action: "I want to see genes on page 5"

Browser:
  │
  ├─ Current state: currentPage = 5
  │
  ├─ Already loaded in memory:
  │   ├─ parsedGenes (from FASTA upload)
  │   ├─ geneSummary (static import)
  │   └─ geneReactionMap (static import)
  │
  ├─ Calculate:
  │   totalPages = 86
  │   startIndex = 200
  │   endIndex = 250
  │
  ├─ Execute:
  │   paginatedGenes = filteredGenes.slice(200, 250)
  │
  └─ Render:
      React re-renders table with 50 genes

Total time: < 10 milliseconds
Network requests: 0
```

---

**See `COMPLETE_APP_DOCUMENTATION.md` for full technical details!**
