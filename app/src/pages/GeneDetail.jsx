import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGenome } from '../context/GenomeContext';
import { classifyGene } from '../utils/metabolicClassifier';
import geneSummary from '../data/gene_summary.json';
import geneReactionMap from '../data/gene_reaction_map.json';

const GeneDetail = () => {
    const { geneName } = useParams();
    const navigate = useNavigate();
    const { parsedGenes } = useGenome();

    // Check if gene was in uploaded FASTA
    const isDetected = parsedGenes.some(g => g.gene_name === geneName);

    // Get gene annotation
    const geneInfo = useMemo(() => {
        return geneSummary.find(g => g.Gene_Name === geneName);
    }, [geneName]);

    // Apply new classification if gene has annotation
    const metabolicClass = geneInfo ? classifyGene(geneInfo.Product) : null;

    // Get reactions for this gene
    const reactions = useMemo(() => {
        return geneReactionMap.filter(r => r.Gene_Name === geneName);
    }, [geneName]);

    // Get unique pathways
    const pathways = useMemo(() => {
        const uniquePathways = [...new Set(reactions.map(r => r.Pathway))];
        return uniquePathways.filter(p => p);
    }, [reactions]);

    if (!isDetected) {
        return (
            <div className="main-content">
                <div className="card text-center">
                    <h2>Gene Not Found</h2>
                    <p className="mt-2">
                        The gene <strong>{geneName}</strong> was not detected in your uploaded FASTA file.
                    </p>
                    <button className="btn btn-primary mt-3" onClick={() => navigate('/genes')}>
                        ← Back to Genes
                    </button>
                </div>
            </div>
        );
    }

    if (!geneInfo) {
        return (
            <div className="main-content">
                <div className="card text-center">
                    <h2>No Annotation Available</h2>
                    <p className="mt-2">
                        The gene <strong>{geneName}</strong> does not have detailed functional metadata in the integrated Knowledge Base.
                    </p>
                    <p className="mt-2" style={{ color: 'var(--color-text-light)' }}>
                        This gene exists in your uploaded dataset but is not uniquely mapped to our core pathway associations.
                        In a production system, all prioritized genes are accompanied by full functional descriptors.
                    </p>
                    <button className="btn btn-primary mt-3" onClick={() => navigate('/genes')}>
                        ← Back to Genes
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="main-content">
            <button className="btn btn-secondary mb-3" onClick={() => navigate('/genes')}>
                ← Back to Genes
            </button>

            <div className="gene-detail-header">
                <div className="gene-name">{geneInfo.Gene_Name}</div>
                <div className="gene-locus">Locus Tag: {geneInfo.Locus_Tag} | Protein ID: {geneInfo.Protein_ID}</div>
            </div>

            <div className="detail-section">
                <h2 className="section-title">Gene Annotation</h2>
                <div className="detail-grid">
                    <div className="detail-item">
                        <div className="detail-label">Product</div>
                        <div className="detail-value">{geneInfo.Product}</div>
                    </div>
                    <div className="detail-item">
                        <div className="detail-label">Metabolic Classification</div>
                        <div className="detail-value">
                            <div>
                                <span className={`badge ${metabolicClass === 'Metabolic enzyme' ? 'badge-metabolic' :
                                    metabolicClass === 'Metabolic-associated' ? 'badge-associated' :
                                        'badge-nonmetabolic'
                                    }`}>
                                    {metabolicClass}
                                </span>
                            </div>
                            <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-light)', marginTop: '0.5rem' }}>
                                Classification based on curated product annotation
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {reactions.length > 0 && (
                <div className="detail-section">
                    <h2 className="section-title">Metabolic Reactions</h2>
                    <p className="page-description mb-3">
                        This gene participates in <strong>{reactions.length}</strong> reaction(s) within the mapped metabolic network.
                        The gene-protein-reaction (GPR) associations are derived from the standardized iML1515 architecture.
                    </p>
                    <div className="data-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Reaction ID</th>
                                    <th>Reaction Name</th>
                                    <th>Pathway</th>
                                    <th>GPR Association</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reactions.map((reaction, idx) => (
                                    <tr key={idx}>
                                        <td>
                                            <code style={{ fontSize: '0.875rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                                                {reaction.Reaction_ID}
                                            </code>
                                        </td>
                                        <td>{reaction.Reaction_Name}</td>
                                        <td>
                                            <span className="badge badge-pathway">{reaction.Pathway}</span>
                                        </td>
                                        <td>
                                            <code style={{ fontSize: '0.8125rem', color: 'var(--color-text-light)' }}>
                                                {reaction.GPR}
                                            </code>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {pathways.length > 0 && (
                <div className="detail-section">
                    <h2 className="section-title">Pathways Involved</h2>
                    <p className="page-description mb-3">
                        This gene contributes to <strong>{pathways.length}</strong> metabolic pathway(s).
                    </p>
                    <div className="pathway-grid">
                        {pathways.map((pathway, idx) => {
                            const pathwayReactions = reactions.filter(r => r.Pathway === pathway);
                            return (
                                <div className="pathway-card" key={idx}>
                                    <div className="pathway-name">{pathway}</div>
                                    <div className="pathway-stats">
                                        <div className="pathway-stat">
                                            <div className="stat-value">{pathwayReactions.length}</div>
                                            <div className="stat-label">Reactions</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {reactions.length === 0 && (
                <div className="card">
                    <p className="page-description">
                        This gene does not have direct reaction associations in the standardized metabolic network mapping.
                        It may be non-metabolic or require further functional characterization.
                    </p>
                </div>
            )}
        </div>
    );
};

export default GeneDetail;
