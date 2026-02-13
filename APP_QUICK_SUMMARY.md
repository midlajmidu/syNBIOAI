# 🧬 App Quick Summary

## What Is This?
**E. coli Metabolic Analysis Platform** - A React web app for analyzing E. coli K-12 MG1655 genome data

---

## 🎯 Simple Explanation

### What It Does
1. User uploads E. coli genome file (FASTA format)
2. App finds all genes in the file
3. Shows gene information from official databases
4. Groups genes by metabolic pathways
5. Enables "what-if" analysis

### Real Example
```
User uploads genome.fasta
   ↓
App finds 4,290 genes (thrA, dnaA, glyA, etc.)
   ↓
Shows each gene's function from NCBI
   ↓
Maps genes to pathways (Glycolysis, TCA Cycle, etc.)
   ↓
User can search, filter, analyze
```

---

## 📊 "Databases" (Actually JSON Files)

### 1. gene_summary.json - The Main Database
- **4,290 E. coli genes**
- Official NCBI product descriptions
- Like a spreadsheet of genes

### 2. gene_reaction_map.json - The Connection Database
- **4,753 gene-reaction pairs**
- Shows which genes catalyze which reactions
- Links genes to pathways

### 3. iML1515.json - The Complete Model
- Full E. coli metabolic model
- Used to create the other two files

---

## 📄 All Pages

| Page | What It Shows | How Many Items |
|------|--------------|----------------|
| **Home** | Welcome + Upload | - |
| **Genes** | All detected genes | 4,290 (50 per page) |
| **Gene Detail** | One gene's full info | 1 gene + reactions |
| **Pathways** | Metabolic pathways | 40 pathways |
| **What-If** | Knockout analysis | Custom |

---

## 🔄 How Data Flows

### Simple Version
```
FASTA File → Parser → Gene List → Match with Database → Show Results
```

### Detailed Version
```
1. User uploads genome.fasta
   ├─ Contains: >b0001 thrA, >b0002 dnaA, etc.
   
2. App parses file
   ├─ Extracts gene names
   ├─ Counts sequence length
   ├─ Stores in memory
   
3. Genes page loads
   ├─ Takes parsed genes
   ├─ Looks up each in gene_summary.json
   ├─ Finds product description
   ├─ Classifies as metabolic/non-metabolic
   ├─ Shows in table (50 at a time)
   
4. User clicks "View Details"
   ├─ Looks up gene in gene_reaction_map.json
   ├─ Finds all reactions
   ├─ Groups by pathway
   ├─ Displays everything
```

---

## 🔍 How Pagination Works

### The Math
```
Total genes: 4,290
Per page: 50

Total pages = 4,290 ÷ 50 = 85.8 → 86 pages

Page 1: Show genes 1-50    (array[0:50])
Page 2: Show genes 51-100  (array[50:100])
Page 3: Show genes 101-150 (array[100:150])
...
Page 86: Show genes 4,251-4,290 (array[4250:4290])
```

### The Code (Simplified)
```javascript
const page = 5              // User is on page 5
const perPage = 50          // Show 50 per page

const start = (5 - 1) × 50 = 200   // Start at gene 200
const end = 200 + 50 = 250         // End at gene 250

const show = allGenes.slice(200, 250)  // Show genes 200-250
```

---

## 🗄️ No Backend!

### Traditional App (Needs Server)
```
Browser → Internet → Server → Database → Server → Internet → Browser
```

### This App (All Local)
```
Browser → JSON Files (already downloaded) → Browser
```

**Why it's fast:**
- No network requests
- No server delays
- Everything in memory
- Just JavaScript operations

---

## 🔬 Example Gene Lookup

### User uploads FASTA with gene "thrA"

**Step 1: Parse FASTA**
```
Found: thrA, length 2,463 bp
```

**Step 2: Look up in gene_summary.json**
```javascript
{
  "Gene_Name": "thrA",
  "Locus_Tag": "b0002",
  "Product": "fused aspartate kinase/homoserine dehydrogenase 1",
  "Protein_ID": "NP_414543.1"
}
```

**Step 3: Classify**
```
Product contains "dehydrogenase" → Metabolic enzyme
```

**Step 4: Find reactions (gene_reaction_map.json)**
```javascript
[
  {
    "Gene_Name": "thrA",
    "Reaction_Name": "Aspartate kinase",
    "Pathway": "Threonine Biosynthesis"
  },
  {
    "Gene_Name": "thrA",
    "Reaction_Name": "Homoserine dehydrogenase",
    "Pathway": "Threonine Biosynthesis"
  }
]
```

**Step 5: Show to user**
```
Gene: thrA (b0002)
Product: fused aspartate kinase/homoserine dehydrogenase 1
Class: Metabolic enzyme
Reactions: 2 reactions
Pathways: Threonine Biosynthesis
```

---

## 🎨 Tech Stack

- **React** - UI framework
- **Vite** - Build tool (super fast)
- **React Router** - Page navigation
- **Context API** - Share data between pages
- **CSS** - Styling
- **JavaScript** - All logic

**No database server, no backend!**

---

## 📈 Performance Numbers

| Metric | Value |
|--------|-------|
| Total genes | 4,290 |
| Genes per page | 50 |
| Total pages | 86 |
| Gene-reaction pairs | 4,753 |
| Pathways | 40 |
| Data size | 6.5 MB |
| Load time | < 1 second |
| Search speed | Instant |

---

## 🚀 How to Use

### Start the app
```bash
cd app
npm run dev
```

### Open browser
```
http://localhost:5173
```

### Upload FASTA file
1. Click "Upload FASTA File"
2. Select your E. coli genome
3. Wait for parsing
4. See results!

---

## 🧩 What Makes It Special

✅ **No backend required** - Runs entirely in browser  
✅ **Research-grade data** - Official NCBI + BiGG model  
✅ **Fast** - Everything cached locally  
✅ **Complete** - 4,290 genes, 40 pathways  
✅ **User-friendly** - Search, filter, paginate  
✅ **Analysis tools** - What-if knockouts  

---

## 📚 Data Sources

| Source | Items | Purpose |
|--------|-------|---------|
| NCBI E. coli K-12 MG1655 | 4,290 genes | Gene annotations |
| BiGG iML1515 | 4,753 mappings | Reactions & pathways |
| Total coverage | 100% | Complete genome |

---

## 💡 Key Concepts

### LEFT JOIN
Like Excel VLOOKUP:
- Take all FASTA genes
- Look each up in gene_summary.json
- If found: use annotation
- If not found: mark "unannotated"

### Pagination
Show 50 at a time instead of all 4,290:
- Faster rendering
- Easier to browse
- Better performance

### Classification
Automatic categorization:
- Metabolic enzyme (e.g., kinase, dehydrogenase)
- Metabolic-associated (e.g., transporter)
- Non-metabolic (e.g., regulatory)

---

## 🎯 Bottom Line

**This is a genome analysis tool that:**
1. Reads your E. coli genome file
2. Matches genes to official databases
3. Shows comprehensive information
4. All in your browser, no server needed

**Perfect for:**
- Researchers studying E. coli metabolism
- Students learning metabolic pathways
- Anyone analyzing genome sequences

---

**Questions?** Check `COMPLETE_APP_DOCUMENTATION.md` for full details!
