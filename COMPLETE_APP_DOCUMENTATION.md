# Complete Application Documentation
## E. coli Metabolic Analysis Platform

---

## 📋 Table of Contents
1. [Application Overview](#application-overview)
2. [Technology Stack](#technology-stack)
3. [Data Sources & Databases](#data-sources--databases)
4. [Application Architecture](#application-architecture)
5. [All Pages & Features](#all-pages--features)
6. [Data Flow](#data-flow)
7. [How Everything Works Together](#how-everything-works-together)

---

## 🎯 Application Overview

### What is This App?
A **React-based web application** for analyzing E. coli K-12 MG1655 metabolic genome data. It allows researchers to:
- Upload FASTA genome files
- View all genes with comprehensive annotations
- Explore metabolic pathways
- Analyze gene-reaction relationships
- Perform "what-if" metabolic analysis

### Primary Use Case
Researchers upload an E. coli genome sequence (FASTA format), and the app:
1. Parses all genes from the FASTA file
2. Matches them against a reference database
3. Shows comprehensive gene annotations and metabolic classifications
4. Maps genes to metabolic reactions and pathways
5. Enables what-if analysis for metabolic engineering

---

## 🛠 Technology Stack

### Frontend Framework
- **React 18** - UI library
- **React Router v6** - Page navigation
- **Context API** - Global state management

### Build Tool
- **Vite** - Fast build tool and dev server

### Styling
- **Vanilla CSS** - Custom CSS with CSS variables
- Modern, scientific UI design

### Data Format
- **JSON** - All reference data stored as JSON files
- **FASTA** - Input genome files in FASTA format

### No Backend
- **Fully client-side application**
- All data processing happens in the browser
- No server, no database server

---

## 📊 Data Sources & Databases

> **Note**: These are **static JSON files**, not actual database servers. They act as the "database" for the application.

### 1. **gene_summary.json** (Primary Gene Database)
**Location**: `app/src/data/gene_summary.json`  
**Size**: 813 KB  
**Records**: 4,290 genes  
**Source**: NCBI E. coli K-12 MG1655 Feature Table

**Structure**:
```json
{
  "Gene_Name": "thrA",
  "Locus_Tag": "b0002",
  "Product": "fused aspartate kinase/homoserine dehydrogenase 1",
  "Protein_ID": "NP_414543.1",
  "Metabolic_Class": "Metabolic enzyme"
}
```

**Contains**:
- Gene symbols (thrA, dnaA, glyA, etc.)
- Locus tags (b-numbers: b0001, b0002, etc.)
- Official NCBI product descriptions
- NCBI protein IDs (RefSeq accessions)
- Metabolic classifications

**How it's used**:
- Imported directly in components: `import geneSummary from '../data/gene_summary.json'`
- Provides gene annotations for all detected genes
- Used for gene detail pages
- Used for metabolic classification

---

### 2. **gene_reaction_map.json** (Gene-Reaction Database)
**Location**: `app/src/data/gene_reaction_map.json`  
**Size**: 1.2 MB  
**Records**: 4,753 gene-reaction associations  
**Source**: BiGG iML1515 Metabolic Model

**Structure**:
```json
{
  "Gene_Name": "thrA",
  "Locus_Tag": "b0002",
  "Reaction_ID": "ASPTA",
  "Reaction_Name": "Aspartate transaminase",
  "Pathway": "Alanine and Aspartate Metabolism",
  "GPR": "b0118 or b3236 or (thrA and b0928)"
}
```

**Contains**:
- Gene to reaction mappings
- Reaction IDs and names
- Metabolic pathway/subsystem assignments
- Gene-Protein-Reaction (GPR) rules

**How it's used**:
- Imported: `import geneReactionMap from '../data/gene_reaction_map.json'`
- Shows which reactions each gene catalyzes
- Groups genes by metabolic pathways
- Enables pathway analysis

---

### 3. **iML1515.json** (Complete Metabolic Model)
**Location**: `app/src/data/iML1515.json`  
**Size**: 3.1 MB  
**Source**: BiGG Models Database

**Contains**:
- 1,516 genes
- 2,712 reactions
- 1,877 metabolites
- Complete stoichiometry
- Gene-Protein-Reaction (GPR) rules
- Subsystem classifications

**Structure** (simplified):
```json
{
  "id": "iML1515",
  "genes": [
    {
      "id": "b0001",
      "name": "thrA",
      "annotation": {
        "uniprot": ["P00561"],
        "ncbigi": ["945803"]
      }
    }
  ],
  "reactions": [
    {
      "id": "ASPTA",
      "name": "Aspartate transaminase",
      "gene_reaction_rule": "b0118 or b3236",
      "subsystem": "Alanine and Aspartate Metabolism",
      "metabolites": {
        "asp__L_c": -1,
        "akg_c": -1,
        "glu__L_c": 1,
        "oaa_c": 1
      }
    }
  ],
  "metabolites": [...]
}
```

**How it's used**:
- Currently used for data extraction scripts
- Source for generating gene_summary.json and gene_reaction_map.json
- Available for future advanced features

---

### 4. **GCF_000005845.2_ASM584v2_feature_table.txt** (NCBI Reference)
**Location**: `app/src/data/GCF_000005845.2_ASM584v2_feature_table.txt`  
**Size**: 1.4 MB  
**Source**: NCBI E. coli K-12 MG1655 Genome Assembly

**Format**: Tab-separated values

**How it's used**:
- Used by extraction scripts to generate gene_summary.json
- Provides official NCBI gene product descriptions
- Not directly loaded by the app at runtime

---

## 🏗 Application Architecture

### File Structure
```
synbio/
├── app/                          # React application
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── FileUpload.jsx   # FASTA file uploader
│   │   │   └── Navigation.jsx   # Top navigation bar
│   │   ├── context/             # State management
│   │   │   └── GenomeContext.jsx # Global genome state
│   │   ├── data/                # JSON "databases"
│   │   │   ├── gene_summary.json (4,290 genes)
│   │   │   ├── gene_reaction_map.json (4,753 mappings)
│   │   │   ├── iML1515.json (complete model)
│   │   │   └── GCF_*.txt (NCBI reference)
│   │   ├── pages/               # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── Genes.jsx
│   │   │   ├── GeneDetail.jsx
│   │   │   ├── Pathways.jsx
│   │   │   └── WhatIf.jsx
│   │   ├── utils/               # Helper functions
│   │   │   ├── fastaParser.js
│   │   │   └── metabolicClassifier.js
│   │   ├── App.jsx              # Main app component
│   │   ├── index.css            # Global styles
│   │   └── main.jsx             # Entry point
│   └── package.json
└── (documentation files)
```

---

## 📄 All Pages & Features

### 1. **Home Page** (`/`)
**Component**: `app/src/pages/Home.jsx`

**Features**:
- Welcome screen
- File upload interface
- Instructions for uploading FASTA files
- Navigation to other sections

**Data Used**: None (just UI)

**User Flow**:
1. User lands on home page
2. Clicks "Upload FASTA File"
3. Selects E. coli genome file
4. File is parsed and stored in context
5. Redirected to Genes page

---

### 2. **Genes Page** (`/genes`)
**Component**: `app/src/pages/Genes.jsx`

**Features**:
- **Displays all detected genes** from uploaded FASTA
- **Gene annotations** from NCBI reference data
- **Search functionality** (by gene name, locus tag, or product)
- **Filter by classification**:
  - All genes
  - Metabolic enzymes
  - Metabolic-associated
  - Non-metabolic
  - Unannotated
- **Pagination** (50 genes per page)
- **Horizontal scrolling** for wide tables
- **Statistics dashboard**
- **View Details** button for each gene

**Data Flow**:
```
1. Get parsed genes from GenomeContext
   ↓
2. Load gene_summary.json (4,290 reference genes)
   ↓
3. For each FASTA gene:
   - Try to find matching annotation
   - Apply metabolic classification
   - Join together
   ↓
4. Apply search filter
   ↓
5. Apply classification filter
   ↓
6. Paginate (50 per page)
   ↓
7. Render table
```

**Database Queries (in-memory)**:
- **Primary**: `gene_summary.json` - lookup by Gene_Name
- **Filter**: Client-side JavaScript filter
- **Pagination**: JavaScript slice(startIndex, endIndex)

**How Pagination Works**:
```javascript
// Calculate total pages
const totalPages = Math.ceil(filteredGenes.length / itemsPerPage);

// Calculate current page slice
const startIndex = (currentPage - 1) * itemsPerPage; // e.g., page 2: (2-1)*50 = 50
const endIndex = startIndex + itemsPerPage;          // 50 + 50 = 100

// Get genes for current page
const paginatedGenes = filteredGenes.slice(startIndex, endIndex);
// Shows genes 50-100 for page 2
```

**Statistics Displayed**:
- Total genes from FASTA
- Annotated genes
- Metabolic enzymes count
- Metabolic-associated count
- Non-metabolic count
- Unannotated count

---

### 3. **Gene Detail Page** (`/genes/:geneName`)
**Component**: `app/src/pages/GeneDetail.jsx`

**Features**:
- Detailed information about a specific gene
- All reactions catalyzed by the gene
- Pathways the gene participates in
- Gene annotations and classifications

**Data Flow**:
```
1. Get geneName from URL parameter
   ↓
2. Load gene_summary.json → Find gene details
   ↓
3. Load gene_reaction_map.json → Find all reactions
   ↓
4. Group reactions by pathway
   ↓
5. Display comprehensive gene information
```

**Database Queries**:
- `gene_summary.json` - find by Gene_Name
- `gene_reaction_map.json` - filter by Gene_Name

**Example**:
For gene `thrA`:
- Shows: Product, Locus Tag, Protein ID, Classification
- Lists all reactions it catalyzes
- Shows which pathways it's involved in

---

### 4. **Pathways Page** (`/pathways`)
**Component**: `app/src/pages/Pathways.jsx`

**Features**:
- Lists all metabolic pathways
- Shows genes involved in each pathway
- Filter genes by classification
- Expandable/collapsible pathway sections

**Data Flow**:
```
1. Get parsed genes from GenomeContext
   ↓
2. Load gene_summary.json → Get annotations
   ↓
3. Load gene_reaction_map.json → Get pathway info
   ↓
4. Group genes by pathway
   ↓ 
5. For each pathway:
   - List all genes
   - Count metabolic vs non-metabolic
   - Show reaction details
   ↓
6. Render expandable pathway cards
```

**Database Queries**:
- `gene_summary.json` - gene annotations
- `gene_reaction_map.json` - pathway grouping

**How Grouping Works**:
```javascript
// Group reactions by pathway
const pathwayMap = new Map();

geneReactionMap.forEach(entry => {
  const pathway = entry.Pathway;
  if (!pathwayMap.has(pathway)) {
    pathwayMap.set(pathway, []);
  }
  pathwayMap.get(pathway).push(entry);
});

// Result: 40 pathways with their genes
```

**Pathway Examples**:
- Glycolysis/Gluconeogenesis
- Citric Acid Cycle
- Amino Acid Metabolism
- Nucleotide Biosynthesis
- etc. (40 total)

---

### 5. **What-If Analysis Page** (`/whatif`)
**Component**: `app/src/pages/WhatIf.jsx`

**Features**:
- Hypothetical gene knockout analysis
- Select genes to "knock out"
- See which reactions would be affected
- See which pathways would be impacted

**Data Flow**:
```
1. Load all genes from uploaded FASTA
   ↓
2. User selects genes to knock out
   ↓
3. Query gene_reaction_map.json
   ↓
4. Find all reactions that require knocked-out genes
   ↓
5. Analyze GPR rules (Gene-Protein-Reaction)
   ↓
6. Determine if reaction is blocked or has alternatives
   ↓
7. Show impacted pathways
```

**Database Queries**:
- `gene_reaction_map.json` - find reactions for knockout genes
- Analyze GPR rules (e.g., "geneA or geneB" vs "geneA and geneB")

**Example Analysis**:
If you knock out `thrA`:
- Finds all reactions with GPR containing `thrA`
- Checks if alternative genes exist (OR logic)
- Reports which pathways are affected

---

## 🔄 Data Flow

### 1. **Application Startup**
```
User opens browser → localhost:5173
   ↓
React loads main.jsx
   ↓
GenomeContext provider wraps application
   ↓
App.jsx loads with routing
   ↓
Home page rendered (no data loaded yet)
```

---

### 2. **File Upload Flow**
```
User selects FASTA file
   ↓
FileUpload component reads file (FileReader API)
   ↓
fastaParser.js processes the file:
   - Splits by ">" markers
   - Extracts gene names from headers
   - Counts sequence lengths
   - Creates gene objects
   ↓
Parsed genes stored in GenomeContext state
   ↓
User navigated to /genes page
```

**Parser Details**:
```javascript
// FASTA format:
>b0001 thrA description
ATGCTAGCTAGCTA...
>b0002 dnaA description
GCTAGCTAGCTAG...

// Parsed into:
[
  {
    fasta_id: "b0001",
    gene_name: "thrA",
    length: 2463
  },
  {
    fasta_id: "b0002", 
    gene_name: "dnaA",
    length: 1422
  }
]
```

---

### 3. **Genes Page Data Flow**

#### Step 1: Load Parsed Genes
```javascript
const { parsedGenes } = useGenome(); // From context
// Example: 4290 genes from FASTA
```

#### Step 2: Import Reference Data
```javascript
import geneSummary from '../data/gene_summary.json';
// Loads 4,290 reference genes into memory
```

#### Step 3: LEFT JOIN Operation
```javascript
const detectedGenes = parsedGenes.map(fastaGene => {
  // Try to find annotation
  const annotation = geneSummary.find(
    ref => ref.Gene_Name === fastaGene.gene_name
  );
  
  if (annotation) {
    // MATCH FOUND - Use NCBI data
    return {
      Gene_Name: fastaGene.gene_name,
      Locus_Tag: annotation.Locus_Tag,
      Product: annotation.Product,
      Protein_ID: annotation.Protein_ID,
      Metabolic_Class: classifyGene(annotation.Product),
      Length: fastaGene.length,
      HasAnnotation: true
    };
  } else {
    // NO MATCH - Gene exists in FASTA but not in reference
    return {
      Gene_Name: fastaGene.gene_name,
      Locus_Tag: fastaGene.fasta_id,
      Product: 'Unknown (No annotation available)',
      Protein_ID: '-',
      Metabolic_Class: 'Unannotated',
      Length: fastaGene.length,
      HasAnnotation: false
    };
  }
});
```

#### Step 4: Apply Filters
```javascript
const filteredGenes = detectedGenes.filter(gene => {
  // Search filter
  const matchesSearch = 
    gene.Gene_Name.includes(searchTerm) ||
    gene.Product.includes(searchTerm) ||
    gene.Locus_Tag.includes(searchTerm);
  
  // Classification filter
  const matchesClass = 
    filterClass === 'all' || 
    gene.Metabolic_Class === filterClass;
  
  return matchesSearch && matchesClass;
});
```

#### Step 5: Paginate
```javascript
const itemsPerPage = 50;
const currentPage = 1; // or user selection

const totalPages = Math.ceil(filteredGenes.length / 50);
// If 4290 genes: 4290 / 50 = 85.8 → 86 pages

const startIndex = (currentPage - 1) * itemsPerPage;
// Page 1: (1-1) * 50 = 0
// Page 2: (2-1) * 50 = 50
// Page 3: (3-1) * 50 = 100

const endIndex = startIndex + itemsPerPage;
// Page 1: 0 + 50 = 50
// Page 2: 50 + 50 = 100

const paginatedGenes = filteredGenes.slice(startIndex, endIndex);
// Page 1: genes[0:50]
// Page 2: genes[50:100]
```

#### Step 6: Render Table
```javascript
paginatedGenes.map(gene => (
  <tr>
    <td>{gene.Gene_Name}</td>
    <td>{gene.Locus_Tag}</td>
    <td>{gene.Product}</td>
    <td>{gene.Metabolic_Class}</td>
    <td>{gene.Length}</td>
    <td><button>View Details</button></td>
  </tr>
))
```

---

### 4. **Pathways Page Data Flow**

```
Get parsed genes from context
   ↓
Load gene_summary.json
   ↓
Load gene_reaction_map.json
   ↓
For each parsed gene:
   → Find in gene_summary
   → Find all reactions in gene_reaction_map
   → Extract pathway information
   ↓
Group by pathway:
   Pathway 1: [gene1, gene2, gene3]
   Pathway 2: [gene4, gene5]
   ...
   ↓
For each pathway:
   → Count genes
   → Classify genes (metabolic/non-metabolic)
   → List reactions
   ↓
Render expandable cards
```

---

## 🧩 How Everything Works Together

### Complete User Journey

#### 1. **User Opens App**
- Lands on Home page
- No data loaded yet
- Just UI components

#### 2. **User Uploads FASTA File**
```
File selected
   ↓
Browser reads file (stays in memory, not sent anywhere)
   ↓
FASTA parser extracts genes:
   - Reads sequence headers
   - Extracts gene names (b0001, b0002, etc.)
   - Counts base pairs
   ↓
Creates array of gene objects
   ↓
Stores in React Context (global state)
   ↓
All pages can now access parsedGenes
```

#### 3. **Genes Page Loads**
```
Component mounts
   ↓
Imports gene_summary.json (happens once, cached)
   ↓
Gets parsedGenes from context
   ↓
Performs LEFT JOIN:
   - For each FASTA gene
   - Try to find in gene_summary.json
   - If found: use NCBI annotation
   - If not found: mark as unannotated
   ↓
Result: Array of all genes with annotations
   ↓
Apply metabolic classification to each gene
   ↓
User can:
   - Search genes
   - Filter by classification
   - Navigate pages
   - Click "View Details"
```

#### 4. **Gene Detail Page**
```
User clicks "View Details" for thrA
   ↓
Navigate to /genes/thrA
   ↓
Component extracts "thrA" from URL
   ↓
Loads gene_summary.json → Find thrA details
   ↓
Loads gene_reaction_map.json → Find all reactions
   ↓
Filters reactions where Gene_Name === 'thrA'
   ↓
Groups reactions by pathway
   ↓
Displays:
   - Gene info (product, classification)
   - All reactions it catalyzes
   - Pathways it participates in
```

#### 5. **Pathways Page**
```
Component mounts
   ↓
Gets parsedGenes from context
   ↓
Loads gene_summary.json
   ↓
Loads gene_reaction_map.json
   ↓
Matches genes to reactions to pathways
   ↓
Groups everything by pathway name
   ↓
Creates pathway cards showing:
   - Pathway name
   - Gene count
   - Metabolic classification breakdown
   - Reaction list
```

#### 6. **What-If Analysis**
```
User selects genes to knock out
   ↓
App queries gene_reaction_map.json
   ↓
Finds all reactions involving those genes
   ↓
Analyzes GPR rules:
   - "geneA or geneB" → still works if only knock out one
   - "geneA and geneB" → blocked if knock out either
   - "geneA" → blocked
   ↓
Determines impacted reactions
   ↓
Shows affected pathways
```

---

## 🗂 Data Storage Summary

| Data File | Size | Records | Purpose |
|-----------|------|---------|---------|
| **gene_summary.json** | 813 KB | 4,290 genes | Gene annotations, products, classifications |
| **gene_reaction_map.json** | 1.2 MB | 4,753 mappings | Gene-to-reaction-to-pathway associations |
| **iML1515.json** | 3.1 MB | Full model | Complete metabolic model (used for extraction) |
| **NCBI feature table** | 1.4 MB | Reference | Source for product descriptions |

**Total reference data: ~6.5 MB** (all loaded client-side)

---

## ⚡ Performance Notes

### How Data is Loaded

#### Static Imports (Loaded Once)
```javascript
import geneSummary from '../data/gene_summary.json';
import geneReactionMap from '../data/gene_reaction_map.json';
```
- Loaded at build time
- Bundled into JavaScript
- Cached by browser
- **No network requests** (everything is local)

#### Context State (In-Memory)
```javascript
const [parsedGenes, setParsedGenes] = useState([]);
```
- User's uploaded FASTA data
- Stored in React state
- Persists across page navigation
- Lost on page refresh

### Why It's Fast
1. **No backend calls** - everything is client-side
2. **JSON parsing** - native JavaScript, very fast
3. **In-memory operations** - no disk I/O
4. **Pagination** - only renders 50 genes at a time
5. **React optimizations** - useMemo hooks prevent re-computation

---

## 🔍 Search & Filter Implementation

### Search (Text Matching)
```javascript
const matchesSearch = 
  gene.Gene_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  gene.Product.toLowerCase().includes(searchTerm.toLowerCase()) ||
  gene.Locus_Tag.toLowerCase().includes(searchTerm.toLowerCase());
```
- Case-insensitive
- Searches across 3 fields
- JavaScript `.includes()` method
- Happens in real-time

### Classification Filter
```javascript
const matchesClass = 
  filterClass === 'all' || 
  gene.Metabolic_Class === filterClass;
```
- Exact match on classification
- Options: all, Metabolic enzyme, Metabolic-associated, Non-metabolic, Unannotated

### Combined Filter
```javascript
return matchesSearch && matchesClass; // Both must be true
```

---

## 📊 Classification System

**File**: `app/src/utils/metabolicClassifier.js`

### How Genes are Classified

```javascript
function classifyGene(productDescription) {
  const product = productDescription.toLowerCase();
  
  // Tier 1: Direct Metabolic Enzymes
  if (METABOLIC_KEYWORDS.some(keyword => product.includes(keyword))) {
    return 'Metabolic enzyme';
  }
  
  // Tier 2: Metabolic-Associated
  if (ASSOCIATED_KEYWORDS.some(keyword => product.includes(keyword))) {
    return 'Metabolic-associated';
  }
  
  // Tier 3: Non-Metabolic
  return 'Non-metabolic';
}
```

### Keywords

**Metabolic Enzymes** (direct catalytic):
- dehydrogenase, kinase, synthase, transferase
- reductase, oxidase, isomerase, ligase
- hydrolase, carboxylase, mutase

**Metabolic-Associated** (supportive):
- transporter, permease, carrier, channel
- binding protein, regulator

**Non-Metabolic** (default):
- Everything else: structural, regulatory, etc.

---

## 🎨 UI Components

### Reusable Components

#### FileUpload.jsx
- Drag-and-drop FASTA upload
- File validation
- Parsing trigger
- Context state update

#### Navigation.jsx
- Top navigation bar
- Links to all pages
- Upload button
- Active page highlighting

---

## 🚀 Running the App

### Development
```bash
cd app
npm run dev
```
- Starts Vite dev server
- Runs on http://localhost:5173
- Hot module replacement (HMR)
- Instant updates on file save

### Build for Production
```bash
npm run build
```
- Creates optimized production bundle
- Output: `app/dist/`
- Minified, tree-shaken, optimized

---

## 📝 Summary

### What This App Does
1. **Accepts** E. coli genome FASTA files
2. **Parses** genes from the sequence
3. **Annotates** genes using NCBI reference data
4. **Classifies** genes metabolically
5. **Maps** genes to reactions and pathways
6. **Enables** analysis and exploration

### Data Sources
- **4,290 genes** from NCBI
- **4,753 gene-reaction associations** from iML1515
- **40 metabolic pathways**
- **Complete E. coli K-12 MG1655 coverage**

### How It Fetches Data
- **No fetching** - all data is bundled
- Static JSON imports
- Client-side processing only
- No backend, no API calls

### Pages
1. **Home** - Upload interface
2. **Genes** - Browse all genes (paginated, searchable)
3. **Gene Detail** - Individual gene info
4. **Pathways** - Metabolic pathway browser
5. **What-If** - Knockout analysis

### Performance
- Fast: All client-side
- Scalable: Pagination for large datasets
- Efficient: React optimizations
- Responsive: Modern UI

---

## 🎯 Key Takeaways

1. **Fully Client-Side**: No backend server, everything runs in the browser
2. **Static Data**: JSON files act as the "database"
3. **Smart Joining**: FASTA genes + NCBI annotations + iML1515 reactions
4. **Real-Time Analysis**: All filtering, searching, and classification happens instantly
5. **Research-Grade Data**: Official NCBI and BiGG model data
6. **Modern Stack**: React + Vite for fast development

---

**Last Updated**: February 8, 2026  
**Version**: 1.0  
**Data Version**: NCBI E. coli K-12 MG1655 + BiGG iML1515
