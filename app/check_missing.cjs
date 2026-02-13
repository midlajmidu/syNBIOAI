const iml = require('./src/data/iML1515.json');
const map = require('./src/data/gene_reaction_map.json');

const imlRxnIds = new Set(iml.reactions.map(r => r.id));
const missingInIml = [];

map.forEach(m => {
    if (!imlRxnIds.has(m.Reaction_ID)) {
        missingInIml.push(m.Reaction_ID);
    }
});

const uniqueMissing = [...new Set(missingInIml)];
console.log(`Unique reaction IDs in map missing from iML1515: ${uniqueMissing.length}`);
if (uniqueMissing.length > 0) {
    console.log('Sample missing IDs:', uniqueMissing.slice(0, 10));
}
