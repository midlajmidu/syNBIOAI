/**
 * Metabolic Classification Utility
 * 
 * Classifies genes into three categories using tiered keyword matching:
 * 1. Metabolic enzyme (high confidence)
 * 2. Metabolic-associated (medium confidence)
 * 3. Non-metabolic
 * 
 * Classification is conservative - false negatives are acceptable.
 */

// TIER 1: Core metabolic enzymes (HIGH CONFIDENCE)
// These are catalytic enzymes directly involved in metabolic reactions
const CORE_METABOLIC_KEYWORDS = [
    "dehydrogenase",
    "oxidoreductase",
    "kinase",
    "phosphatase",
    "isomerase",
    "mutase",
    "synthase",
    "synthetase",
    "ligase",
    "transferase",
    "lyase",
    "carboxylase",
    "decarboxylase",
    "aldolase",
    "epimerase",
    "racemase",
    "hydratase",
    "dehydratase",
    "reductase",
    "aminotransferase",
    "transaminase",
    "oxidase",
    "oxygenase",
    "hydroxylase",
    "hydrolase",
    "dismutase",
    "peroxidase",
    "catalase",
    "transketolase",
    "transaldolase"
];

// TIER 2: Metabolic-associated (MEDIUM CONFIDENCE)
// These participate in or support metabolic processes
const ASSOCIATED_METABOLIC_KEYWORDS = [
    "biosynthesis",
    "biosynthetic",
    "catabolic",
    "anabolic",
    "metabolism",
    "metabolic",
    "pathway",
    "energy production",
    "amino acid",
    "fatty acid",
    "nucleotide",
    "cofactor",
    "glycolysis",
    "tca cycle",
    "citric acid cycle",
    "pentose phosphate",
    "electron transport",
    "atp synthesis",
    "glycolytic",
    "fermentation"
];

// TIER 3: Explicit NON-METABOLIC (EXCLUSION LIST)
// These OVERRIDE Tier 1 & 2 - they are NOT metabolic even if they contain enzyme keywords

// Sub-lists for more granular non-metabolic classification
const REGULATOR_KEYWORDS = [
    "transcription factor",
    "transcriptional",
    "regulator",
    "regulatory",
    "sigma factor",
    "repressor",
    "activator",
    "dna-binding",
    "two-component system",
    "response regulator",
    "sensor kinase",  // Note: sensor kinases are regulatory, not metabolic
    "histidine kinase"  // Part of two-component systems
];

const STRESS_KEYWORDS = [
    "heat shock",
    "cold shock",
    "oxidative stress",
    "chaperone",
    "stringent response",
    "sos response",
    "stress protein",
    "universal stress"
];

const TRANSLATION_KEYWORDS = [
    "ribosomal",
    "ribosome",
    "translation factor",
    "elongation factor",
    "initiation factor",
    "rrna",
    "trna",
    "aminoacyl-trna synthetase"
];

const ESSENTIAL_MACHINERY_KEYWORDS = [
    "cell division",
    "cell wall synthesis",
    "dna replication",
    "polymerase",
    "helicase",
    "primase",
    "recombinase",
    "integrase"
];

const OTHER_NON_METABOLIC_KEYWORDS = [
    "membrane protein",
    "hypothetical protein",
    "unknown function",
    "uncharacterized",
    "transporter",
    "transport protein",
    "permease",
    "abc transporter",
    "channel",
    "receptor",
    "fimbrial",
    "pilus",
    "flagellar",
    "motility",
    "chemotaxis",
    "restriction endonuclease",
    "modification methylase",
    "transposase",
    "protease regulatory",  // ClpP, Lon are regulatory proteases
    "dna repair",
    "dna mismatch repair"
];

const NON_METABOLIC_KEYWORDS = [
    ...REGULATOR_KEYWORDS,
    ...STRESS_KEYWORDS,
    ...TRANSLATION_KEYWORDS,
    ...ESSENTIAL_MACHINERY_KEYWORDS,
    ...OTHER_NON_METABOLIC_KEYWORDS
];

/**
 * Classify a gene based on its product description
 * 
 * @param {string} product - Gene product description
 * @returns {string} - One of: "Metabolic enzyme", "Metabolic-associated", "Non-metabolic", "Unannotated"
 */
export function classifyGene(product) {
    // Handle missing or empty product
    if (!product || product.trim() === '') {
        return "Unannotated";
    }

    const p = product.toLowerCase();

    // STEP 1: Check non-metabolic sub-categories first
    if (REGULATOR_KEYWORDS.some(k => p.includes(k))) return "Global Regulator";
    if (STRESS_KEYWORDS.some(k => p.includes(k))) return "Stress Response";
    if (TRANSLATION_KEYWORDS.some(k => p.includes(k))) return "Translation Machinery";
    if (ESSENTIAL_MACHINERY_KEYWORDS.some(k => p.includes(k))) return "Growth-essential";

    // Check other non-metabolic exclusions
    if (OTHER_NON_METABOLIC_KEYWORDS.some(k => p.includes(k))) {
        return "Non-metabolic";
    }

    // STEP 2: Check core metabolic enzymes
    if (CORE_METABOLIC_KEYWORDS.some(keyword => p.includes(keyword))) {
        return "Metabolic enzyme";
    }

    // STEP 3: Check metabolic-associated
    if (ASSOCIATED_METABOLIC_KEYWORDS.some(keyword => p.includes(keyword))) {
        return "Metabolic-associated";
    }

    // STEP 4: Default to non-metabolic
    return "Non-metabolic";
}

/**
 * Get classification statistics for a set of genes
 * 
 * @param {Array} genes - Array of gene objects with Product field
 * @returns {Object} - Statistics object
 */
export function getClassificationStats(genes) {
    const stats = {
        metabolic: 0,
        associated: 0,
        nonMetabolic: 0,
        unannotated: 0,
        total: genes.length
    };

    genes.forEach(gene => {
        const classification = classifyGene(gene.Product);

        switch (classification) {
            case "Metabolic enzyme":
                stats.metabolic++;
                break;
            case "Metabolic-associated":
                stats.associated++;
                break;
            case "Non-metabolic":
                stats.nonMetabolic++;
                break;
            case "Unannotated":
                stats.unannotated++;
                break;
        }
    });

    return stats;
}

/**
 * Validate classification distribution for metabolic genomes
 * Expected ranges based on biological knowledge:
 * - Metabolic enzymes: ~700-900 genes
 * - Metabolic-associated: ~300-600 genes
 * - Non-metabolic: remaining genes
 * 
 * @param {Object} stats - Stats from getClassificationStats
 * @returns {Object} - Validation result
 */
export function validateClassification(stats) {
    const isRealistic =
        stats.metabolic >= 700 && stats.metabolic <= 900 &&
        stats.associated >= 300 && stats.associated <= 600;

    return {
        isRealistic,
        message: isRealistic
            ? "Classification distribution is biologically realistic for high-resolution genomic data"
            : `Warning: Classification may need adjustment. Expected ~700-900 metabolic enzymes (got ${stats.metabolic}), ~300-600 metabolic-associated (got ${stats.associated})`
    };
}
