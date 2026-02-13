import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGenome } from '../context/GenomeContext';
import iml1515 from '../data/iML1515.json';
import geneReactionMap from '../data/gene_reaction_map.json';
import {
    Search,
    Database,
    ArrowRight,
    Zap,
    TrendingUp,
    Target,
    FlaskConical,
    Activity,
    Info,
    Settings
} from 'lucide-react';

const MetaboliteSearch = () => {
    const navigate = useNavigate();
    const { parsedGenes } = useGenome();
    const [searchTerm, setSearchTerm] = useState('');
    const geneNames = useMemo(() => parsedGenes.map(g => g.gene_name), [parsedGenes]);

    // Pre-map reactions and metabolites for performance
    const metaboliteMap = useMemo(() => {
        const map = {};
        iml1515.metabolites.forEach(m => {
            map[m.id] = { id: m.id, name: m.name };
        });
        return map;
    }, []);

    // Search for metabolites matching the term
    const searchResults = useMemo(() => {
        if (searchTerm.length < 2) return [];

        const term = searchTerm.toLowerCase();
        return iml1515.metabolites
            .filter(m => m.name.toLowerCase().includes(term) || m.id.toLowerCase().includes(term))
            .slice(0, 10); // Limit to top 10 matches for UI
    }, [searchTerm]);

    // Find pathways and details for a selected metabolite
    const getDiscoveryDetails = (metaboliteId) => {
        const producers = iml1515.reactions.filter(r => {
            const coeff = r.metabolites[metaboliteId];
            return coeff && coeff > 0; // Produced
        });

        const pathwaysMap = {};

        producers.forEach(rxn => {
            const pathway = rxn.subsystem;
            if (!pathway) return;

            if (!pathwaysMap[pathway]) {
                pathwaysMap[pathway] = {
                    name: pathway,
                    reactions: [],
                    detectedCount: 0,
                    totalCount: 0
                };
            }

            // Check if this reaction has detected genes in our FASTA
            const mappings = geneReactionMap.filter(m => m.Reaction_ID === rxn.id);
            const isDetected = mappings.some(m => geneNames.includes(m.Gene_Name));

            pathwaysMap[pathway].reactions.push({
                id: rxn.id,
                name: rxn.name,
                isDetected
            });

            if (isDetected) pathwaysMap[pathway].detectedCount++;
            pathwaysMap[pathway].totalCount++;
        });

        return Object.values(pathwaysMap).sort((a, b) => b.detectedCount - a.detectedCount);
    };

    return (
        <div className="main-content">
            <div className="page-header">
                <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Target size={32} color="var(--color-primary)" /> Target Molecule Discovery
                </h1>
                <p className="page-description">
                    Search for specific chemical products (metabolites) and identify the most efficient metabolic pathways in your organism to produce them.
                </p>
            </div>

            <div className="card mb-3" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', color: 'white', border: 'none' }}>
                <div style={{ position: 'relative' }}>
                    <Search size={22} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                    <input
                        type="text"
                        placeholder="Search for a molecule (e.g., Ethanol, Lycopene, Pyruvate)..."
                        className="input"
                        style={{
                            paddingLeft: '3.5rem',
                            width: '100%',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            color: 'white',
                            fontSize: '1.1rem',
                            height: '60px',
                            borderRadius: '12px'
                        }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {searchResults.length > 0 ? (
                    <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {searchResults.map(m => (
                            <button
                                key={m.id}
                                onClick={() => setSearchTerm(m.name)}
                                style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: 'white',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '20px',
                                    fontSize: '0.85rem',
                                    cursor: 'pointer'
                                }}
                            >
                                {m.name}
                            </button>
                        ))}
                    </div>
                ) : searchTerm.length >= 2 && (
                    <div style={{ marginTop: '1rem', fontSize: '0.9rem', opacity: 0.6 }}>
                        No molecules found matching "{searchTerm}"
                    </div>
                )}
            </div>

            {searchTerm && searchResults.some(m => m.name === searchTerm) && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    {(() => {
                        const metabolite = searchResults.find(m => m.name === searchTerm);
                        const pathways = getDiscoveryDetails(metabolite.id);

                        if (pathways.length === 0) {
                            return (
                                <div className="card text-center" style={{ padding: '3rem' }}>
                                    <Info size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                    <h3>No Production Pathways Detected</h3>
                                    <p className="page-description">
                                        This molecule is not directly produced by any currently mapped reactions in this model.
                                    </p>
                                </div>
                            );
                        }

                        return (
                            <>
                                <div className="file-info mb-3">
                                    <div className="file-info-grid">
                                        <div className="info-item">
                                            <span className="info-label">Target Molecule</span>
                                            <span className="info-value">{metabolite.name}</span>
                                        </div>
                                        <div className="info-item">
                                            <span className="info-label">Potential Pathways</span>
                                            <span className="info-value">{pathways.length}</span>
                                        </div>
                                        <div className="info-item">
                                            <span className="info-label">Discovery ID</span>
                                            <span className="info-value">{metabolite.id}</span>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.5rem' }}>
                                    {pathways.map((p, idx) => (
                                        <div key={idx} className="card" style={{
                                            margin: 0,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            borderLeft: idx === 0 ? '5px solid var(--color-success)' : '1px solid var(--color-border)'
                                        }}>
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                                    <h3 className="card-title" style={{ margin: 0, fontSize: '1.1rem' }}>{p.name}</h3>
                                                    {idx === 0 && (
                                                        <span style={{
                                                            fontSize: '0.7rem',
                                                            background: '#dcfce7',
                                                            color: '#166534',
                                                            padding: '0.2rem 0.6rem',
                                                            borderRadius: '12px',
                                                            fontWeight: 'bold',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '0.25rem'
                                                        }}>
                                                            <Zap size={10} /> RECOMMENDED
                                                        </span>
                                                    )}
                                                </div>

                                                <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>{p.detectedCount}/{p.totalCount}</div>
                                                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b' }}>Detected Reactions</div>
                                                    </div>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--color-success)' }}>{Math.round((p.detectedCount / p.totalCount) * 100)}%</div>
                                                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#64748b' }}>Pathway Ready</div>
                                                    </div>
                                                </div>

                                                <div style={{ marginBottom: '1.5rem' }}>
                                                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#64748b' }}>Contributing Reactions:</div>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                        {p.reactions.map(r => (
                                                            <div
                                                                key={r.id}
                                                                style={{
                                                                    fontSize: '0.75rem',
                                                                    padding: '0.25rem 0.6rem',
                                                                    borderRadius: '4px',
                                                                    background: r.isDetected ? '#f1f5f9' : '#f8fafc',
                                                                    color: r.isDetected ? 'var(--color-primary)' : '#94a3b8',
                                                                    border: '1px solid #e2e8f0',
                                                                    textDecoration: r.isDetected ? 'none' : 'line-through'
                                                                }}
                                                            >
                                                                {r.id}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    onClick={() => navigate(`/pathways/${encodeURIComponent(p.name)}`)}
                                                    className="btn btn-secondary"
                                                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                                                >
                                                    View Pathway <ArrowRight size={18} />
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/strategy/${metabolite.id}?name=${encodeURIComponent(metabolite.name)}`)}
                                                    className="btn btn-primary"
                                                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                                                >
                                                    <Settings size={18} /> Optimize Strategy
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        );
                    })()}
                </div>
            )}

            {!searchTerm && (
                <div className="card" style={{ marginTop: '2rem', padding: '3rem', textAlign: 'center' }}>
                    <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>
                        <div style={{ width: '80px', height: '80px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <TrendingUp size={40} color="var(--color-primary)" />
                        </div>
                    </div>
                    <h2 style={{ marginBottom: '1rem' }}>Start Your Production Search</h2>
                    <p className="page-description" style={{ maxWidth: '600px', margin: '0 auto' }}>
                        Enter the name of a molecule you wish to produce. The system will search its entire metabolic network to find all biological routes to synthesis and identify the best-supported pathway based on your organism's genome.
                    </p>
                </div>
            )}
        </div>
    );
};

export default MetaboliteSearch;
