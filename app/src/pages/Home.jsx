import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGenome } from '../context/GenomeContext';
import { Upload, FileText, Database, Activity, ShieldCheck, Microscope, Zap, Eye, Beaker } from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();
    const { handleFileUpload, fileName, geneCount, isUploaded } = useGenome();
    const [isDragOver, setIsDragOver] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const fileInputRef = useRef(null);

    const processFile = (file) => {
        if (!file) return;

        setIsLoading(true);
        setLoadingProgress(10);

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;

            // Artificial delay to show the nice loading UI
            setTimeout(() => {
                setLoadingProgress(40);
                setTimeout(() => {
                    setLoadingProgress(70);
                    setTimeout(() => {
                        handleFileUpload(file, content);
                        setLoadingProgress(100);
                        setTimeout(() => {
                            setIsLoading(false);
                            setLoadingProgress(0);
                        }, 500);
                    }, 800);
                }, 600);
            }, 500);
        };
        reader.readAsText(file);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        processFile(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        processFile(file);
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="main-content">
            <div className="page-header text-center">
                <h1 className="page-title" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>SYNBIOAI Metabolic Intelligence</h1>
                <p className="page-description" style={{ fontSize: '1.2rem', maxWidth: '800px', margin: '0 auto' }}>
                    Next-generation genomic workflow with automated gene-to-pathway mapping and high-resolution metabolic reasoning.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div className="card" style={{ padding: '1.5rem', borderTop: '4px solid var(--color-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>
                        <Microscope size={24} />
                        <h3 style={{ margin: 0 }}>Automated Annotation</h3>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', lineHeight: '1.6' }}>
                        Upload nucleotide sequences (CDS FASTA) for instant functional classification and metabolic mapping against standardized bio-catalytic datasets.
                    </p>
                </div>
                <div className="card" style={{ padding: '1.5rem', borderTop: '4px solid var(--color-success)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--color-success)' }}>
                        <Beaker size={24} />
                        <h3 style={{ margin: 0 }}>Pathway Reasoning</h3>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', lineHeight: '1.6' }}>
                        Explore metabolic subsystems and identify critical enzymes, bottlenecks, and high-impact modification targets within your sequence data.
                    </p>
                </div>
                <div className="card" style={{ padding: '1.5rem', borderTop: '4px solid var(--color-warning)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--color-warning)' }}>
                        <Zap size={24} />
                        <h3 style={{ margin: 0 }}>What-If Simulation</h3>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', lineHeight: '1.6' }}>
                        Simulate the metabolic impact of gene perturbations and overexpression to prioritize engineering strategies for strain development.
                    </p>
                </div>
            </div>

            {!isUploaded && (
                <div style={{ marginTop: '4rem', padding: '2rem', background: '#f8fafc', borderRadius: '1rem', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                        <Database size={20} color="var(--color-primary)" /> Knowledge Base Architecture
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div>
                            <h4 style={{ fontSize: '0.9rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Biological Coverage</h4>
                            <p style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                                The platform utilizes high-fidelity gene-protein-reaction (GPR) mapping derived from validated metabolic network reconstructions.
                            </p>
                        </div>
                        <div>
                            <h4 style={{ fontSize: '0.9rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>Verification Integrity</h4>
                            <p style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                                All functional annotations are cross-referenced against standardized genomic databases to ensure maximum mapping precision.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {isLoading ? (
                <div className="loading-overlay">
                    <div className="spinner"></div>
                    <div className="loading-text">Processing Genomic Data</div>
                    <div className="loading-subtext">Mapping sequence data into comprehensive metabolic networks...</div>
                    <div className="loading-progress-container">
                        <div
                            className="loading-progress-bar"
                            style={{ width: `${loadingProgress}%` }}
                        ></div>
                    </div>
                </div>
            ) : (
                <div
                    className={`upload-zone ${isDragOver ? 'drag-over' : ''} ${isUploaded ? 'uploaded' : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={handleClick}
                    style={{
                        padding: '4rem 2rem',
                        border: '2px dashed var(--color-border)',
                        borderRadius: '1rem',
                        background: isUploaded ? 'var(--color-bg-lighter)' : 'var(--color-surface)',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        textAlign: 'center',
                        marginTop: '3rem' // Added margin-top to separate from previous section
                    }}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".fasta,.fna,.ffn,.fa,.txt"
                        style={{ display: 'none' }}
                    />

                    <div style={{ marginBottom: '1.5rem', color: isUploaded ? 'var(--color-success)' : 'var(--color-primary)' }}>
                        {isUploaded ? <ShieldCheck size={64} /> : <Upload size={64} />}
                    </div>

                    {isUploaded ? (
                        <div>
                            <h2 style={{ color: 'var(--color-success)', marginBottom: '0.5rem' }}>Sequences Verified</h2>
                            <p style={{ color: 'var(--color-text-light)' }}>
                                Current File: <strong>{fileName}</strong>
                            </p>
                            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                                <button onClick={(e) => { e.stopPropagation(); navigate('/genes'); }} className="btn">
                                    <Eye size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Explore Repository
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); handleClick(); }} className="btn btn-secondary">
                                    <FileText size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} /> Change Dataset
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <h2 style={{ marginBottom: '1rem' }}>Analyze Genomic Data</h2>
                            <p style={{ fontSize: '1.1rem', color: 'var(--color-text-light)', marginBottom: '0.5rem' }}>
                                Drag and drop your CDS FASTA file here, or click to browse
                            </p>
                            <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                                Supported formats: .fasta, .fna, .ffn, .fa, .txt
                            </p>
                        </div>
                    )}
                </div>
            )}

            {isUploaded && (
                <>
                    <div className="file-info" style={{ marginTop: '3rem' }}>
                        <h3 className="card-title mb-2">📊 Upload Summary</h3>
                        <div className="file-info-grid">
                            <div className="info-item">
                                <span className="info-label">File Name</span>
                                <span className="info-value">{fileName}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">Genes Detected from FASTA</span>
                                <span className="info-value">{geneCount}</span>
                            </div>
                            <div className="info-item">
                                <span className="info-label">Status</span>
                                <span className="info-value" style={{ color: 'var(--color-success)' }}>✓ Ready</span>
                            </div>
                        </div>
                    </div>

                    <div className="card text-center" style={{ marginTop: '2rem' }}>
                        <h3 className="card-title">🧬 Explore Your Genome</h3>
                        <p className="page-description mb-3">
                            Your FASTA file has been parsed successfully. Navigate to different sections to explore
                            genes, metabolic pathways, and reasoning capabilities.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button className="btn btn-primary" onClick={() => navigate('/genes')}>
                                View Genes →
                            </button>
                            <button className="btn btn-primary" onClick={() => navigate('/pathways')}>
                                View Pathways →
                            </button>
                            <button className="btn btn-primary" onClick={() => navigate('/what-if')}>
                                What-If Analysis →
                            </button>
                            <button className="btn btn-primary" onClick={() => navigate('/molecule-discovery')}>
                                Discovery →
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Home;
