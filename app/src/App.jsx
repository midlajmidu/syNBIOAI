import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { GenomeProvider, useGenome } from './context/GenomeContext';
import Home from './pages/Home';
import Genes from './pages/Genes';
import GeneDetail from './pages/GeneDetail';
import Pathways from './pages/Pathways';
import PathwayDetail from './pages/PathwayDetail';
import WhatIf from './pages/WhatIf';
import Dashboard from './pages/Dashboard';
import MetaboliteSearch from './pages/MetaboliteSearch';
import StrategyOptimizer from './pages/StrategyOptimizer';
import { Box, Target } from 'lucide-react';
import './index.css';

const AppHeader = () => {
  const { isUploaded, activeProject } = useGenome();

  return (
    <header className="app-header" style={{ padding: '0.75rem 2rem' }}>
      <div className="header-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
          <NavLink to="/dashboard" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.3)'
            }}>
              <Box size={22} color="white" />
            </div>
            <div>
              <h1 className="app-title" style={{ fontSize: '1.4rem', letterSpacing: '0.05em', fontWeight: '800', lineHeight: '1', margin: 0 }}>SYNBIOAI</h1>
              <p className="app-subtitle" style={{ margin: 0, fontSize: '0.7rem', opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Synthetic Biology AI</p>
            </div>
          </NavLink>

          {activeProject && (
            <div style={{ height: '30px', width: '1px', background: 'rgba(255,255,255,0.3)' }}></div>
          )}

          {activeProject && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', opacity: 0.7, fontWeight: '700', letterSpacing: '0.05em' }}>Active Project</span>
              <span style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--color-accent)' }}>{activeProject.name}</span>
            </div>
          )}
        </div>
        <nav>
          <ul className="nav-links">
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} ${!activeProject ? 'disabled' : ''}`}>
                Overview
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/genes"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} ${!isUploaded ? 'disabled' : ''}`}
              >
                Genes
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/pathways"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} ${!isUploaded ? 'disabled' : ''}`}
              >
                Pathways
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/what-if"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} ${!isUploaded ? 'disabled' : ''}`}
              >
                What-If
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/molecule-discovery"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} ${!isUploaded ? 'disabled' : ''}`}
              >
                Discovery
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

// Guard component to redirect to dashboard if no project is active
const ProjectGuard = ({ children }) => {
  const { activeProject } = useGenome();
  if (!activeProject) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function AppContent() {
  return (
    <div className="app-container">
      <AppHeader />
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Protected Project Routes */}
        <Route path="/" element={<ProjectGuard><Home /></ProjectGuard>} />
        <Route path="/genes" element={<ProjectGuard><Genes /></ProjectGuard>} />
        <Route path="/genes/:geneName" element={<ProjectGuard><GeneDetail /></ProjectGuard>} />
        <Route path="/pathways" element={<ProjectGuard><Pathways /></ProjectGuard>} />
        <Route path="/pathways/:pathwayName" element={<ProjectGuard><PathwayDetail /></ProjectGuard>} />
        <Route path="/what-if" element={<ProjectGuard><WhatIf /></ProjectGuard>} />
        <Route path="/molecule-discovery" element={<ProjectGuard><MetaboliteSearch /></ProjectGuard>} />
        <Route path="/strategy/:metaboliteId" element={<ProjectGuard><StrategyOptimizer /></ProjectGuard>} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <GenomeProvider>
        <AppContent />
      </GenomeProvider>
    </Router>
  );
}

export default App;
