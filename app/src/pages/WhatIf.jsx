import React, { useState, useMemo } from 'react';
import { useGenome } from '../context/GenomeContext';
import geneSummary from '../data/gene_summary.json';
import geneReactionMap from '../data/gene_reaction_map.json';

const WhatIf = () => {
    const { parsedGenes } = useGenome();
    const [selectedGene, setSelectedGene] = useState('');
    const [perturbation, setPerturbation] = useState('');
    const [showReasoning, setShowReasoning] = useState(false);

    // Get gene names from parsed FASTA
    const geneNames = useMemo(() => {
        return parsedGenes.map(g => g.gene_name);
    }, [parsedGenes]);

    // Get metabolic genes from uploaded FASTA that have annotations
    const metabolicGenes = useMemo(() => {
        return geneSummary.filter(
            gene => geneNames.includes(gene.Gene_Name) && gene.Metabolic_Class === 'Metabolic enzyme'
        );
    }, [geneNames]);

    const handleAnalyze = () => {
        if (selectedGene && perturbation) {
            setShowReasoning(true);
        }
    };

    const getGeneInfo = () => {
        return geneSummary.find(g => g.Gene_Name === selectedGene);
    };

    const getGeneReactions = () => {
        return geneReactionMap.filter(r => r.Gene_Name === selectedGene);
    };

    const getGenePathways = () => {
        const reactions = getGeneReactions();
        return [...new Set(reactions.map(r => r.Pathway))].filter(p => p);
    };

    const generateReasoning = () => {
        const geneInfo = getGeneInfo();
        const reactions = getGeneReactions();
        const pathways = getGenePathways();

        if (!geneInfo) return null;

        const direction = perturbation === 'increase' ? 'increased' : 'decreased';
        const effect = perturbation === 'increase' ? 'enhancement' : 'reduction';
        const regulation = perturbation === 'increase' ? 'upregulation' : 'downregulation';

        return (
            <div className="reasoning-output">
                <h3 className="reasoning-title">🧠 Qualitative Reasoning</h3>

                <div className="reasoning-text">
                    <strong>Gene:</strong> {selectedGene} ({geneInfo.Product})
                </div>

                <div className="reasoning-text">
                    <strong>Perturbation:</strong> {regulation.charAt(0).toUpperCase() + regulation.slice(1)} of gene expression
                </div>

                <div className="reasoning-text mt-3">
                    <strong>Expected Metabolic Effects:</strong>
                </div>

                {reactions.length > 0 ? (
                    <>
                        <div className="reasoning-text">
                            • The {regulation} of <strong>{selectedGene}</strong> would directly affect{' '}
                            <strong>{reactions.length}</strong> metabolic reaction(s):
                            <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                                {reactions.slice(0, 3).map((r, idx) => (
                                    <li key={idx}>
                                        {r.Reaction_Name} ({r.Reaction_ID})
                                    </li>
                                ))}
                                {reactions.length > 3 && <li>...and {reactions.length - 3} more</li>}
                            </ul>
                        </div>

                        {pathways.length > 0 && (
                            <div className="reasoning-text">
                                • These reactions participate in the following pathway(s):
                                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem' }}>
                                    {pathways.map((p, idx) => (
                                        <li key={idx}>{p}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="reasoning-text">
                            • {perturbation === 'increase' ? 'Increased' : 'Decreased'} expression of this gene could lead to{' '}
                            {effect} of flux through these reactions, potentially affecting the production or consumption
                            of pathway intermediates.
                        </div>

                        <div className="reasoning-text">
                            • Depending on the metabolic context and other active pathways, this perturbation could
                            trigger compensatory changes in related pathways or alter the distribution of metabolic resources.
                        </div>

                        {reactions.some(r => r.GPR.includes(' or ')) && (
                            <div className="reasoning-text">
                                • Note: Some reactions have alternative gene products (isozymes). The perturbation effect may be
                                buffered by these alternative routes.
                            </div>
                        )}

                        {reactions.some(r => r.GPR.includes(' and ')) && (
                            <div className="reasoning-text">
                                • Note: Some reactions require protein complexes (indicated by "and" in GPR rules). Changes in
                                this single gene may only partially impact complex formation.
                            </div>
                        )}
                    </>
                ) : (
                    <div className="reasoning-text">
                        • This gene does not have direct metabolic reaction associations in the standardized iML1515 metabolic network.
                        The perturbation may affect cellular processes outside of core metabolism.
                    </div>
                )}

                <div className="card mt-3" style={{ background: '#fff3cd', borderLeft: '4px solid #ff9800' }}>
                    <p style={{ fontSize: '0.9rem', margin: 0 }}>
                        ⚠️ <strong>Important:</strong> This is <strong>qualitative reasoning</strong> only.
                        No flux simulation or quantitative prediction is performed. For detailed metabolic modeling,
                        use tools like FBA (Flux Balance Analysis) with constraint-based models.
                    </p>
                </div>
            </div>
        );
    };

    return (
        <div className="main-content">
            <div className="page-header">
                <h1 className="page-title">🤔 What-If Analysis</h1>
                <p className="page-description">
                    Explore qualitative reasoning about gene perturbations and their potential metabolic effects
                </p>
            </div>

            <div className="reference-info">
                <p>
                    <strong>About What-If Analysis:</strong> This tool provides <em>qualitative reasoning</em> about
                    potential metabolic effects based on gene-reaction-pathway relationships from the standardized iML1515 network.
                </p>
                <p className="mt-2">
                    ⚠️ This is <strong>NOT</strong> a quantitative simulation. No flux balance analysis or stoichiometric
                    modeling is performed. Use dedicated FBA tools for numerical predictions.
                </p>
                <p className="mt-2" style={{ color: 'var(--color-text-light)' }}>
                    ℹ️ Showing {metabolicGenes.length} metabolic genes from your uploaded FASTA that have annotations.
                </p>
            </div>

            <div className="what-if-form">
                <div className="form-group">
                    <label className="form-label">Select a Metabolic Gene</label>
                    <select
                        className="form-select"
                        value={selectedGene}
                        onChange={(e) => {
                            setSelectedGene(e.target.value);
                            setShowReasoning(false);
                        }}
                    >
                        <option value="">-- Choose a gene --</option>
                        {metabolicGenes.map(gene => (
                            <option key={gene.Gene_Name} value={gene.Gene_Name}>
                                {gene.Gene_Name} - {gene.Product}
                            </option>
                        ))}
                    </select>
                    {metabolicGenes.length === 0 && (
                        <p className="page-description mt-2" style={{ color: 'var(--color-warning)' }}>
                            No annotated metabolic genes found. Your dataset has {parsedGenes.length} genes,
                            but only {geneSummary.filter(g => geneNames.includes(g.Gene_Name)).length} have annotations
                            in our {geneSummary.length}-gene curated dataset.
                        </p>
                    )}
                </div>

                <div className="form-group">
                    <label className="form-label">Select Perturbation Type</label>
                    <select
                        className="form-select"
                        value={perturbation}
                        onChange={(e) => {
                            setPerturbation(e.target.value);
                            setShowReasoning(false);
                        }}
                    >
                        <option value="">-- Choose perturbation --</option>
                        <option value="increase">Increase Expression (Upregulation)</option>
                        <option value="decrease">Decrease Expression (Downregulation/Knockout)</option>
                    </select>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={handleAnalyze}
                    disabled={!selectedGene || !perturbation}
                    style={{ opacity: (!selectedGene || !perturbation) ? 0.5 : 1 }}
                >
                    Generate Reasoning →
                </button>
            </div>

            {showReasoning && generateReasoning()}

            {!showReasoning && (
                <div className="card">
                    <h3 className="card-title">💡 How to Use</h3>
                    <ol style={{ lineHeight: '1.8', marginLeft: '1.5rem' }}>
                        <li>Select a metabolic gene from your uploaded genome</li>
                        <li>Choose whether you want to simulate increased or decreased expression</li>
                        <li>Click "Generate Reasoning" to see qualitative analysis</li>
                    </ol>
                    <p className="page-description mt-3">
                        The reasoning system will explain which reactions and pathways could be affected,
                        based on gene-protein-reaction associations from curated metabolic models.
                    </p>
                </div>
            )}
        </div>
    );
};

export default WhatIf;
