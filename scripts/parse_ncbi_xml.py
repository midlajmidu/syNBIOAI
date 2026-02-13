# parse_ncbi_xml.py
from Bio import SeqIO
import pandas as pd

records = []

for record in SeqIO.parse("genomic.xml", "genbank"):
    for feature in record.features:
        if feature.type == "CDS":
            records.append({
                "Gene_Name": feature.qualifiers.get("gene", [None])[0],
                "Locus_Tag": feature.qualifiers.get("locus_tag", [None])[0],
                "Product": feature.qualifiers.get("product", [None])[0],
                "Protein_ID": feature.qualifiers.get("protein_id", [None])[0]
            })

df = pd.DataFrame(records).dropna(subset=["Gene_Name"])
df.to_csv("gene_annotations.csv", index=False)
