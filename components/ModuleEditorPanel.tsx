
import React, { useState, useMemo } from 'react';
import { useStoryboard } from '../hooks/useStoryboard';
import { AVAILABLE_MODULES } from '../constants';
import { PlusCircleIcon, TrashIcon, EyeIcon, EyeSlashIcon, DragHandleIcon, XMarkIcon, ArchiveBoxIcon, ArrowUturnLeftIcon, ClockIcon, ListBulletIcon, ViewColumnsIcon } from './icons/IconComponents';
import { ModuleInstance, ModuleType, PermissionMatrix, ModuleDefinition, ArchiveLogEntry } from '../types';
import { usePermissions, useSettings } from '../hooks/useSettings';
import { useAuth } from '../hooks/useAuth';
import { ModuleWrapper } from './ModuleWrapper';

const AddModuleModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onAddModule: (type: ModuleType) => void;
}> = ({ isOpen, onClose, onAddModule }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const { moduleOrder } = useSettings();
    
    const orderedAndFilteredModules = useMemo(() => {
        const storyboardModules = AVAILABLE_MODULES.filter(m => !m.isDashboardWidget);
        const moduleMap = new Map(storyboardModules.map(m => [m.type, m]));
        const ordered = moduleOrder
            .map(type => moduleMap.get(type))
            .filter((m): m is ModuleDefinition => !!m);
        
        if (!searchTerm) {
            return ordered;
        }
        
        return ordered.filter(m => 
            m.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [moduleOrder, searchTerm]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-30 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Add a Module</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
                        <XMarkIcon />
                    </button>
                </header>
                <div className="p-4">
                    <input 
                        type="text" 
                        placeholder="Search modules..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-[--accent-500] dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
                        autoFocus
                    />
                </div>
                <div className="flex-1 overflow-y-auto px-4 pb-4">
                    <div className="space-y-2">
                        {orderedAndFilteredModules.map(moduleDef => (
                            <div key={moduleDef.type} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-start hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                                <div>
                                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">{moduleDef.name}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{moduleDef.description}</p>
                                </div>
                                <button
                                    onClick={() => onAddModule(moduleDef.type)}
                                    className="ml-4 p-1 text-[--accent-600] hover:text-[--accent-700] dark:text-[--accent-400] dark:hover:text-[--accent-100]"
                                    title={`Add ${moduleDef.name}`}
                                >
                                    <PlusCircleIcon className="w-6 h-6" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const ArchivedModulesModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    archivedModules: ModuleInstance[];
    onRestore: (id: string) => void;
    onDelete: (id: string) => void;
}> = ({ isOpen, onClose, archivedModules, onRestore, onDelete }) => {
    const [viewMode, setViewMode] = useState<'list' | 'storyboard'>('list');
    const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

    if (!isOpen) return null;

    const toggleHistory = (id: string) => {
        setExpandedHistoryId(prev => prev === id ? null : id);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className={`bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full flex flex-col transition-all duration-300 max-h-[90vh] ${viewMode === 'storyboard' ? 'max-w-5xl h-[80vh]' : 'max-w-2xl h-auto'}`} onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center flex-shrink-0">
                    <div className="flex items-center space-x-4">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Archived Modules</h2>
                        <div className="flex bg-slate-100 dark:bg-slate-700 rounded-lg p-1">
                            <button 
                                onClick={() => setViewMode('list')}
                                className={`p-1.5 rounded-md text-sm font-medium flex items-center ${viewMode === 'list' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                                title="List View"
                            >
                                <ListBulletIcon className="w-4 h-4 mr-1.5" /> List
                            </button>
                            <button 
                                onClick={() => setViewMode('storyboard')}
                                className={`p-1.5 rounded-md text-sm font-medium flex items-center ${viewMode === 'storyboard' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
                                title="Storyboard View"
                            >
                                <ViewColumnsIcon className="w-4 h-4 mr-1.5" /> Storyboard
                            </button>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
                        <XMarkIcon />
                    </button>
                </header>
                
                <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900/50 p-4">
                    {archivedModules.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                            <ArchiveBoxIcon className="w-12 h-12 mb-3 opacity-50" />
                            <p>No archived modules.</p>
                        </div>
                    ) : (
                        <>
                            {viewMode === 'list' ? (
                                <div className="space-y-3">
                                    {archivedModules.map(module => (
                                        <div key={module.id} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                                            <div className="p-4 flex justify-between items-center">
                                                <div className="flex-1 min-w-0 pr-4">
                                                    <h3 className="font-semibold text-slate-800 dark:text-slate-100 truncate">{module.title}</h3>
                                                    <div className="flex items-center mt-1 space-x-3 text-xs text-slate-500 dark:text-slate-400">
                                                        <span>Type: {AVAILABLE_MODULES.find(m => m.type === module.type)?.name || module.type}</span>
                                                        {module.archivedAt && (
                                                            <span className="flex items-center">
                                                                <span className="w-1 h-1 rounded-full bg-slate-400 mr-2"></span>
                                                                Archived: {new Date(module.archivedAt).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-2 flex-shrink-0">
                                                    <button 
                                                        onClick={() => toggleHistory(module.id)}
                                                        className={`p-2 rounded-md transition-colors ${expandedHistoryId === module.id ? 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                                                        title="View History"
                                                    >
                                                        <ClockIcon className="w-5 h-5" />
                                                    </button>
                                                    <button 
                                                        onClick={() => onRestore(module.id)}
                                                        className="flex items-center px-3 py-1.5 text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 dark:text-green-400 dark:bg-green-900/30 dark:hover:bg-green-900/50 rounded transition-colors"
                                                    >
                                                        <ArrowUturnLeftIcon className="w-3 h-3 mr-1.5" /> Restore
                                                    </button>
                                                    <button 
                                                        onClick={() => onDelete(module.id)}
                                                        className="flex items-center px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-900/30 dark:hover:bg-red-900/50 rounded transition-colors"
                                                    >
                                                        <TrashIcon className="w-3 h-3 mr-1.5" /> Delete
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            {expandedHistoryId === module.id && (
                                                <div className="bg-slate-50 dark:bg-slate-700/30 border-t border-slate-100 dark:border-slate-700 p-4">
                                                    <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Archive History</h4>
                                                    {module.archiveHistory && module.archiveHistory.length > 0 ? (
                                                        <ul className="space-y-2">
                                                            {module.archiveHistory.map((entry, idx) => (
                                                                <li key={idx} className="text-xs flex items-center space-x-2 text-slate-600 dark:text-slate-300">
                                                                    <span className={`w-1.5 h-1.5 rounded-full ${entry.action === 'archived' ? 'bg-amber-500' : 'bg-green-500'}`}></span>
                                                                    <span className="font-semibold capitalize">{entry.action}</span>
                                                                    <span className="text-slate-400 dark:text-slate-500">on</span>
                                                                    <span>{new Date(entry.timestamp).toLocaleString()}</span>
                                                                    <span className="text-slate-400 dark:text-slate-500">by</span>
                                                                    <span className="font-medium">{entry.userName || 'Unknown User'}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    ) : (
                                                        <p className="text-xs text-slate-400 italic">No history available.</p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-8 max-w-4xl mx-auto">
                                    {archivedModules.map(module => (
                                        <div key={module.id} className="relative group">
                                            <div className="absolute top-2 right-2 z-10 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => onRestore(module.id)}
                                                    className="px-3 py-1.5 text-xs font-bold bg-green-600 text-white rounded shadow hover:bg-green-700"
                                                >
                                                    Restore
                                                </button>
                                            </div>
                                            <div className="opacity-75 hover:opacity-100 transition-opacity border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-1">
                                                <div className="pointer-events-none"> {/* Disable interaction within the preview */}
                                                    <ModuleWrapper module={module} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
                
                <footer className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-end flex-shrink-0">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200">Close</button>
                </footer>
            </div>
        </div>
    );
};

const AddedModuleItem: React.FC<{
    module: ModuleInstance;
    isDragging: boolean;
    onDragStart: () => void;
    onDragEnter: () => void;
    onDragEnd: () => void;
    onArchive: () => void;
    onToggleVisibility: () => void;
}> = ({ module, isDragging, onDragStart, onDragEnter, onDragEnd, onArchive, onToggleVisibility }) => {
    
    const scrollToModule = () => {
        document.getElementById(`module-wrapper-${module.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const opacity = isDragging ? 'opacity-50' : 'opacity-100';

    return (
        <div
            draggable
            onDragStart={onDragStart}
            onDragEnter={onDragEnter}
            onDragEnd={onDragEnd}
            onDragOver={(e) => e.preventDefault()}
            className={`p-2.5 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-between transition-all duration-200 hover:shadow-md ${opacity}`}
        >
            <div className="flex items-center flex-1 min-w-0">
                <div className="cursor-grab text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 mr-2 p-1">
                    <DragHandleIcon className="w-4 h-4" />
                </div>
                <span
                    onClick={scrollToModule}
                    className={`flex-1 text-sm font-medium cursor-pointer truncate pr-2 ${module.isVisible ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500 line-through'}`}
                    title={module.title}
                >
                    {module.title}
                </span>
            </div>
            <div className="flex items-center space-x-1 text-slate-500 dark:text-slate-400">
                <button onClick={onToggleVisibility} title={module.isVisible ? "Hide" : "Show"} className="p-1 hover:text-[--accent-600] dark:hover:text-[--accent-400]">
                    {module.isVisible ? <EyeIcon className="w-4 h-4" /> : <EyeSlashIcon className="w-4 h-4" />}
                </button>
                <button onClick={onArchive} title="Archive Module" className="p-1 hover:text-amber-600 dark:hover:text-amber-400">
                    <ArchiveBoxIcon className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export const ModuleEditorPanel: React.FC = () => {
  const { mode, modules, addModule, removeModule, updateModule, moveModule } = useStoryboard();
  const permissions = usePermissions();
  const { user } = useAuth();
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);

  if (mode !== 'editor' || !permissions.canEditStoryboard) {
    return null;
  }

  const activeModules = modules.filter(m => !m.isArchived);
  const archivedModules = modules.filter(m => m.isArchived);

  // Helper to map the drag index (which is based on the filtered activeModules list) to the real index in the full modules array
  const getRealIndex = (filteredIndex: number) => {
      const targetModule = activeModules[filteredIndex];
      return modules.findIndex(m => m.id === targetModule.id);
  };

  const handleDragStart = (index: number) => {
    setDraggingIndex(index);
  };

  const handleDragEnter = (index: number) => {
    if (draggingIndex === null || draggingIndex === index) {
        return;
    }
    // We are moving items within the active list.
    const realDragIndex = getRealIndex(draggingIndex);
    const realHoverIndex = getRealIndex(index);
    
    moveModule(realDragIndex, realHoverIndex);
    setDraggingIndex(index);
  };

  const handleDragEnd = () => {
    setDraggingIndex(null);
  };
  
  const handleAddModule = (type: ModuleType) => {
    addModule(type);
  };

  const handleArchiveModule = (id: string) => {
      const module = modules.find(m => m.id === id);
      if (!module) return;

      const timestamp = new Date().toISOString();
      const entry: ArchiveLogEntry = { 
          action: 'archived', 
          timestamp, 
          userId: user?.id || 'unknown', 
          userName: user?.name || 'Unknown' 
      };

      updateModule(id, { 
          isArchived: true, 
          archivedAt: timestamp,
          archiveHistory: [entry, ...(module.archiveHistory || [])]
      });
  };

  const handleRestoreModule = (id: string) => {
      const module = modules.find(m => m.id === id);
      if (!module) return;

      const timestamp = new Date().toISOString();
      const entry: ArchiveLogEntry = { 
          action: 'restored', 
          timestamp, 
          userId: user?.id || 'unknown', 
          userName: user?.name || 'Unknown' 
      };

      updateModule(id, { 
          isArchived: false,
          archiveHistory: [entry, ...(module.archiveHistory || [])]
      });
  };

  const handleDeletePermanent = (id: string) => {
      if (window.confirm("Are you sure you want to permanently delete this module? This cannot be undone.")) {
          removeModule(id);
      }
  };

  return (
    <aside className="w-96 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col space-y-6 overflow-y-auto h-full">
      <AddModuleModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddModule={handleAddModule}
      />
      <ArchivedModulesModal 
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
        archivedModules={archivedModules}
        onRestore={handleRestoreModule}
        onDelete={handleDeletePermanent}
      />
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center mb-3 flex-shrink-0">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Storyboard Modules</h2>
            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center px-3 py-1.5 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700] transition-colors"
            >
                <PlusCircleIcon className="w-4 h-4 mr-1.5" />
                Add Module
            </button>
        </div>
        <div className="space-y-2 flex-1 overflow-y-auto min-h-0 pb-4">
            {activeModules.length > 0 ? (
                activeModules.map((module, index) => (
                    <AddedModuleItem
                        key={module.id}
                        module={module}
                        isDragging={draggingIndex === index}
                        onDragStart={() => handleDragStart(index)}
                        onDragEnter={() => handleDragEnter(index)}
                        onDragEnd={handleDragEnd}
                        onArchive={() => handleArchiveModule(module.id)}
                        onToggleVisibility={() => updateModule(module.id, { isVisible: !module.isVisible })}
                    />
                ))
            ) : (
                <div className="text-center py-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Your storyboard is empty.</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Click "Add Module" to begin.</p>
                </div>
            )}
        </div>
        
        <div className="pt-4 mt-auto border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
            <button 
                onClick={() => setIsArchiveModalOpen(true)}
                className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors"
            >
                <ArchiveBoxIcon className="w-4 h-4 mr-2" />
                View Archived Modules ({archivedModules.length})
            </button>
        </div>
      </div>
    </aside>
  );
};
