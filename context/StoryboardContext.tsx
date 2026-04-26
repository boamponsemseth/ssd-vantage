
import React, { createContext, useState, useCallback, ReactNode, useEffect, useContext, useRef } from 'react';
import { ModuleInstance, VantageMode, ModuleType, Snapshot } from '../types';
import { AVAILABLE_MODULES } from '../constants';
import { ReportContext } from './ReportContext';
import { AuthContext } from './AuthContext';

export interface StoryboardContextType {
  reportId: string | null; // null for the default vantage board
  modules: ModuleInstance[];
  mode: VantageMode;
  snapshots: Snapshot[];
  activeSnapshotId: string | null;
  highlightedItemId: string | null;
  setHighlightedItemId: (id: string | null) => void;
  addModule: (type: ModuleType) => void;
  removeModule: (id: string) => void;
  updateModule: (id: string, updates: Partial<ModuleInstance>) => void;
  moveModule: (dragIndex: number, hoverIndex: number) => void;
  setMode: (mode: VantageMode) => void;
  createSnapshot: (name: string) => void;
  viewSnapshot: (id: string | null) => void;
  isPresentationMode: boolean;
  setIsPresentationMode: (isPresentationMode: boolean) => void;
}


export const StoryboardContext = createContext<StoryboardContextType | undefined>(undefined);

interface StoryboardProviderProps {
    children: ReactNode;
    reportId: string | null;
}

export const StoryboardProvider: React.FC<StoryboardProviderProps> = ({ children, reportId }) => {
  const { reports, updateReport } = useContext(ReportContext)!;
  
  const [modules, setModules] = useState<ModuleInstance[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  
  // Default to meeting mode for everyone. Permissions control ability to switch.
  const [mode, setMode] = useState<VantageMode>('meeting');
  
  const [activeSnapshotId, setActiveSnapshotId] = useState<string | null>(null);
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  
  const isInitialLoad = useRef(true);

  // Effect 1: Load data from ReportContext when reportId changes.
  useEffect(() => {
    isInitialLoad.current = true;
    if (reportId) {
        const currentReport = reports.find(r => r.id === reportId);
        if (currentReport) {
            setModules(currentReport.modules);
            setSnapshots(currentReport.snapshots);
        } else {
            setModules([]);
            setSnapshots([]);
        }
    }
  }, [reportId, reports]);

  // Effect 2: Persist local changes back to ReportContext.
  useEffect(() => {
    if (isInitialLoad.current) {
        isInitialLoad.current = false;
        return;
    }

    if (reportId) {
        const contextReport = reports.find(r => r.id === reportId);
        if (contextReport && (contextReport.modules !== modules || contextReport.snapshots !== snapshots)) {
             updateReport(reportId, { modules, snapshots });
        }
    }
  }, [modules, snapshots, reportId, updateReport, reports]);


  const addModule = useCallback((type: ModuleType) => {
    const moduleDef = AVAILABLE_MODULES.find(m => m.type === type);
    if (!moduleDef) return;

    let initialData = {};
     if (type === ModuleType.SWOT_ANALYSIS) { initialData = { strengths: [], weaknesses: [], opportunities: [], threats: [] }; }
     if (type === ModuleType.ROAD_MAP) { initialData = { items: [] }; }
     if (type === ModuleType.MULTIMEDIA_TEXT) { initialData = { blocks: [] }; }
     if (type === ModuleType.RISK_MANAGEMENT) { initialData = { risks: [] }; }
     if (type === ModuleType.RECOMMENDATIONS) { initialData = { recommendations: [] }; }
     if (type === ModuleType.METRICS) { initialData = { groups: [] }; }
     if (type === ModuleType.GOALS) { initialData = { objectives: [] }; }
     if (type === ModuleType.GOAL_REVIEW) { initialData = { selectedObjectiveIds: [] }; }
     if (type === ModuleType.BUDGET) { initialData = { periods: [] }; }
     if (type === ModuleType.MILESTONES) { initialData = { milestones: [], view: 'vertical' }; }
     if (type === ModuleType.SCORE_COMPARISON) { initialData = { comparisons: [] }; }
     if (type === ModuleType.HISTORICAL_TIMELINE) { initialData = { timelines: [] }; }
     if (type === ModuleType.MEETING_AGENDA) { initialData = { items: [] }; }
     if (type === ModuleType.COMPANY_VISION_MISSION) { initialData = { vision: '', mission: '' }; }
     if (type === ModuleType.COMPANY_DETAILS) { initialData = { internalCulture: '', externalPerception: '', clientEngagement: '', revenueGeneration: '' }; }

    // Special case: Company Header should not have a default title "Company Header"
    // It should be blank so the user can choose to set one or leave it empty.
    const defaultTitle = type === ModuleType.COMPANY_HEADER ? '' : moduleDef.name;

    const newModule: ModuleInstance = {
      id: `module-${type}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: moduleDef.type,
      title: defaultTitle,
      isVisible: true,
      data: initialData,
    };
    
    setModules(prev => [...prev, newModule]);
  }, []);

  const removeModule = useCallback((id: string) => {
    setModules(prev => prev.filter(m => m.id !== id));
  }, []);

  const updateModule = useCallback((id: string, updates: Partial<ModuleInstance>) => {
    setModules(prev => prev.map(m => (m.id === id ? { ...m, ...updates } : m)));
  }, []);

  const moveModule = useCallback((dragIndex: number, hoverIndex: number) => {
    setModules(prev => {
      const newModules = [...prev];
      if (dragIndex === hoverIndex) return newModules;
      const [movedItem] = newModules.splice(dragIndex, 1);
      newModules.splice(hoverIndex, 0, movedItem);
      return newModules;
    });
  }, []);

  const createSnapshot = useCallback((name: string) => {
    if (!name.trim()) { alert("Snapshot name cannot be empty."); return; }
    const newSnapshot: Snapshot = {
        id: `snapshot-${Date.now()}`,
        name,
        createdAt: new Date().toISOString(),
        modules: JSON.parse(JSON.stringify(modules)), // Deep copy
    };
    setSnapshots(prev => [newSnapshot, ...prev]);
  }, [modules]);

  const viewSnapshot = useCallback((id: string | null) => {
    setActiveSnapshotId(id);
  }, []);

  const value: StoryboardContextType = {
    reportId,
    modules,
    mode,
    snapshots,
    activeSnapshotId,
    highlightedItemId,
    setHighlightedItemId,
    addModule,
    removeModule,
    updateModule,
    moveModule,
    setMode,
    createSnapshot,
    viewSnapshot,
    isPresentationMode,
    setIsPresentationMode,
  };

  return <StoryboardContext.Provider value={value}>{children}</StoryboardContext.Provider>;
};
