import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGenome } from '../context/GenomeContext';
import geneSummary from '../data/gene_summary.json';
import geneReactionMap from '../data/gene_reaction_map.json';
import iml1515 from '../data/iML1515.json';
import {
    AlertTriangle,
    Zap,
    Eye,
    X,
    ClipboardList,
    ArrowUpCircle,
    ArrowDownCircle,
    Ban,
    Settings2,
    Dna,
    FlaskConical,
    Search,
    Filter,
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Info,
    GitBranch,
    Activity,
    Microscope,
    Link as LinkIcon,
    Lightbulb,
    HelpCircle
} from 'lucide-react';

/**
 * Advanced Qualitative Reasoning Component
 * Refined for high scientific accuracy and accessibility.
 */
const ReasoningOutput = ({ gene, action, reactions, percentage, pathway, allPathwayReactions, branchPoints, iml1515, geneReactionMap, metaboliteMap }) => {
    const isIncrease = action === "increase";
    const intensity = action === "knockout" ? 100 : percentage;

    // 1. Identify Directly Affected Reactions & Redundancy
    const directImpacts = reactions.map(rid => {
        const rxnData = iml1515.reactions.find(r => r.id === rid);
        const allGenesForRxn = geneReactionMap.filter(row => row.Reaction_ID === rid);
        const uniqueGenes = [...new Set(allGenesForRxn.map(row => row.Gene_Name))];
        const isSingleGene = uniqueGenes.length === 1;

        const sub = rxnData?.metabolites || {};
        const reactants = Object.entries(sub).filter(([m, c]) => c < 0).map(([m, c]) => `${Math.abs(c) === 1 ? '' : Math.abs(c) + ' '}${metaboliteMap[m] || m}`);
        const products = Object.entries(sub).filter(([m, c]) => c > 0).map(([m, c]) => `${c === 1 ? '' : c + ' '}${metaboliteMap[m] || m}`);
        const eq = `${reactants.join(' + ')} ⇌ ${products.join(' + ')}`;

        return {
            id: rid,
            name: rxnData?.name || rid,
            isSingleGene,
            redundancy: isSingleGene ? "Critical Single-gene step" : `${uniqueGenes.length} alternative enzymes exist`,
            equation: eq,
            alternativeGenes: uniqueGenes.filter(g => g !== gene)
        };
    });

    const singleGeneAffectedCount = directImpacts.filter(i => i.isSingleGene).length;

    const sectionTitleStyle = {
        fontSize: '0.9rem',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: 'var(--color-primary)',
        marginBottom: '0.75rem',
        borderBottom: '1px solid var(--color-border)',
        paddingBottom: '0.25rem',
        marginTop: '1.5rem'
    };

    const itemStyle = {
        background: 'rgba(0,0,0,0.02)',
        padding: '1rem',
        borderRadius: '8px',
        marginBottom: '0.75rem',
        fontSize: '0.9rem',
        border: '1px solid rgba(0,0,0,0.05)'
    };

    return (
        <div>
            <div style={{ ...sectionTitleStyle, marginTop: 0 }}>Impact on Chemical Steps 🧪</div>
            {directImpacts.map(impact => (
                <div key={impact.id} style={itemStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--color-primary)' }}>{impact.name}</div>
                        <span style={{
                            fontSize: '0.7rem',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            background: impact.isSingleGene ? '#fee2e2' : '#dcfce7',
                            color: impact.isSingleGene ? '#991b1b' : '#166534',
                            fontWeight: 'bold'
                        }}>
                            {impact.isSingleGene ? '⚠️ CRITICAL PIECE' : '💎 HAS BACKUPS'}
                        </span>
                    </div>

                    <div style={{ fontSize: '0.9rem', lineHeight: '1.6', color: '#334155' }}>
                        <p style={{ marginBottom: '0.5rem' }}>
                            <strong>Analysis of this step:</strong> {action === "increase" ? (
                                `By boosting ${gene}, you are essentially 'oiling the gears' for the conversion named "${impact.name}". This ensures that whenever chemicals arrive at this step, they are processed nearly instantly. This reduces the risk of the pathway getting stuck or becoming a bottleneck.`
                            ) : action === "knockout" ? (
                                impact.isSingleGene
                                    ? `This is a complete stop. Because no other instructions (genes) exist to perform "${impact.name}", the entire production line breaks here. Materials will build up behind this step, and NOTHING will flow to the next steps of the pathway.`
                                    : `Even with ${gene} removed, the conversion "${impact.name}" can still happen because backup genes (${impact.alternativeGenes.join(', ')}) are present. However, the 'machine' is now running with fewer parts, so it might struggle to handle heavy loads.`
                            ) : (
                                impact.isSingleGene
                                    ? `As you lower the amount of ${gene}, the reaction "${impact.name}" becomes a major bottleneck. Since there are no backups, the flow of chemicals through this specific point will drop significantly, slowing down the entire biological pipeline.`
                                    : `While you've slowed down one part of the machinery for "${impact.name}", the backup genes (${impact.alternativeGenes.join(', ')}) will try to compensate. The reaction will continue, but the overall efficiency of this step will decrease.`
                            )}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            Reaction ID: {impact.id}
                        </p>
                    </div>
                </div>
            ))}

            <div style={sectionTitleStyle}>Pathway Health Check 🩺</div>
            <div style={itemStyle}>
                <div style={{ marginBottom: '0.5rem' }}>This gene is like a <strong>{singleGeneAffectedCount > 0 ? 'Major Intersection' : 'Local Street'}</strong> in your pathway.</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    {singleGeneAffectedCount > 0
                        ? `Because it controls ${singleGeneAffectedCount} reactions that have NO other genes, it is a "Vulnerability Point." If it fails, those specific chemical conversions stop.`
                        : "This gene has backup systems (other genes) for all its tasks, making the pathway more stable."}
                </div>
            </div>

            <div style={sectionTitleStyle}>Global Ripple Effects (Collateral Damage) 🌊</div>
            <div style={{ ...itemStyle, background: '#fdf2f2', border: '1px solid #fecaca' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#991b1b' }}>
                    <AlertTriangle size={18} /> Potential Off-Target Impacts
                </h4>
                {branchPoints.crossPathwayGenes[gene]?.length > 0 ? (
                    <div style={{ fontSize: '0.85rem', color: '#7f1d1d' }}>
                        <p style={{ marginBottom: '0.75rem' }}>
                            <strong>Warning:</strong> The gene <strong>{gene}</strong> is "Pleiotropic"—meaning it has jobs in multiple parts of the cell. Changing it here will also affect:
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
                            {branchPoints.crossPathwayGenes[gene].map(p => (
                                <span key={p} style={{ background: 'white', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid #fecaca', fontWeight: 'bold', fontSize: '0.75rem' }}>
                                    {p}
                                </span>
                            ))}
                        </div>
                        <p style={{ fontSize: '0.8rem', fontStyle: 'italic' }}>
                            If you {action} this gene to help <strong>{pathway}</strong>, you might accidentally break or over-stress the systems listed above. In the lab, this often looks like slow growth or unexpected chemical waste.
                        </p>
                    </div>
                ) : (
                    <div style={{ fontSize: '0.85rem', color: '#166534' }}>
                        <p><strong>Safe Bet:</strong> This gene appears to be specific to this pathway. Perturbing it is unlikely to cause major damage to other metabolic subsystems.</p>
                    </div>
                )}
            </div>

            <div style={{
                background: isIncrease ? '#f0fdf4' : '#fef2f2',
                padding: '1.25rem',
                borderRadius: '12px',
                borderLeft: `5px solid ${isIncrease ? 'var(--color-success)' : 'var(--color-error)'}`,
                fontSize: '0.95rem',
                marginTop: '1.5rem',
                color: 'var(--color-text)',
                lineHeight: '1.6'
            }}>
                <div style={{ fontWeight: 'bold', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Lightbulb size={20} color={isIncrease ? 'var(--color-success)' : 'var(--color-error)'} /> 💡 Simple Takeaway for the Lab
                </div>
                {isIncrease ? (
                    `You are trying to "Pump Up" the pathway. By increasing ${gene}, you are clearing bottlenecks. Think of it as opening a valve to let more liquid flow. Good for making more product, but watch out if the cell runs out of energy (ATP) from working too hard!`
                ) : (
                    `You are "Slowing Down" the flow. Since ${gene} is shared with ${branchPoints.crossPathwayGenes[gene]?.length || 0} other systems, this might save energy for the cell, but could also starve other critical processes of their needed chemicals.`
                )}
            </div>
        </div>
    );
};

const PathwayDetail = () => {
    const { pathwayName } = useParams();
    const navigate = useNavigate();
    const { parsedGenes } = useGenome();
    const [activeTab, setActiveTab] = useState('genes');
    const [whatIfResult, setWhatIfResult] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [exploringGene, setExploringGene] = useState(null);
    const [exploringReaction, setExploringReaction] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [percentage, setPercentage] = useState(50);
    const itemsPerPage = 12;

    const decodedPathwayName = decodeURIComponent(pathwayName);
    const geneNamesInFasta = useMemo(() => parsedGenes.map(g => g.gene_name), [parsedGenes]);

    const metaboliteMap = useMemo(() => {
        const map = {};
        iml1515.metabolites.forEach(m => { map[m.id] = m.name; });
        return map;
    }, []);

    const allPathwayReactionsDetail = useMemo(() => {
        const rxns = iml1515.reactions.filter(r => r.subsystem === decodedPathwayName);
        return rxns.map(rxn => {
            const mappings = geneReactionMap.filter(row => row.Reaction_ID === rxn.id);
            const linkedGenes = [...new Set(mappings.map(m => m.Gene_Name))];
            const detected = linkedGenes.filter(g => geneNamesInFasta.includes(g));
            return {
                Reaction_ID: rxn.id,
                Reaction_Name: rxn.name,
                Pathway: rxn.subsystem,
                Genes: linkedGenes,
                DetectedGenes: detected,
                Stoichiometry: rxn.metabolites,
                GPR: mappings[0]?.GPR || ""
            };
        });
    }, [decodedPathwayName, geneNamesInFasta]);

    const allPathwayGenesDetail = useMemo(() => {
        const genesMap = {};
        allPathwayReactionsDetail.forEach(rxn => {
            rxn.Genes.forEach(gName => {
                if (!genesMap[gName]) {
                    genesMap[gName] = {
                        gene: gName,
                        reactions: [],
                        numReactions: 0,
                        isDetected: geneNamesInFasta.includes(gName)
                    };
                }
                if (!genesMap[gName].reactions.includes(rxn.Reaction_ID)) {
                    genesMap[gName].reactions.push(rxn.Reaction_ID);
                    genesMap[gName].numReactions++;
                }
            });
        });
        return Object.values(genesMap).sort((a, b) => b.numReactions - a.numReactions);
    }, [allPathwayReactionsDetail, geneNamesInFasta]);

    const pathwayReactions = useMemo(() => allPathwayReactionsDetail.map(r => r.Reaction_ID), [allPathwayReactionsDetail]);

    const branchPointAnalysis = useMemo(() => {
        const analysis = { sharedReactions: {}, crossPathwayGenes: {} };
        const gRxnToP = {};
        const gGeneToP = {};
        geneReactionMap.forEach(row => {
            if (!row.Pathway) return;
            if (!gRxnToP[row.Reaction_ID]) gRxnToP[row.Reaction_ID] = new Set();
            gRxnToP[row.Reaction_ID].add(row.Pathway);
            if (!gGeneToP[row.Gene_Name]) gGeneToP[row.Gene_Name] = new Set();
            gGeneToP[row.Gene_Name].add(row.Pathway);
        });
        pathwayReactions.forEach(rid => {
            const others = Array.from(gRxnToP[rid] || []).filter(p => p !== decodedPathwayName);
            if (others.length > 0) analysis.sharedReactions[rid] = others;
        });
        allPathwayGenesDetail.forEach(g => {
            const others = Array.from(gGeneToP[g.gene] || []).filter(p => p !== decodedPathwayName);
            if (others.length > 0) analysis.crossPathwayGenes[g.gene] = others;
        });
        return analysis;
    }, [pathwayReactions, allPathwayGenesDetail, decodedPathwayName]);

    const genePrioritization = useMemo(() => {
        return allPathwayGenesDetail.map(g => {
            let priority = 3, label = "⚪ Normal Impact", reason = "Backup genes exist for this step";
            if (g.numReactions >= 2) {
                priority = 1; label = "🔴 Core Controller"; reason = `Controls ${g.numReactions} different steps`;
            } else {
                const isBottleneck = g.reactions.some(rid => {
                    const rData = allPathwayReactionsDetail.find(rxn => rxn.Reaction_ID === rid);
                    return rData && rData.Genes.length === 1;
                });
                if (isBottleneck) {
                    priority = 2; label = "🟡 Bottleneck"; reason = "The only gene for this reaction";
                }
            }
            return { ...g, priority, priorityLabel: label, reason };
        }).sort((a, b) => {
            if (a.isDetected !== b.isDetected) return b.isDetected ? 1 : -1;
            return a.priority - b.priority || b.numReactions - a.numReactions;
        });
    }, [allPathwayGenesDetail, allPathwayReactionsDetail]);

    const filteredGenes = useMemo(() => {
        let filtered = genePrioritization;
        if (searchTerm) {
            filtered = filtered.filter(g =>
                g.gene.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (geneSummary.find(s => s.Gene_Name === g.gene)?.Product || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        if (priorityFilter !== 'all') {
            const pMap = { high: 1, bottleneck: 2, lower: 3 };
            filtered = filtered.filter(g => g.priority === pMap[priorityFilter]);
        }
        return filtered;
    }, [genePrioritization, searchTerm, priorityFilter]);

    const totalPages = Math.ceil(filteredGenes.length / itemsPerPage);
    const paginatedGenes = filteredGenes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const pathwayLimitation = useMemo(() => {
        const total = allPathwayReactionsDetail.length;
        const bottlenecks = allPathwayReactionsDetail.filter(r => r.Genes.length === 1).length;
        const ratio = total > 0 ? (bottlenecks / total) * 100 : 0;
        return { total, bottlenecks, ratio: ratio.toFixed(0) };
    }, [allPathwayReactionsDetail]);

    const runWhatIf = (geneData, action, pct) => {
        setWhatIfResult({ gene: geneData.gene, action, percentage: pct, reactions: geneData.reactions, pathway: decodedPathwayName });
    };

    if (allPathwayReactionsDetail.length === 0) {
        return <div className="main-content"><div className="card">Pathway not found.</div></div>;
    }

    return (
        <div className="main-content">
            <div className="page-header">
                <button onClick={() => navigate('/pathways')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <ArrowLeft size={18} /> Back
                </button>
                <h1 className="page-title">{decodedPathwayName}</h1>
                <p className="page-description">Detailed metabolic analysis and easy-to-understand simulation tools.</p>
            </div>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 className="card-title">📊 Pathway Summary</h2>
                <div className="file-info-grid">
                    <div className="info-item">
                        <span className="info-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>Chemical Steps <HelpCircle size={14} title="Total reactions in this pathway" /></span>
                        <span className="info-value">{allPathwayReactionsDetail.length}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Total Genes</span>
                        <span className="info-value">{allPathwayGenesDetail.length}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Detected in Your File</span>
                        <span className="info-value">{geneNamesInFasta.filter(g => allPathwayGenesDetail.some(pg => pg.gene === g)).length}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>Fragility <HelpCircle size={14} title="How many steps depend on a single gene. Higher % means more sensitive." /></span>
                        <span className="info-value" style={{ color: Number(pathwayLimitation.ratio) > 50 ? 'var(--color-error)' : 'inherit' }}>{pathwayLimitation.ratio}%</span>
                    </div>
                </div>
            </div>

            <div className="tab-container" style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', padding: '0.25rem', background: '#f1f5f9', borderRadius: '12px', width: 'fit-content' }}>
                <button onClick={() => setActiveTab('genes')} className={`tab-item ${activeTab === 'genes' ? 'active' : ''}`} style={{ padding: '0.6rem 1.2rem', borderRadius: '10px', border: 'none', cursor: 'pointer', background: activeTab === 'genes' ? 'white' : 'transparent', fontWeight: 'bold' }}>
                    🧬 Genes ({allPathwayGenesDetail.length})
                </button>
                <button onClick={() => setActiveTab('reactions')} className={`tab-item ${activeTab === 'reactions' ? 'active' : ''}`} style={{ padding: '0.6rem 1.2rem', borderRadius: '10px', border: 'none', cursor: 'pointer', background: activeTab === 'reactions' ? 'white' : 'transparent', fontWeight: 'bold' }}>
                    ⚗️ Reactions ({allPathwayReactionsDetail.length})
                </button>
            </div>

            {activeTab === 'genes' && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <div className="card">
                        <div className="search-bar" style={{ marginBottom: '1.5rem' }}>
                            <Search size={18} className="search-icon" />
                            <input type="text" placeholder="Search genes by name or function..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="search-input" />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                            {paginatedGenes.map(g => (
                                <div key={g.gene} className="card" style={{
                                    margin: 0,
                                    padding: '1.25rem',
                                    borderLeft: `4px solid ${g.priority === 1 ? '#ef4444' : g.priority === 2 ? '#f59e0b' : '#3b82f6'}`,
                                    opacity: g.isDetected ? 1 : 0.7,
                                    background: g.isDetected ? 'white' : '#f8fafc'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--color-primary)' }}>{g.gene}</div>
                                            <div style={{ fontSize: '0.75rem', color: g.isDetected ? 'var(--color-success)' : 'var(--color-text-light)', fontWeight: 'bold', marginTop: '0.2rem' }}>
                                                {g.isDetected ? '✅ FOUND' : '⚪ NOT FOUND'}
                                            </div>
                                        </div>
                                        <button onClick={() => setExploringGene(g)} className="btn-icon" style={{ padding: '0.4rem', borderRadius: '50%', background: '#f1f5f9' }}><Eye size={18} /></button>
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.5rem' }}>{g.priorityLabel}</div>
                                    <div style={{ fontSize: '0.75rem', marginTop: '0.4rem' }}>{g.numReactions} job{g.numReactions !== 1 ? 's' : ''} in the pathway</div>
                                </div>
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
                                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="btn btn-secondary"><ChevronLeft size={18} /></button>
                                <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Page {currentPage} of {totalPages}</span>
                                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="btn btn-secondary"><ChevronRight size={18} /></button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'reactions' && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <div className="card">
                        <h2 className="card-title">⚗️ Reactions (Steps)</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
                            {allPathwayReactionsDetail.map(r => (
                                <div key={r.Reaction_ID} className="card" style={{ margin: 0, padding: '1.25rem', background: '#f8fafc' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--color-primary)' }}>{r.Reaction_ID}</div>
                                        <button onClick={() => setExploringReaction(r.Reaction_ID)} className="btn-icon" style={{ padding: '0.4rem', borderRadius: '50%', background: 'white' }}><Eye size={18} /></button>
                                    </div>
                                    <div style={{ fontSize: '0.9rem', marginTop: '0.5rem', fontWeight: '500' }}>{r.Reaction_Name}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>Managed by: {r.Genes.join(', ')}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Gene Detail Modal */}
            {exploringGene && (
                <div className="modal-overlay" onClick={() => setExploringGene(null)}>
                    <div className="card modal-content" style={{ maxWidth: '700px', width: '95%', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <button onClick={() => setExploringGene(null)} className="modal-close"><X /></button>
                        <h2 style={{ fontSize: '1.8rem', color: 'var(--color-primary)', marginBottom: '0.5rem' }}>{exploringGene.gene}</h2>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <span style={{ padding: '0.3rem 0.8rem', borderRadius: '20px', background: '#f1f5f9', fontSize: '0.85rem', fontWeight: 'bold' }}>{exploringGene.priorityLabel}</span>
                        </div>

                        <div className="detail-section" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ClipboardList size={18} /> What does this gene do?</h3>
                            <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                <p style={{ marginBottom: '0.75rem' }}><strong>Official Name:</strong> {geneSummary.find(s => s.Gene_Name === exploringGene.gene)?.Product || 'Enzyme complex subunit'}</p>
                                <div style={{ background: '#fffbeb', borderLeft: '4px solid #f59e0b', padding: '0.75rem', borderRadius: '4px' }}>
                                    <p style={{ fontSize: '0.9rem', color: '#92400e', fontWeight: '600' }}>Simple Explanation:</p>
                                    <p style={{ fontSize: '0.9rem', color: '#1e293b', marginTop: '0.2rem' }}>
                                        {exploringGene.gene} is a set of instructions used by the cell to build an "enzyme" (a biological machine).
                                        This machine is used to process chemicals in <strong>{exploringGene.numReactions} different steps</strong> in this specific pathway.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="detail-section" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><LinkIcon size={18} /> The Reactions It Manages</h3>
                            <div style={{ display: 'grid', gap: '0.75rem' }}>
                                {exploringGene.reactions.map(rid => {
                                    const rxn = allPathwayReactionsDetail.find(r => r.Reaction_ID === rid);
                                    return (
                                        <div key={rid} style={{ background: '#1e293b', color: '#cbd5e1', padding: '1rem', borderRadius: '8px', fontSize: '0.85rem' }}>
                                            <div style={{ color: '#60a5fa', fontWeight: 'bold', marginBottom: '0.25rem' }}>ID: {rid}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.5rem' }}>Name: {rxn?.Reaction_Name}</div>
                                            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '4px', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                                {(() => {
                                                    const sub = rxn?.Stoichiometry || {};
                                                    const reactants = Object.entries(sub).filter(([m, c]) => c < 0).map(([m, c]) => `${Math.abs(c) === 1 ? '' : Math.abs(c) + ' '}${metaboliteMap[m] || m}`);
                                                    const products = Object.entries(sub).filter(([m, c]) => c > 0).map(([m, c]) => `${c === 1 ? '' : c + ' '}${metaboliteMap[m] || m}`);
                                                    return `${reactants.join(' + ')} ⇌ ${products.join(' + ')}`;
                                                })()}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="detail-section">
                            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Settings2 size={18} /> Simulation Center</h3>
                            <div style={{ background: '#f1f5f9', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>Select an action below to see what happens to the whole pathway if you change this gene.</p>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: '600' }}>Intensity (How big is the change?)</span>
                                        <span style={{ fontWeight: 'bold', color: 'var(--color-primary)', background: 'white', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>{percentage}%</span>
                                    </div>
                                    <input type="range" min="10" max="100" step="10" value={percentage} onChange={e => setPercentage(e.target.value)} style={{ width: '100%', accentColor: 'var(--color-primary)' }} />
                                </div>
                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <button onClick={() => runWhatIf(exploringGene, 'increase', percentage)} className="btn" style={{ background: '#dcfce7', color: '#166534', flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', height: 'auto', border: '1px solid #bbf7d0' }}>
                                        <ArrowUpCircle size={24} /> <span style={{ fontWeight: 'bold', marginTop: '0.4rem' }}>Boost Gene</span>
                                        <span style={{ fontSize: '0.65rem', opacity: 0.8 }}>Speed up reactions</span>
                                    </button>
                                    <button onClick={() => runWhatIf(exploringGene, 'decrease', percentage)} className="btn" style={{ background: '#fef3c7', color: '#92400e', flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', height: 'auto', border: '1px solid #fde68a' }}>
                                        <ArrowDownCircle size={18} /> <span style={{ fontWeight: 'bold', marginTop: '0.4rem' }}>Lower Gene</span>
                                        <span style={{ fontSize: '0.65rem', opacity: 0.8 }}>Slow down reactions</span>
                                    </button>
                                    <button onClick={() => runWhatIf(exploringGene, 'knockout', 100)} className="btn" style={{ background: '#fee2e2', color: '#991b1b', flex: 1, display: 'flex', flexDirection: 'column', padding: '1rem', height: 'auto', border: '1px solid #fecaca' }}>
                                        <Ban size={24} /> <span style={{ fontWeight: 'bold', marginTop: '0.4rem' }}>Remove Gene</span>
                                        <span style={{ fontSize: '0.65rem', opacity: 0.8 }}>Block reactions</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Reaction Detail Modal */}
            {exploringReaction && (
                <div className="modal-overlay" onClick={() => setExploringReaction(null)}>
                    <div className="card modal-content" style={{ maxWidth: '650px', width: '90%', padding: '2rem' }} onClick={e => e.stopPropagation()}>
                        <button onClick={() => setExploringReaction(null)} className="modal-close"><X /></button>
                        <h2 style={{ fontSize: '1.5rem', color: 'var(--color-primary)', marginBottom: '1.5rem' }}>{exploringReaction}</h2>
                        <div style={{ background: '#1a202c', color: '#e2e8f0', padding: '1.5rem', borderRadius: '12px', fontFamily: 'monospace', fontSize: '1rem', lineHeight: '1.6' }}>
                            {(() => {
                                const rxn = iml1515.reactions.find(r => r.id === exploringReaction);
                                if (!rxn) return "No data available";
                                const reactants = Object.entries(rxn.metabolites).filter(([m, c]) => c < 0).map(([m, c]) => `${Math.abs(c) === 1 ? '' : Math.abs(c) + ' '}${metaboliteMap[m] || m}`);
                                const products = Object.entries(rxn.metabolites).filter(([m, c]) => c > 0).map(([m, c]) => `${c === 1 ? '' : c + ' '}${metaboliteMap[m] || m}`);
                                return (
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ color: '#60a5fa' }}>{reactants.join(' + ')}</div>
                                        <div style={{ margin: '0.5rem 0', color: '#94a3b8' }}>⇌</div>
                                        <div style={{ color: '#4ade80' }}>{products.join(' + ')}</div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}

            {/* What-If Result Modal */}
            {whatIfResult && (
                <div className="modal-overlay" onClick={() => setWhatIfResult(null)}>
                    <div className="card modal-content" style={{ maxWidth: '800px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <button onClick={() => setWhatIfResult(null)} className="modal-close"><X /></button>
                        <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <Activity size={24} color="var(--color-primary)" /> Simulation Result
                        </h2>
                        <div style={{ background: '#f1f5f9', padding: '1.25rem', borderRadius: '10px', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                                <div><label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Selected Gene</label><div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{whatIfResult.gene}</div></div>
                                <div><label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Your Action</label><div style={{ fontWeight: 'bold', fontSize: '1.1rem', textTransform: 'capitalize' }}>{whatIfResult.action === 'increase' ? 'Boosting ⬆️' : whatIfResult.action === 'decrease' ? 'Lowering ⬇️' : 'Removing ❌'}</div></div>
                                <div><label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Change Amount</label><div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{whatIfResult.percentage}%</div></div>
                            </div>
                        </div>
                        <ReasoningOutput {...whatIfResult} allPathwayReactions={pathwayReactions} branchPoints={branchPointAnalysis} iml1515={iml1515} geneReactionMap={geneReactionMap} metaboliteMap={metaboliteMap} />
                    </div>
                </div>
            )}

            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .tab-item.active { box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); border: 1px solid #e2e8f0; }
                .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; alignItems: center; justifyContent: center; z-index: 10000; padding: 1rem; }
                .modal-content { position: relative; animation: modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); border-top: 5px solid var(--color-primary); }
                .modal-close { position: absolute; top: 1rem; right: 1rem; background: none; border: none; cursor: pointer; color: #64748b; padding: 0.5rem; transition: background 0.2s; border-radius: 50%; }
                .modal-close:hover { background: #f1f5f9; }
                input[type=range] { -webkit-appearance: none; background: #e2e8f0; height: 8px; borderRadius: 4px; }
                @keyframes modalIn { from { opacity: 0; transform: scale(0.95) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
            `}</style>
        </div>
    );
};

export default PathwayDetail;
