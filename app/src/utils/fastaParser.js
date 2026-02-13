/**
 * FASTA Parser Utility - Biopython Compatible
 * Parses CDS FASTA files with strict validation
 * Matches Biopython's SeqIO.parse() behavior exactly
 * 
 * STRICT FILTERS APPLIED:
 * - No empty headers
 * - No empty sequences
 * - No zero-length sequences
 * - No records without sequence data
 */

export function parseFasta(text) {
    const genes = [];
    const entries = text.split(">");

    for (let entry of entries) {
        entry = entry.trim();
        if (!entry) continue;

        const lines = entry.split("\n").map(l => l.trim());
        const header = lines[0];
        const sequence = lines.slice(1).join("").replace(/\s+/g, "");

        // Biopython-compatible filters - MANDATORY
        if (!header) continue;
        if (!sequence) continue;
        if (sequence.length === 0) continue;

        // Extract gene name from header
        const geneName = extractGeneName(header);

        genes.push({
            fasta_id: header.split(" ")[0],
            gene_name: geneName,
            length: sequence.length,
            sequence: sequence,
            header: header
        });
    }

    return genes;
}

/**
 * Extract gene name from FASTA header
 * Supports multiple formats:
 * - >b0001 thrA
 * - >lcl|NC_000913.3_cds_NP_414542.1_1 [gene=thrA]
 * - >gi|16128215|ref|NP_414542.1| thrA
 */
function extractGeneName(header) {
    // Format 1: [gene=NAME]
    const geneMatch = header.match(/\[gene=(\w+)\]/);
    if (geneMatch) {
        return geneMatch[1];
    }

    // Format 2: >b0001 thrA (locus tag followed by gene name)
    const simpleMatch = header.match(/^(b\d+)\s+(\w+)/);
    if (simpleMatch) {
        return simpleMatch[2];
    }

    // Format 3: Gene name after first space (generic)
    const parts = header.split(/\s+/);
    if (parts.length > 1) {
        // Remove any non-word characters from potential gene name
        const potentialGene = parts[1].replace(/[^\w]/g, '');
        if (potentialGene.length > 0) {
            return potentialGene;
        }
    }

    // Fallback: use first part of header (locus tag or ID)
    return parts[0].replace(/[^\w]/g, '');
}

/**
 * Get gene count from FASTA text
 * Uses the same strict validation as parseFasta()
 */
export function getGeneCount(text) {
    const genes = parseFasta(text);
    return genes.length;
}
