# parse_fasta.py
from Bio import SeqIO
import pandas as pd

records = []
for record in SeqIO.parse("ecoli_cds.fna", "fasta"):
    records.append({
        "FASTA_ID": record.id.split()[0],
        "Length": len(record.seq)
    })

pd.DataFrame(records).to_csv("fasta_genes.csv", index=False)
