const iml = require('./src/data/iML1515.json');
const map = require('./src/data/gene_reaction_map.json');

const pathways = ["Citric Acid Cycle", "Purine and Pyrimidine Biosynthesis", "Arginine and Proline Metabolism", "Alanine, Aspartate, and Glutamate Metabolism"];

pathways.forEach(p => {
    const imlRxns = iml.reactions.filter(r => r.subsystem === p);
    const mapEntries = map.filter(m => m.Pathway === p);

    const uniqueRxnIds = [...new Set(imlRxns.map(r => r.id))];
    const uniqueGeneNames = [...new Set(mapEntries.map(m => m.Gene_Name))];

    console.log(`Subsystem: ${p}`);
    console.log(`  Total Reactions (iML1515): ${uniqueRxnIds.length}`);
    console.log(`  Total Genes (Map): ${uniqueGeneNames.length}`);

    // Sample a few reactions and their genes
    imlRxns.slice(0, 2).forEach(r => {
        const genes = [...new Set(map.filter(m => m.Reaction_ID === r.id).map(m => m.Gene_Name))];
        console.log(`    Reaction ${r.id}: ${r.name}`);
        console.log(`      Genes: ${genes.join(', ')} (${genes.length} total)`);
    });
    console.log('');
});
