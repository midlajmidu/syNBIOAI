# Quick Start Guide - Gene-Centric Metabolic Reasoning Platform

## 🚀 Getting Started in 3 Steps

### 1. Start the Application

```bash
cd app
npm run dev
```

Open your browser to: **http://localhost:5173**

---

### 2. Upload a FASTA File

**Option A**: Use the provided sample file
- Drag and drop `sample_ecoli_cds.fasta` onto the upload area
- OR click the upload area and select the file

**Option B**: Use your own E. coli K-12 MG1655 CDS FASTA
- Ensure headers contain gene names (e.g., `>b0001 thrA`)
- Supported formats: `.fasta`, `.fna`, `.fa`, `.txt`

---

### 3. Explore the Data

Once uploaded, you'll see:
- **File Summary**: Number of genes detected
- **Navigation Options**: Access to all analysis pages

---

## 📖 Feature Guide

### 🧬 Genes Page

**Purpose**: View all detected genes with their annotations

**Features**:
- **Search**: Type gene name, locus tag, or product description
- **Filter**: Show all, metabolic only, or non-metabolic only
- **View Details**: Click "View Details →" for any gene

**What you'll see**:
- Gene Name (e.g., `thrA`, `pykF`)
- Locus Tag (e.g., `b0001`, `b1676`)
- Product (enzyme name)
- Classification badge (Metabolic / Non-metabolic)

---

### 🔬 Gene Detail Page

**Purpose**: Deep dive into a specific gene

**Information displayed**:
1. **Gene Header**: Name, Locus Tag, Protein ID
2. **Annotation**: Product description and classification
3. **Metabolic Reactions**: 
   - Reaction IDs (BiGG format)
   - Reaction names
   - Associated pathways
   - GPR rules showing gene logic
4. **Pathways**: All pathways this gene contributes to

**Example**: View `thrA`
- Product: Bifunctional aspartokinase/homoserine dehydrogenase 1
- Reactions: ASPTA, HSERTA, ASPK
- Pathways: Alanine and Aspartate Metabolism, Glycine and Serine Metabolism, Threonine and Lysine Metabolism

---

### 🧪 Pathways Page

**Purpose**: System-wide view of metabolic coverage

**What you'll see**:
- All pathways represented in your genome
- Number of genes per pathway
- Number of reactions per pathway
- Gene badges showing which genes contribute

**Top pathways** (with sample data):
- Pentose Phosphate Pathway (9 genes)
- Glycolysis/Gluconeogenesis (6 genes)
- Glutamate Metabolism (5 genes)

---

### 🤔 What-If Analysis Page

**Purpose**: Qualitative reasoning about gene perturbations

**How to use**:
1. Select a metabolic gene from dropdown
2. Choose perturbation:
   - **Increase Expression**: Upregulation
   - **Decrease Expression**: Downregulation/Knockout
3. Click "Generate Reasoning"

**What you'll get**:
- Which reactions are directly affected
- Which pathways are involved
- Qualitative metabolic effects
- GPR logic considerations (isozymes, complexes)

**Important**: This is **qualitative reasoning only** - no flux simulation or quantitative prediction.

**Example**: Decrease `pykF` (Pyruvate kinase)
- Affects: PYK reaction in Glycolysis
- Note: Alternative gene `pykA` may buffer the effect
- Impact: Could reduce pyruvate production

---

## 🎯 Sample Data Overview

The included `sample_ecoli_cds.fasta` contains **30 genes**:

### Central Metabolism
- **Glycolysis**: `pykF`, `pykA`, `pfkA`, `pfkB`, `pgi`
- **Pentose Phosphate**: `zwf`, `pgl`, `gnd`, `rpe`, `rpiA`, `tktA`, `tktB`, `talA`, `talB`
- **TCA Cycle**: `aceE`, `aceF`, `lpd`

### Amino Acid Metabolism
- **Threonine**: `thrA`, `thrB`, `thrC`
- **Glycine/Serine**: `glyA`
- **Glutamate**: `gdhA`, `glnA`, `gltB`, `gltD`
- **Branched-chain**: `ilvE`, `ilvC`, `ilvD`

### Other
- `yaaA`, `mog` (non-metabolic)

---

## 💡 Tips for Best Results

### File Format
- Use CDS (coding sequence) FASTA files
- Headers should contain gene names
- Common formats work:
  - `>b0001 thrA`
  - `>lcl|..._cds_... [gene=thrA]`

### Expected Results
- **~30 genes** in sample file
- **~27 metabolic enzymes** detected
- **~30 reactions** mapped
- **~10 pathways** covered

### Navigation
- Navigation links are **disabled** until you upload a file
- Use the **Back** buttons to navigate
- Header always shows organism and data source

---

## 🔍 Understanding the Results

### Gene Classifications

**Metabolic enzyme** (Purple badge):
- Contains enzyme keywords (kinase, dehydrogenase, synthase, etc.)
- Participates in metabolic reactions
- Example: `thrA`, `pykF`, `glyA`

**Non-metabolic** (Gray badge):
- Regulatory, structural, or other functions
- May not have metabolic reactions
- Example: `yaaA`

### GPR Rules

Gene-Protein-Reaction rules show gene logic:
- `thrA` - Single gene required
- `pykA or pykF` - Alternative genes (isozymes)
- `aceE and aceF and lpd` - Complex formation (all required)

### Pathway Representation

A pathway is "represented" when:
- At least one gene from that pathway is present
- The gene encodes an enzyme for a reaction in that pathway
- Data comes from BiGG iML1515 subsystem classifications

---

## ⚠️ Important Notes

### What This Tool IS:
✅ A gene-to-pathway exploration system  
✅ Reference-based annotation tool  
✅ Qualitative reasoning platform  

### What This Tool IS NOT:
❌ A flux balance analysis (FBA) tool  
❌ A quantitative simulator  
❌ A gene function predictor  
❌ A pathway discovery tool  

### Data Sources:
- **NCBI**: Gene annotations
- **BiGG iML1515**: Metabolic model for E. coli K-12 MG1655
- **No AI inference** of biology

---

## 🐛 Troubleshooting

### "No genes found"
- Check FASTA format
- Ensure headers contain gene names
- Make sure it's E. coli K-12 MG1655 data

### "Gene not in reference data"
- Gene may not be in our sample dataset (30 genes)
- For full genome, you'd need complete `gene_summary.json`

### Navigation disabled
- You need to upload a FASTA file first
- Click "Home" and upload a file

### No pathways shown
- Your genes may be primarily non-metabolic
- Check the Genes page to see metabolic classification

---

## 📚 Further Reading

- BiGG Models: http://bigg.ucsd.edu/
- iML1515 Model: http://bigg.ucsd.edu/models/iML1515
- E. coli K-12 MG1655: NCBI GenBank U00096

---

## 🎓 Educational Use

This platform is ideal for:
- Teaching metabolic modeling concepts
- Demonstrating gene-reaction-pathway relationships
- Understanding GPR logic
- Learning about E. coli metabolism
- Exploring bioinformatics tools

---

**Ready to explore? Start at http://localhost:5173** 🚀
