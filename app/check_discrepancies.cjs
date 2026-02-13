const iml = require('./src/data/iML1515.json');
const map = require('./src/data/gene_reaction_map.json');

const rToS = {};
iml.reactions.forEach(r => { rToS[r.id] = r.subsystem; });

const discrepancies = [];
map.forEach(m => {
    const imlSub = rToS[m.Reaction_ID];
    if (imlSub && imlSub !== m.Pathway) {
        discrepancies.push({
            reaction: m.Reaction_ID,
            mapPathway: m.Pathway,
            imlSubsystem: imlSub
        });
    }
});

console.log(`Total entries in map: ${map.length}`);
console.log(`Discrepancies found: ${discrepancies.length}`);
if (discrepancies.length > 0) {
    console.log('Sample discrepancies:');
    console.log(discrepancies.slice(0, 5));
}
