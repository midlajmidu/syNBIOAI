# Gene-Centric Metabolic Reasoning Platform

**E. coli K-12 MG1655 Expo Demo**

A scientifically accurate, expo-ready web application for metabolic and synthetic biology researchers. This platform demonstrates gene-centric reasoning: how genes (from FASTA) map to metabolic reactions and pathways using curated reference models.

---

## 🔷 Project Overview

This is **NOT**:
- ❌ A prediction tool
- ❌ A simulation engine
- ❌ An AI inference system

This **IS**:
- ✅ A reasoning & exploration system
- ✅ A gene-to-pathway mapping platform
- ✅ A reference-based metabolic analysis tool

---

## 🧬 Scientific Foundation

### Fixed Assumptions

- **Organism**: *Escherichia coli* K-12 MG1655
- **Biology**: Precomputed offline using NCBI + BiGG curated data
- **Input**: User uploads ONLY a FASTA (CDS) file
- **Processing**: FASTA is parsed client-side for gene presence detection
- **Analysis**: Gene function and metabolism come from reference tables, NOT from FASTA inference

### Data Sources

1. **NCBI**: Gene annotations (Gene names, Locus tags, Products, Protein IDs)
2. **BiGG iML1515**: Genome-scale metabolic model (Reactions, Pathways, GPR rules)

---

## 🧪 Architecture

### Pipeline

```
User uploads FASTA
       ↓
Client parses gene IDs
       ↓
App matches genes to preloaded NCBI annotation tables
       ↓
App links genes to reactions and pathways using BiGG model
       ↓
User explores genes, reactions, pathways, and reasoning
```

### Components

1. **Python Preprocessing Scripts** (`/scripts`)
   - `parse_fasta.py` - Extract gene presence from FASTA
   - `parse_ncbi_xml.py` - Extract gene annotations from NCBI GenBank XML
   - `classify_metabolic.py` - Classify genes as metabolic/non-metabolic
   - `map_reactions.py` - Map genes to reactions using BiGG iML1515

2. **Precomputed Reference Data** (`/app/src/data`)
   - `gene_summary.json` - Gene annotations and classifications
   - `gene_reaction_map.json` - Gene-to-reaction-to-pathway mappings

3. **React Frontend** (`/app`)
   - **Home**: FASTA upload and parsing
   - **Genes**: List view with search and filtering
   - **Gene Detail**: Detailed gene information with reactions and pathways
   - **Pathways**: Pathway-centric view with gene aggregation
   - **What-If**: Qualitative reasoning about gene perturbations

---

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm
- Python 3.8+ (for preprocessing scripts, optional)

### Installation

1. **Navigate to the app directory**:
   ```bash
   cd app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** to the URL shown (typically `http://localhost:5173`)

### Testing

Use the provided sample FASTA file:
```
sample_ecoli_cds.fasta
```

This file contains 30 E. coli genes including genes from glycolysis, pentose phosphate pathway, amino acid biosynthesis, and citric acid cycle.

---

## 📖 Usage Guide

### 1. Upload FASTA

- Click or drag-and-drop a CDS FASTA file on the home page
- The app will parse gene names from FASTA headers
- Supported formats:
  - `>b0001 thrA`
  - `>lcl|NC_000913.3_cds_NP_414542.1_1 [gene=thrA]`

### 2. Explore Genes

- View all detected genes with their annotations
- Search by gene name, locus tag, or product
- Filter by metabolic classification
- Click any gene to view detailed information

### 3. View Pathways

- See metabolic pathways represented in your genome
- Pathways are aggregated from gene-reaction associations
- Each pathway card shows:
  - Number of genes involved
  - Number of reactions covered
  - List of contributing genes

### 4. What-If Analysis

- Select a metabolic gene
- Choose upregulation or downregulation
- Get qualitative reasoning about:
  - Affected reactions
  - Involved pathways
  - Potential metabolic effects
  - GPR logic considerations

---

## ⚠️ Scientific Constraints

This platform strictly adheres to the following principles:

- **DO NOT** infer metabolism from FASTA sequences
- **DO NOT** guess pathway participation
- **DO NOT** simulate metabolic flux
- **DO NOT** overclaim AI predictions

All biological information comes from curated reference databases (NCBI + BiGG iML1515).

---

## 🎨 Design Philosophy

- **Academic**: Clean, professional, trustworthy design
- **Clarity**: Clear explanatory text throughout
- **Accuracy**: Scientific precision in all claims
- **Transparency**: Explicit about what the tool does and doesn't do

---

## 🧪 Python Preprocessing (Optional)

The `scripts/` directory contains Python scripts that demonstrate the scientific workflow:

1. **Install dependencies**:
   ```bash
   pip install biopython pandas
   ```

2. **Run scripts** (requires source data files):
   ```bash
   python scripts/parse_fasta.py
   python scripts/parse_ncbi_xml.py
   python scripts/classify_metabolic.py
   python scripts/map_reactions.py
   ```

These scripts are for reference and offline preprocessing. The web app uses precomputed JSON files.

---

## 📚 References

- **BiGG Models**: http://bigg.ucsd.edu/
- **iML1515**: Monk et al. (2017). "iML1515, a knowledgebase that computes Escherichia coli traits"
- **NCBI**: https://www.ncbi.nlm.nih.gov/
- **E. coli K-12 MG1655**: GenBank accession U00096

---

## 🔧 Technology Stack

- **Frontend**: React 18, Vite
- **Routing**: React Router v6
- **State Management**: React Context API
- **Styling**: Vanilla CSS with modern design system
- **Parsing**: Client-side FASTA parsing (no backend)

---

## 📄 License

This is a demo/expo project for educational and research purposes.

---

## 👥 Contact

For questions or feedback about this platform, please contact the development team.

---

**Built with scientific accuracy and educational clarity in mind.**
