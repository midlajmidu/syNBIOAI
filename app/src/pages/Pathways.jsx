import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGenome } from '../context/GenomeContext';
import geneSummary from '../data/gene_summary.json';
import geneReactionMap from '../data/gene_reaction_map.json';
import iml1515 from '../data/iML1515.json';
import {
    GitBranch,
    Search,
    ArrowRight,
    Database,
    Info,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    FlaskConical,
    Dna,
    Zap
} from 'lucide-react';

const Pathways = () => {
    const { parsedGenes, isLoadingData } = useGenome();
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12; // Show 12 pathways per page

    // Extract gene names from parsed FASTA genes
    const geneNames = useMemo(() => {
        return parsedGenes.map(g => g.gene_name);
    }, [parsedGenes]);

    // Get detected genes that have annotations
    const detectedGenes = useMemo(() => {
        return geneSummary.filter(gene => geneNames.includes(gene.Gene_Name));
    }, [geneNames]);

    // Get reactions for genes that are in the uploaded FASTA
    const detectedReactions = useMemo(() => {
        return geneReactionMap.filter(r => geneNames.includes(r.Gene_Name));
    }, [geneNames]);

    // Aggregate pathways from the COMPLETE map and reference model
    const pathways = useMemo(() => {
        const pathwayMap = {};

        // 1. First, identify all subsystems and their total reactions from the model
        iml1515.reactions.forEach(rxn => {
            const subsystem = rxn.subsystem;
            if (!subsystem) return;

            if (!pathwayMap[subsystem]) {
                pathwayMap[subsystem] = {
                    name: subsystem,
                    totalReactions: new Set(),
                    totalGenes: new Set(),
                    detectedGenes: new Set(),
                    detectedReactions: new Set(),
                };
            }
            pathwayMap[subsystem].totalReactions.add(rxn.id);
        });

        // 2. Map genes and find detections
        geneReactionMap.forEach(m => {
            const p = m.Pathway;
            if (p && pathwayMap[p]) {
                pathwayMap[p].totalGenes.add(m.Gene_Name);
                if (geneNames.includes(m.Gene_Name)) {
                    pathwayMap[p].detectedGenes.add(m.Gene_Name);
                    pathwayMap[p].detectedReactions.add(m.Reaction_ID);
                }
            }
        });

        // Filter to only show pathways with at least ONE detected gene to keep it relevant
        return Object.values(pathwayMap)
            .filter(p => p.detectedGenes.size > 0)
            .map(p => ({
                name: p.name,
                totalGeneCount: p.totalGenes.size,
                totalReactionCount: p.totalReactions.size,
                detectedGeneCount: p.detectedGenes.size,
                detectedReactionCount: p.detectedReactions.size,
                coverage: (p.detectedGenes.size / p.totalGenes.size) * 100
            }))
            .sort((a, b) => b.detectedGeneCount - a.detectedGeneCount);
    }, [geneNames]);

    // Filter pathways based on search term
    const filteredPathways = useMemo(() => {
        if (!searchTerm.trim()) return pathways;
        return pathways.filter(pathway =>
            pathway.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [pathways, searchTerm]);

    // Reset to page 1 when search changes
    React.useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredPathways.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedPathways = filteredPathways.slice(startIndex, endIndex);

    if (isLoadingData) {
        return (
            <div className="main-content">
                <div className="loading-overlay" style={{ position: 'relative', height: '400px', background: 'transparent' }}>
                    <div className="spinner"></div>
                    <div className="loading-text">Loading Subsystems</div>
                    <div className="loading-subtext">Mapping genomic data to reference pathways...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="main-content">
            <div className="page-header">
                <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <GitBranch size={32} color="var(--color-primary)" /> Metabolic Subsystems
                </h1>
                <p className="page-description">
                    Mapping of genomic sequences to established metabolic pathways and enzyme complexes from curated functional networks.
                </p>
            </div>

            <div className="file-info mb-3">
                <div className="file-info-grid">
                    <div className="info-item">
                        <span className="info-label">Total Genes identified</span>
                        <span className="info-value">{parsedGenes.length}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Annotated Genes</span>
                        <span className="info-value">{detectedGenes.length}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Active Subsystems</span>
                        <span className="info-value" style={{ color: 'var(--color-primary)' }}>{pathways.length}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Verified Reactions</span>
                        <span className="info-value">{detectedReactions.length}</span>
                    </div>
                </div>
            </div>

            {/* Search Box */}
            {pathways.length > 0 && (
                <div className="card mb-3" style={{ padding: '0.75rem' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
                        <input
                            type="text"
                            placeholder="Search subsystems by name..."
                            className="input"
                            style={{ paddingLeft: '3rem', width: '100%' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            )}

            {filteredPathways.length > 0 ? (
                <>
                    <div className="pathway-grid">
                        {paginatedPathways.map((pathway, idx) => (
                            <div className="pathway-card" key={idx}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                    <div className="pathway-name" style={{ margin: 0, flex: 1 }}>{pathway.name}</div>
                                    <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '12px', background: 'var(--color-bg)', color: 'var(--color-primary)', fontWeight: 'bold', border: '1px solid var(--color-border)' }}>
                                        {Math.round(pathway.coverage)}% Coverage
                                    </span>
                                </div>

                                <div className="pathway-stats">
                                    <div className="pathway-stat">
                                        <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                                            {pathway.detectedGeneCount} <span style={{ fontSize: '0.8rem', opacity: 0.5, fontWeight: 'normal' }}> / {pathway.totalGeneCount} </span>
                                        </div>
                                        <div className="stat-label">Genes</div>
                                    </div>
                                    <div className="pathway-stat">
                                        <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                                            {pathway.detectedReactionCount} <span style={{ fontSize: '0.8rem', opacity: 0.5, fontWeight: 'normal' }}> / {pathway.totalReactionCount} </span>
                                        </div>
                                        <div className="stat-label">Reactions</div>
                                    </div>
                                </div>

                                <Link
                                    to={`/pathways/${encodeURIComponent(pathway.name)}`}
                                    className="btn btn-primary"
                                    style={{
                                        marginTop: '1rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.5rem',
                                        textDecoration: 'none'
                                    }}
                                >
                                    Review Activity <ArrowRight size={18} />
                                </Link>
                            </div>
                        ))}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="pagination-container">
                            <button
                                className="pagination-btn"
                                onClick={() => setCurrentPage(1)}
                                disabled={currentPage === 1}
                            >
                                <ChevronsLeft size={18} />
                            </button>
                            <button
                                className="pagination-btn"
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <div className="pagination-info">
                                Page <strong>{currentPage}</strong> of {totalPages}
                            </div>

                            <button
                                className="pagination-btn"
                                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                            >
                                <ChevronRight size={18} />
                            </button>
                            <button
                                className="pagination-btn"
                                onClick={() => setCurrentPage(totalPages)}
                                disabled={currentPage === totalPages}
                            >
                                <ChevronsRight size={18} />
                            </button>
                        </div>
                    )}
                </>
            ) : searchTerm ? (
                <div className="card text-center">
                    <h3 className="card-title">No Pathways Found</h3>
                    <p className="page-description">
                        No pathways match "{searchTerm}". Try a different search term.
                    </p>
                    <button
                        onClick={() => setSearchTerm('')}
                        className="btn btn-primary"
                        style={{ marginTop: '1rem' }}
                    >
                        Clear Search
                    </button>
                </div>
            ) : (
                <div className="card text-center">
                    <div style={{ color: 'var(--color-text-light)', marginBottom: '1.5rem' }}>
                        <Database size={64} style={{ opacity: 0.2 }} />
                    </div>
                    <h3 className="card-title">MAPPING ANALYSIS COMPLETE</h3>
                    <p className="page-description">
                        The current genomic input does not have direct metabolic correlates in the standardized functional networks.
                        This may occur if the uploaded sequence represents non-metabolic systems or if gene nomenclature differs from standard curation conventions.
                    </p>
                    <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '0.9rem' }}>
                        <div><strong style={{ display: 'block', fontSize: '1.2rem' }}>{parsedGenes.length}</strong> Identified Sequences</div>
                        <div><strong style={{ display: 'block', fontSize: '1.2rem' }}>{detectedGenes.length}</strong> Functional Annotations</div>
                    </div>
                </div>
            )}

            <div className="card mt-3">
                <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Info size={20} color="var(--color-primary)" /> Understanding Subsystem Mapping
                </h3>
                <p className="page-description" style={{ lineHeight: '1.7', marginTop: '1rem' }}>
                    Subsystems are derived from high-resolution metabolic reconstructions. Each subsystem integrates multiple enzyme-catalyzed steps, curated GPR (Gene-Protein-Reaction) rules, and validated catalytic logic.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                    <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ fontSize: '0.9rem', color: 'var(--color-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Dna size={16} /> Genomic Coverage
                        </h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>
                            The system maps your sequences against functional annotations to identify represented subsystems.
                        </p>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ fontSize: '0.9rem', color: 'var(--color-success)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Zap size={16} /> Catalytic Insight
                        </h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-light)' }}>
                            A high gene-to-reaction ratio often indicates core biological robustness and metabolic flexibility.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Pathways;
