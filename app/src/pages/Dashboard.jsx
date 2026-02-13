import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGenome } from '../context/GenomeContext';
import { Plus, Folder, Trash2, ArrowRight, Calendar, Box } from 'lucide-react';

const Dashboard = () => {
    const { projects, createProject, deleteProject, switchProject } = useGenome();
    const [isCreating, setIsCreating] = useState(false);
    const [projectName, setProjectName] = useState('');
    const navigate = useNavigate();

    const handleCreateProject = (e) => {
        e.preventDefault();
        if (projectName.trim()) {
            const id = createProject(projectName);
            setProjectName('');
            setIsCreating(false);
            navigate('/'); // Go to active project home
        }
    };

    const handleEnterProject = (id) => {
        switchProject(id);
        navigate('/');
    };

    return (
        <div className="main-content">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 className="page-title">Project Dashboard</h1>
                    <p className="page-description">Manage your metabolic intelligence projects and genomic datasets.</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => setIsCreating(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Plus size={18} /> New Project
                </button>
            </div>

            {isCreating && (
                <div className="card" style={{ marginBottom: '2rem', borderTop: '4px solid var(--color-primary)' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Create New Project</h3>
                    <form onSubmit={handleCreateProject} style={{ display: 'flex', gap: '1rem' }}>
                        <input
                            type="text"
                            placeholder="Enter project name (e.g., Strain modification study #102)"
                            className="form-select"
                            style={{ flex: 1 }}
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            autoFocus
                        />
                        <button type="submit" className="btn btn-primary">Create</button>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsCreating(false)}>Cancel</button>
                    </form>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {projects.map((project) => (
                    <div
                        key={project.id}
                        className="card project-card"
                        style={{
                            padding: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            transition: 'transform 0.2s',
                            cursor: 'default'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ background: 'var(--color-bg)', padding: '0.6rem', borderRadius: '12px', color: 'var(--color-primary)' }}>
                                <Folder size={24} />
                            </div>
                            <button
                                onClick={() => deleteProject(project.id)}
                                style={{ background: 'transparent', border: 'none', color: '#ff4d4d', cursor: 'pointer', padding: '0.4rem' }}
                                title="Delete Project"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>

                        <div>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>{project.name}</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--color-text-light)' }}>
                                <Calendar size={14} /> Created {new Date(project.createdAt).toLocaleDateString()}
                            </div>
                        </div>

                        <div style={{
                            background: 'var(--color-bg)',
                            padding: '1rem',
                            borderRadius: '8px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Status</span>
                                <span className={`badge ${project.isUploaded ? 'badge-metabolic' : 'badge-nonmetabolic'}`}>
                                    {project.isUploaded ? 'Sequence Ready' : 'Pending Upload'}
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Genes</span>
                                <span style={{ fontSize: '0.85rem' }}>{project.parsedGenes.length} detected</span>
                            </div>
                        </div>

                        <button
                            className="btn btn-primary"
                            style={{ width: '100%', marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                            onClick={() => handleEnterProject(project.id)}
                        >
                            Enter Project <ArrowRight size={18} />
                        </button>
                    </div>
                ))}

                {projects.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', background: '#f8fafc', borderRadius: '12px', border: '2px dashed #e2e8f0' }}>
                        <Box size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                        <h3 style={{ color: '#64748b' }}>No projects yet</h3>
                        <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>Create your first project to start analyzing genomic sequences.</p>
                        <button className="btn btn-primary" onClick={() => setIsCreating(true)}>
                            Create New Project
                        </button>
                    </div>
                )}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .project-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
                }
            ` }} />
        </div>
    );
};

export default Dashboard;
