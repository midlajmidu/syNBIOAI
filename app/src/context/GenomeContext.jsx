import React, { createContext, useContext, useState, useEffect } from 'react';
import { parseFasta } from '../utils/fastaParser';
import { getProjects, saveProjects } from '../utils/db';

const GenomeContext = createContext();

export const useGenome = () => {
  const context = useContext(GenomeContext);
  if (!context) {
    throw new Error('useGenome must be used within GenomeProvider');
  }
  return context;
};

export const GenomeProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Load projects from IndexedDB on init
  useEffect(() => {
    const initData = async () => {
      try {
        const savedProjects = await getProjects();
        setProjects(savedProjects);

        const lastActiveId = localStorage.getItem('genescope_active_id');
        if (lastActiveId && savedProjects.some(p => p.id === lastActiveId)) {
          setActiveProjectId(lastActiveId);
        }
      } catch (err) {
        console.error("Failed to load projects from DB:", err);
      } finally {
        setIsLoadingData(false);
      }
    };
    initData();
  }, []);

  // Sync projects to IndexedDB whenever they change
  useEffect(() => {
    if (!isLoadingData) {
      saveProjects(projects).catch(err => {
        console.error("Failed to sync projects to DB:", err);
      });
    }
  }, [projects, isLoadingData]);

  // Sync active project ID to localStorage (small enough for it)
  useEffect(() => {
    if (activeProjectId) {
      localStorage.setItem('genescope_active_id', activeProjectId);
    } else {
      localStorage.removeItem('genescope_active_id');
    }
  }, [activeProjectId]);

  const activeProject = projects.find(p => p.id === activeProjectId) || null;

  const createProject = (name) => {
    const newProject = {
      id: Date.now().toString(),
      name,
      createdAt: new Date().toISOString(),
      parsedGenes: [],
      fileName: '',
      isUploaded: false
    };
    setProjects(prev => [...prev, newProject]);
    setActiveProjectId(newProject.id);
    return newProject.id;
  };

  const deleteProject = (id) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (activeProjectId === id) {
      setActiveProjectId(null);
    }
  };

  const switchProject = (id) => {
    setActiveProjectId(id);
  };

  const handleFileUpload = (file, content) => {
    if (!activeProjectId) return 0;

    try {
      const genes = parseFasta(content);

      setProjects(prev => prev.map(p => {
        if (p.id === activeProjectId) {
          return {
            ...p,
            parsedGenes: genes,
            fileName: file.name,
            isUploaded: true
          };
        }
        return p;
      }));

      return genes.length;
    } catch (error) {
      console.error('Error parsing FASTA:', error);
      return 0;
    }
  };

  const resetUpload = () => {
    if (!activeProjectId) return;
    setProjects(prev => prev.map(p => {
      if (p.id === activeProjectId) {
        return {
          ...p,
          parsedGenes: [],
          fileName: '',
          isUploaded: false
        };
      }
      return p;
    }));
  };

  return (
    <GenomeContext.Provider
      value={{
        projects,
        activeProject,
        activeProjectId,
        isLoadingData,
        createProject,
        deleteProject,
        switchProject,
        parsedGenes: activeProject?.parsedGenes || [],
        geneCount: activeProject?.parsedGenes?.length || 0,
        fileName: activeProject?.fileName || '',
        isUploaded: activeProject?.isUploaded || false,
        handleFileUpload,
        resetUpload,
      }}
    >
      {children}
    </GenomeContext.Provider>
  );
};
