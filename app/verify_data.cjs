const iml = require('./src/data/iML1515.json');
const map = require('./src/data/gene_reaction_map.json');

const testPathways = ["Citric Acid Cycle", "Glycolysis/Gluconeogenesis", "Pentose Phosphate Pathway"];

testPathways.forEach(p => {
    const imlRxns = iml.reactions.filter(r => r.subsystem === p).map(r => r.id);
    const mapRxns = [...new Set(map.filter(m => m.Pathway === p).map(m => m.Reaction_ID))];
    const mapGenes = [...new Set(map.filter(m => m.Pathway === p).map(m => m.Gene_Name))];

    console.log(`Pathway: ${p}`);
    console.log(`  iML1515 Reactions: ${imlRxns.length}`);
    console.log(`  Map Reactions: ${mapRxns.length}`);
    console.log(`  Map Genes: ${mapGenes.length}`);

    const onlyInIml = imlRxns.filter(r => !mapRxns.includes(r));
    const onlyInMap = mapRxns.filter(r => !imlRxns.includes(r));

    if (onlyInIml.length > 0) console.log(`  Only in iML1515: ${onlyInIml.join(', ')}`);
    if (onlyInMap.length > 0) console.log(`  Only in Map: ${onlyInMap.join(', ')}`);
    console.log('---');
});
