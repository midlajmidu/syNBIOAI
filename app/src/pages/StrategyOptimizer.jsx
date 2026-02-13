import React, { useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useGenome } from '../context/GenomeContext';
import iml1515 from '../data/iML1515.json';
import geneReactionMap from '../data/gene_reaction_map.json';
import {
    Zap,
    ArrowLeft,
    Construction,
    Beaker,
    ArrowUpCircle,
    Ban,
    AlertTriangle,
    CheckCircle2,
    Microscope,
    Settings,
    Lightbulb
} from 'lucide-react';

const StrategyOptimizer = () => {
    const { metaboliteId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { parsedGenes } = useGenome();
    const geneNames = useMemo(() => parsedGenes.map(g => g.gene_name), [parsedGenes]);

    const metaboliteName = new URLSearchParams(location.search).get('name') || metaboliteId;

    const strategy = useMemo(() => {
        if (!metaboliteId) return null;

        // 1. Find the primary production reactions
        const producers = iml1515.reactions.filter(r => r.metabolites[metaboliteId] > 0);

        // 2. Identify the "Target Reactions" (Direct synthesis steps)
        const targetReactions = producers.map(r => {
            const mappings = geneReactionMap.filter(m => m.Reaction_ID === r.id);
            const detected = mappings.filter(m => geneNames.includes(m.Gene_Name));
            return {
                id: r.id,
                name: r.name,
                genes: mappings.map(m => m.Gene_Name),
                detected: detected.map(m => m.Gene_Name),
                precursors: Object.entries(r.metabolites).filter(([m, c]) => c < 0).map(([m, c]) => m)
            };
        });

        // 3. Find "Competing Reactions" (Carbon Leaks)
        // Look at the precursors of our target reactions and see where else they go
        const strategyActions = [];
        const seenLeaks = new Set();

        targetReactions.forEach(tr => {
            tr.precursors.forEach(pre => {
                const leaks = iml1515.reactions.filter(r =>
                    r.metabolites[pre] < 0 && // Uses the precursor
                    r.id !== tr.id && // Not our target reaction
                    r.subsystem !== producers[0]?.subsystem // Not in the same pathway
                ).slice(0, 3); // Take top 3 leaks per precursor to avoid overwhelm

                leaks.forEach(leak => {
                    if (seenLeaks.has(leak.id)) return;
                    seenLeaks.add(leak.id);

                    const mappings = geneReactionMap.filter(m => m.Reaction_ID === leak.id);
                    if (mappings.length > 0) {
                        strategyActions.push({
                            type: 'KNOCKOUT',
                            reaction: leak.id,
                            name: leak.name,
                            targetGene: mappings[0].Gene_Name, // Suggest knocking out the primary gene
                            reason: `Consumes precursor '${pre}' for side-reactions.`,
                            impact: 'Redirects carbon flux toward target synthesis.'
                        });
                    }
                });
            });

            // Add Upregulation suggestions for our target
            tr.genes.forEach(g => {
                const isDetected = geneNames.includes(g);
                strategyActions.push({
                    type: 'UPREGULATE',
                    reaction: tr.id,
                    name: tr.name,
                    targetGene: g,
                    isMissing: !isDetected,
                    reason: isDetected ? 'Primary synthesis enzyme.' : 'CRITICAL: Gene missing in current organism.',
                    impact: isDetected ? 'Increase total turnover rate.' : 'Must be heterologously expressed (Insert from E. coli K-12).'
                });
            });
        });

        return strategyActions;
    }, [metaboliteId, geneNames]);

    const uppers = strategy?.filter(s => s.type === 'UPREGULATE');
    const knockers = strategy?.filter(s => s.type === 'KNOCKOUT');

    return (
        <div className="main-content">
            <div className="page-header">
                <button onClick={() => navigate(-1)} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <ArrowLeft size={18} /> Back to Discovery
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Construction size={40} color="var(--color-warning)" />
                    <div>
                        <h1 className="page-title">Engineering Roadmap: {metaboliteName}</h1>
                        <p className="page-description">Automated genetic modification strategy to maximize production titer and yield.</p>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Column 1: Synthesis Reinforcement */}
                <div>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <ArrowUpCircle color="var(--color-success)" /> Synthesis Reinforcement
                    </h3>
                    {uppers?.map((step, idx) => (
                        <div key={idx} className="card" style={{ borderLeft: `4px solid ${step.isMissing ? 'var(--color-error)' : 'var(--color-success)'}`, marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{step.targetGene}</div>
                                <span style={{ fontSize: '0.7rem', color: step.isMissing ? 'var(--color-error)' : 'var(--color-success)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                    {step.isMissing ? 'Heterologous Insert' : 'Overexpress'}
                                </span>
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.75rem' }}>For: {step.name} ({step.reaction})</div>
                            <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem' }}>
                                <strong>Rationale:</strong> {step.reason}
                                <div style={{ marginTop: '0.25rem', color: 'var(--color-primary)' }}><strong>Predicted Impact:</strong> {step.impact}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Column 2: Carbon Leak Mitigation */}
                <div>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <Ban color="var(--color-error)" /> Carbon Leak Mitigation
                    </h3>
                    {knockers?.length > 0 ? knockers.map((step, idx) => (
                        <div key={idx} className="card" style={{ borderLeft: '4px solid #94a3b8', marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{step.targetGene}</div>
                                <span style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase' }}>Target Knockout</span>
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.75rem' }}>Side Reaction: {step.name}</div>
                            <div style={{ background: '#fff1f2', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem' }}>
                                <strong>Rationale:</strong> {step.reason}
                                <div style={{ marginTop: '0.25rem', color: '#991b1b' }}><strong>Predicted Impact:</strong> {step.impact}</div>
                            </div>
                        </div>
                    )) : (
                        <div className="card text-center" style={{ padding: '2rem', opacity: 0.6 }}>
                            <CheckCircle2 size={32} style={{ margin: '0 auto 1rem' }} />
                            <p>No major side-leak reactions identified for these precursors.</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="card" style={{ marginTop: '2rem', background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#1e40af' }}>
                    <Lightbulb size={20} /> Experimental Guidelines
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginTop: '1rem' }}>
                    <div style={{ fontSize: '0.85rem' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>Priority 1: Missing Genes</div>
                        If a gene is missing (marked red), you cannot produce this molecule. You must clone this gene from a donor strain (e.g. E. coli MG1655).
                    </div>
                    <div style={{ fontSize: '0.85rem' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>Priority 2: Overexpression</div>
                        Use high-copy plasmids or strong promoters (T7, trc) for the genes listed in the green column.
                    </div>
                    <div style={{ fontSize: '0.85rem' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>Priority 3: Precision Knockouts</div>
                        Use CRISPR-Cas9 or Lambda Red Recombineering to disable side-reactions and force carbon flux into your target.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StrategyOptimizer;
