# classify_metabolic.py
import pandas as pd

df = pd.read_csv("gene_annotations.csv")

KEYWORDS = [
    "dehydrogenase","kinase","isomerase","synthase",
    "ligase","reductase","oxidase","transferase",
    "lyase","mutase","carboxylase","decarboxylase"
]

def classify(product):
    if not isinstance(product, str):
        return "Non-metabolic"
    product = product.lower()
    return "Metabolic enzyme" if any(k in product for k in KEYWORDS) else "Non-metabolic"

df["Metabolic_Class"] = df["Product"].apply(classify)
df.to_json("gene_summary.json", orient="records", indent=2)
