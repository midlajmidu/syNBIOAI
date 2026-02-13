# map_reactions.py
import json
import pandas as pd
import re

with open("iML1515.json") as f:
    model = json.load(f)

records = []
for rxn in model["reactions"]:
    gpr = rxn.get("gene_reaction_rule", "")
    if not gpr:
        continue

    genes = [
        g for g in re.findall(r"[A-Za-z0-9_]+", gpr)
        if g.lower() not in ["and", "or"]
    ]

    for gene in genes:
        records.append({
            "Gene_Name": gene,
            "Reaction_ID": rxn["id"],
            "Reaction_Name": rxn["name"],
            "Pathway": rxn.get("subsystem"),
            "GPR": gpr
        })

pd.DataFrame(records).to_json(
    "gene_reaction_map.json",
    orient="records",
    indent=2
)
