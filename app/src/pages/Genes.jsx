import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGenome } from '../context/GenomeContext';
import { classifyGene } from '../utils/metabolicClassifier';
import geneSummary from '../data/gene_summary.json';
import {
    Dna,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ArrowRight,
    Box,
    ExternalLink,
    Tag,
    Type
} from 'lucide-react';

const Genes = () => {
    const navigate = useNavigate();
    const { parsedGenes, isLoadingData } = useGenome();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterClass, setFilterClass] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 50; // Show 50 genes per page

    // LEFT JOIN: All FASTA genes + annotations where available
    // Apply NEW classification on the fly
    const detectedGenes = useMemo(() => {
        return parsedGenes.map(fastaGene => {
            // Try to find annotation in Knowledge Base
            const annotation = geneSummary.find(ref => ref.Gene_Name === fastaGene.gene_name);

            if (annotation) {
                // Gene has annotation - apply NEW classification
                const newClassification = classifyGene(annotation.Product);

                return {
                    Gene_Name: fastaGene.gene_name,
                    Locus_Tag: annotation.Locus_Tag,
                    Product: annotation.Product,
                    Protein_ID: annotation.Protein_ID,
                    Metabolic_Class: newClassification,  // Using NEW classifier
                    Length: fastaGene.length,
                    HasAnnotation: true
                };
            } else {
                // Gene exists in FASTA but no annotation available
                return {
                    Gene_Name: fastaGene.gene_name,
                    Locus_Tag: fastaGene.fasta_id,
                    Product: 'Unknown (No annotation available)',
                    Protein_ID: '-',
                    Metabolic_Class: 'Unannotated',
                    Length: fastaGene.length,
                    HasAnnotation: false
                };
            }
        });
    }, [parsedGenes]);

    // Filter genes based on search and class filter
    const filteredGenes = useMemo(() => {
        return detectedGenes.filter(gene => {
            const matchesSearch =
                gene.Gene_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                gene.Product.toLowerCase().includes(searchTerm.toLowerCase()) ||
                gene.Locus_Tag.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesClass =
                filterClass === 'all' ||
                gene.Metabolic_Class === filterClass;

            return matchesSearch && matchesClass;
        });
    }, [detectedGenes, searchTerm, filterClass]);

    // Reset to page 1 when filters change
    React.useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterClass]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredGenes.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedGenes = filteredGenes.slice(startIndex, endIndex);

    // Calculate counts for each category
    const metabolicCount = detectedGenes.filter(g => g.Metabolic_Class === 'Metabolic enzyme').length;
    const associatedCount = detectedGenes.filter(g => g.Metabolic_Class === 'Metabolic-associated').length;
    const nonMetabolicCount = detectedGenes.filter(g => g.Metabolic_Class === 'Non-metabolic').length;
    const unannotatedCount = detectedGenes.filter(g => g.Metabolic_Class === 'Unannotated').length;
    const annotatedCount = detectedGenes.filter(g => g.HasAnnotation).length;

    if (isLoadingData) {
        return (
            <div className="main-content">
                <div className="loading-overlay" style={{ position: 'relative', height: '400px', background: 'transparent' }}>
                    <div className="spinner"></div>
                    <div className="loading-text">Loading Genomic Repository</div>
                    <div className="loading-subtext">Retrieving parsed sequences from local session storage...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="main-content">
            <div className="page-header">
                <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Dna size={32} color="var(--color-primary)" /> Genomic Repository
                </h1>
                <p className="page-description">
                    Analysis of {detectedGenes.length} genes identified in the uploaded genomic sequence.
                    {annotatedCount < detectedGenes.length && (
                        <> {annotatedCount} genes successfully mapped to functional metabolic datasets.</>
                    )}
                </p>
            </div>

            <div className="file-info mb-3">
                <div className="file-info-grid">
                    <div className="info-item">
                        <span className="info-label">Total Genes (from FASTA)</span>
                        <span className="info-value">{detectedGenes.length}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Annotated Genes</span>
                        <span className="info-value" style={{ color: 'var(--color-success)' }}>{annotatedCount}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Mapping Accuracy</span>
                        <span className="info-value">{((annotatedCount / detectedGenes.length) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Metabolic Enzymes</span>
                        <span className="info-value" style={{ color: 'var(--color-metabolic)' }}>{metabolicCount}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Metabolic-Associated</span>
                        <span className="info-value" style={{ color: 'var(--color-associated)' }}>{associatedCount}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Non-Metabolic</span>
                        <span className="info-value" style={{ color: 'var(--color-text-light)' }}>{nonMetabolicCount}</span>
                    </div>
                    {unannotatedCount > 0 && (
                        <div className="info-item">
                            <span className="info-label">Unannotated</span>
                            <span className="info-value" style={{ color: 'var(--color-warning)' }}>{unannotatedCount}</span>
                        </div>
                    )}
                </div>
                <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--color-text-light)' }}>
                    The system uses comprehensive metabolic datasets for precise sequence annotation and functional mapping.
                </div>
            </div>

            {unannotatedCount > 0 && (
                <div className="reference-info mb-3">
                    <p>
                        <Box size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} /> <strong>{unannotatedCount} genes</strong> from your results do not have unique mappings in the Knowledge Base.
                        The Knowledge Base contains {geneSummary.length.toLocaleString()} genes with validated product descriptions.
                    </p>
                </div>
            )}

            <div className="reference-info mb-3">
                <p>
                    <Type size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} /> <strong>Classification System:</strong> Genes are classified using a tiered keyword-based system:
                </p>
                <ul style={{ marginLeft: '1.5rem', marginTop: '0.5rem', lineHeight: '1.7' }}>
                    <li><strong>Metabolic enzyme</strong>: Direct catalytic enzymes (e.g., dehydrogenase, kinase, synthase)</li>
                    <li><strong>Metabolic-associated</strong>: Supports or participates in metabolic processes</li>
                    <li><strong>Non-metabolic</strong>: Regulatory, structural, transport, or other non-catalytic functions</li>
                </ul>
                <p className="mt-2" style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>
                    Classification is conservative and based on curated product annotations.
                </p>
            </div>

            <div className="card mb-3">
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
                        <input
                            type="text"
                            placeholder="Search by gene name, locus tag, or product..."
                            className="input"
                            style={{ paddingLeft: '2.5rem', width: '100%' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Filter size={18} color="var(--color-text-light)" />
                        <select
                            className="input"
                            style={{ width: '220px' }}
                            value={filterClass}
                            onChange={(e) => setFilterClass(e.target.value)}
                        >
                            <option value="all">All Genes ({detectedGenes.length})</option>
                            <option value="Metabolic enzyme">Metabolic Enzymes ({metabolicCount})</option>
                            <option value="Metabolic-associated">Metabolic-Associated ({associatedCount})</option>
                            <option value="Non-metabolic">Non-Metabolic ({nonMetabolicCount})</option>
                            {unannotatedCount > 0 && (
                                <option value="Unannotated">Unannotated ({unannotatedCount})</option>
                            )}
                        </select>
                    </div>
                </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Sequence ID</th>
                            <th>Functional Description</th>
                            <th>Metabolic Category</th>
                            <th style={{ textAlign: 'center' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedGenes.length > 0 ? (
                            paginatedGenes.map((gene, idx) => (
                                <tr key={idx}>
                                    <td style={{ minWidth: '120px' }}>
                                        <div style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>{gene.Gene_Name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Tag size={12} /> {gene.Locus_Tag}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ fontSize: '0.9rem' }}>{gene.Product}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', marginTop: '0.2rem' }}>
                                            {gene.Length} bp | {gene.Protein_ID}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge badge-${gene.Metabolic_Class.toLowerCase().replace(' ', '-')}`}>
                                            {gene.Metabolic_Class}
                                        </span>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <button
                                            onClick={() => navigate(`/genes/${gene.Gene_Name}`)}
                                            className="btn btn-secondary"
                                            style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                                        >
                                            Details <ArrowRight size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-light)' }}>
                                    No genes found matching your criteria
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination UI */}
            {totalPages > 1 && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '1.5rem',
                    padding: '1rem',
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)'
                }}>
                    <div style={{ color: 'var(--color-text-light)', fontSize: '0.9rem' }}>
                        Showing {startIndex + 1} to {Math.min(endIndex, filteredGenes.length)} of {filteredGenes.length} genes
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1}
                            style={{
                                padding: '0.5rem 1rem',
                                opacity: currentPage === 1 ? 0.5 : 1,
                                cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                            }}
                        >
                            ««
                        </button>

                        <button
                            className="btn btn-secondary"
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            style={{
                                padding: '0.5rem 1rem',
                                opacity: currentPage === 1 ? 0.5 : 1,
                                cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                            }}
                        >
                            ‹ Previous
                        </button>

                        <div style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: 'var(--color-background)',
                            borderRadius: '4px',
                            fontWeight: 'bold'
                        }}>
                            Page {currentPage} of {totalPages}
                        </div>

                        <button
                            className="btn btn-secondary"
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            style={{
                                padding: '0.5rem 1rem',
                                opacity: currentPage === totalPages ? 0.5 : 1,
                                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                            }}
                        >
                            Next ›
                        </button>

                        <button
                            className="btn btn-secondary"
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages}
                            style={{
                                padding: '0.5rem 1rem',
                                opacity: currentPage === totalPages ? 0.5 : 1,
                                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                            }}
                        >
                            »»
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Genes;
