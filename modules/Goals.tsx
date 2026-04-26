

import React, { useState, useMemo } from 'react';
import { VantageMode, GoalObjective, GoalKeyResult, KeyResultType, GoalKeyResultEntry } from '../types';
import { useSettings } from '../hooks/useSettings';
import { PlusCircleIcon, TrashIcon, ChevronDownIcon, UserIcon, CalendarDaysIcon, CheckCircleIcon, ExclamationTriangleIcon, XCircleIcon, ArchiveBoxIcon, ArrowUturnLeftIcon, ListBulletIcon, Bars3Icon, FunnelIcon, XMarkIcon, PencilSquareIcon } from '../components/icons/IconComponents';
import { useAssignableUsers } from '../hooks/useAssignableUsers';
import { useModulePermissions } from '../hooks/useModulePermissions';

interface GoalsProps {
  mode: VantageMode;
  data: { objectives?: GoalObjective[] };
  onDataChange: (data: { objectives: GoalObjective[] }) => void;
}

const formatNumberForGoals = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
};

const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => (
    <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-2.5">
        <div className="bg-[--accent-500] h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
    </div>
);

const statusIconMap = {
    'gs-1': CheckCircleIcon, // On Track
    'gs-2': ExclamationTriangleIcon, // At Risk
    'gs-3': XCircleIcon, // Off Track
};

const KeyResultStatus: React.FC<{ statusId: string }> = ({ statusId }) => {
    const { goalStatuses } = useSettings();
    const status = goalStatuses.find(s => s.id === statusId);
    if (!status) return null;
    
    // @ts-ignore
    const Icon = statusIconMap[status.id] || ExclamationTriangleIcon;

    return (
        <div className="flex items-center space-x-2" title={status.name}>
            <Icon className="w-5 h-5" style={{ color: status.color }}/>
            <span className="text-sm font-semibold hidden md:inline" style={{ color: status.color }}>{status.name}</span>
        </div>
    );
}

const calculateObjectiveProgress = (objective: GoalObjective) => {
    if (!objective.keyResults || objective.keyResults.length === 0) return 0;
    
    const progresses = objective.keyResults.map(kr => {
        const krType = kr.type || 'Percentage';
        if (krType === 'Percentage') {
            return kr.progress || 0;
        } else { // Number
            const startValue = kr.startValue || 0;
            const targetValue = kr.targetValue || 0;
            const currentValue = (kr.entries || []).reduce((sum, entry) => sum + entry.value, startValue);
            const totalRange = targetValue - startValue;
            if (totalRange === 0) return currentValue >= targetValue ? 100 : 0;
            const achieved = currentValue - startValue;
            return Math.max(0, Math.min(100, (achieved / totalRange) * 100));
        }
    });

    const totalProgress = progresses.reduce((sum, p) => sum + p, 0);
    return Math.round(totalProgress / objective.keyResults.length);
};

// --- VIEWS ---

const ObjectiveView: React.FC<{ objective: GoalObjective; isExpanded: boolean; onToggle: () => void; mode: VantageMode; users: { id: string, name: string }[]; onEdit: () => void; isEditable: boolean }> = ({ objective, isExpanded, onToggle, mode, users, onEdit, isEditable }) => {
    const owner = users.find(u => u.id === objective.ownerId);
    const overallProgress = calculateObjectiveProgress(objective);

    return (
        <div className={`bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 ${objective.isArchived ? 'opacity-60' : ''} relative group`}>
            <button onClick={onToggle} className="w-full p-4 text-left">
                <div className="flex justify-between items-center">
                    <h3 className={`text-lg font-bold text-slate-800 dark:text-slate-100 ${objective.isArchived ? 'line-through' : ''}`}>{objective.title}</h3>
                    <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
                <div className="flex items-center space-x-4 text-xs text-slate-500 dark:text-slate-400 mt-2">
                    {owner && <div className="flex items-center space-x-1"><UserIcon className="w-3.5 h-3.5" /><span>{owner.name}</span></div>}
                    <div className="flex items-center space-x-1"><CalendarDaysIcon className="w-3.5 h-3.5" /><span>Due: {new Date(objective.dueDate).toLocaleDateString()}</span></div>
                </div>
                <div className="mt-3 flex items-center space-x-3">
                    <ProgressBar progress={overallProgress} />
                    <span className="font-semibold text-sm text-slate-600 dark:text-slate-300">{overallProgress}%</span>
                </div>
            </button>
            {isExpanded && (
                <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-3 relative">
                    {isEditable && (
                        <button 
                            onClick={onEdit} 
                            className="absolute top-4 right-4 p-1 text-slate-400 hover:text-[--accent-600] dark:hover:text-[--accent-400] opacity-0 group-hover:opacity-100 transition-opacity z-10"
                            title="Edit Objective"
                        >
                            <PencilSquareIcon className="w-5 h-5" />
                        </button>
                    )}
                    {objective.keyResults.map(kr => {
                        const krType = kr.type || 'Percentage';
                        if (krType === 'Number') {
                            const startValue = kr.startValue || 0;
                            const targetValue = kr.targetValue || 0;
                            const currentValue = (kr.entries || []).reduce((sum, entry) => sum + entry.value, startValue);
                            const totalRange = targetValue - startValue;
                            const achieved = currentValue - startValue;
                            const progress = totalRange === 0 ? (achieved > 0 ? 100 : 0) : Math.max(0, Math.min(100, (achieved / totalRange) * 100));

                            return (
                                <div key={kr.id} className="p-3 bg-white dark:bg-slate-700/50 rounded-md">
                                    <div className="flex justify-between items-start">
                                        <p className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">{kr.title}</p>
                                        <KeyResultStatus statusId={kr.statusId} />
                                    </div>
                                    <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                                        <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded"><div className="text-xs text-slate-500 dark:text-slate-400">START</div><div className="text-lg font-bold">{formatNumberForGoals(startValue)}</div></div>
                                        <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded"><div className="text-xs text-slate-500 dark:text-slate-400">CURRENT</div><div className="text-lg font-bold text-[--accent-600] dark:text-[--accent-400]">{formatNumberForGoals(currentValue)}</div></div>
                                        <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded"><div className="text-xs text-slate-500 dark:text-slate-400">TARGET</div><div className="text-lg font-bold">{formatNumberForGoals(targetValue)}</div></div>
                                    </div>
                                    <div className="mt-3 flex items-center space-x-3">
                                        <ProgressBar progress={progress} />
                                        <span className="font-semibold text-sm text-slate-600 dark:text-slate-300">{Math.round(progress)}%</span>
                                    </div>
                                </div>
                            );
                        }
                        
                        // Percentage type
                        return (
                             <div key={kr.id} className="p-3 bg-white dark:bg-slate-700/50 rounded-md">
                                <div className="flex justify-between items-center">
                                    <p className="flex-1 text-sm text-slate-700 dark:text-slate-200">{kr.title}</p>
                                    <KeyResultStatus statusId={kr.statusId} />
                                </div>
                                <div className="mt-2 flex items-center space-x-3">
                                    <ProgressBar progress={kr.progress || 0} />
                                    <span className="font-semibold text-sm text-slate-600 dark:text-slate-300">{kr.progress || 0}%</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const ObjectiveEditor: React.FC<{ objective: Partial<GoalObjective>, onUpdate: (updates: Partial<GoalObjective>) => void, onDelete: () => void, onKrUpdate: (krId: string, updates: Partial<GoalKeyResult>) => void, onKrAdd: () => void, onKrDelete: (krId: string) => void, onKrEntryAdd: (krId: string, entry: GoalKeyResultEntry) => void, onKrEntryDelete: (krId: string, entryId: string) => void }> = ({ objective, onUpdate, onDelete, onKrUpdate, onKrAdd, onKrDelete, onKrEntryAdd, onKrEntryDelete }) => {
    const { goalStatuses } = useSettings();
    const assignableUsers = useAssignableUsers();
    const [newEntries, setNewEntries] = useState<Record<string, { value: string; date: string }>>({});

    const baseId = `objective_${objective.id || Date.now()}`;
    const commonInputClass = "w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-[--accent-500]";
    const labelClass = "block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1";
    
    const handleAddEntry = (krId: string) => {
        const entryData = newEntries[krId];
        if (!entryData || !entryData.value || !entryData.date) return;
        const newEntry: GoalKeyResultEntry = {
            id: `entry-${Date.now()}`,
            value: parseFloat(entryData.value),
            date: entryData.date,
        };
        onKrEntryAdd(krId, newEntry);
        setNewEntries(prev => ({ ...prev, [krId]: { value: '', date: new Date().toISOString().split('T')[0] } }));
    };

    return (
        <div className={`p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg space-y-4 ${objective.isArchived ? 'opacity-60' : ''}`}>
            <div>
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor={`${baseId}_title`} className={labelClass}>Objective</label>
                    <div className="flex items-center space-x-2">
                        <button onClick={() => onUpdate({ isArchived: !objective.isArchived })} title={objective.isArchived ? "Unarchive" : "Archive"}>
                            {objective.isArchived ? <ArrowUturnLeftIcon className="w-4 h-4 text-slate-400 hover:text-[--accent-500]" /> : <ArchiveBoxIcon className="w-4 h-4 text-slate-400 hover:text-[--accent-500]" />}
                        </button>
                        <button onClick={onDelete}><TrashIcon className="w-4 h-4 text-slate-400 hover:text-red-500" /></button>
                    </div>
                </div>
                <input id={`${baseId}_title`} type="text" value={objective.title || ''} onChange={e => onUpdate({ title: e.target.value })} placeholder="Objective Title" className={`${commonInputClass} font-semibold ${objective.isArchived ? 'line-through' : ''}`}/>
            </div>
            
            <div>
                <label htmlFor={`${baseId}_desc`} className={labelClass}>Description</label>
                <textarea id={`${baseId}_desc`} value={objective.description || ''} onChange={e => onUpdate({ description: e.target.value })} rows={2} placeholder="Description..." className={`${commonInputClass} text-sm`}/>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor={`${baseId}_owner`} className={labelClass}>Owner</label>
                    <select id={`${baseId}_owner`} value={objective.ownerId || ''} onChange={e => onUpdate({ ownerId: e.target.value })} className={`${commonInputClass} text-sm`}>
                        <option value="">Select Owner...</option>
                        {assignableUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor={`${baseId}_due`} className={labelClass}>Due Date</label>
                    <input id={`${baseId}_due`} type="date" value={objective.dueDate?.split('T')[0] || ''} onChange={e => onUpdate({ dueDate: `${e.target.value}T00:00:00Z`})} className={`${commonInputClass} text-sm`}/>
                </div>
            </div>

            <div className="space-y-2 pt-2">
                <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-200">Key Results</h4>
                {objective.keyResults?.map(kr => {
                    const krType = kr.type || 'Percentage';
                    return (
                        <div key={kr.id} className="p-3 bg-white dark:bg-slate-800/50 rounded-md space-y-3">
                            <div className="flex items-center">
                                <input type="text" value={kr.title} onChange={e => onKrUpdate(kr.id, { title: e.target.value })} className="flex-1 text-sm bg-transparent focus:outline-none" placeholder="Key result title..."/>
                                <select value={krType} onChange={e => { const newType = e.target.value as KeyResultType; const reset = newType === 'Percentage' ? { progress: 0 } : { startValue: 0, targetValue: 100, entries: [] }; onKrUpdate(kr.id, { type: newType, ...reset }); }} className="p-1 text-xs bg-white dark:bg-slate-700 rounded-md mx-2">
                                    <option value="Percentage">Percentage</option>
                                    <option value="Number">Number</option>
                                </select>
                                <button onClick={() => onKrDelete(kr.id)}><TrashIcon className="w-4 h-4 text-slate-400 hover:text-red-500"/></button>
                            </div>
                            {krType === 'Percentage' ? (
                                <div className="flex items-center space-x-2">
                                    <input type="range" min="0" max="100" value={kr.progress || 0} onChange={e => onKrUpdate(kr.id, { progress: parseInt(e.target.value) })} className="flex-1"/>
                                    <span className="text-sm font-semibold w-12 text-right">{kr.progress || 0}%</span>
                                    <select value={kr.statusId} onChange={e => onKrUpdate(kr.id, { statusId: e.target.value })} className="p-1 text-xs bg-white dark:bg-slate-700 rounded-md"><option value="">Status</option>{goalStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <div className="grid grid-cols-3 gap-2 text-sm">
                                        <div><label className="text-xs font-medium">Start</label><input type="number" value={kr.startValue ?? ''} onChange={e => onKrUpdate(kr.id, { startValue: parseInt(e.target.value) || 0 })} className="w-full p-1 bg-white dark:bg-slate-700 rounded"/></div>
                                        <div><label className="text-xs font-medium">Target</label><input type="number" value={kr.targetValue ?? ''} onChange={e => onKrUpdate(kr.id, { targetValue: parseInt(e.target.value) || 0 })} className="w-full p-1 bg-white dark:bg-slate-700 rounded"/></div>
                                        <div><label className="text-xs font-medium">Status</label><select value={kr.statusId} onChange={e => onKrUpdate(kr.id, { statusId: e.target.value })} className="w-full p-1 bg-white dark:bg-slate-700 rounded"><option value="">Status</option>{goalStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
                                    </div>
                                    <div>
                                        <h5 className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-2">Entries</h5>
                                        <div className="space-y-1 max-h-32 overflow-y-auto pr-2 mt-1">
                                            {(kr.entries || []).map(entry => <div key={entry.id} className="text-xs flex justify-between items-center p-1 bg-slate-100 dark:bg-slate-900/50 rounded"><span className="font-semibold">{formatNumberForGoals(entry.value)}</span><span className="text-slate-500">{new Date(entry.date).toLocaleDateString()}</span><button onClick={() => onKrEntryDelete(kr.id, entry.id)}><XMarkIcon className="w-3 h-3"/></button></div>)}
                                        </div>
                                        <div className="flex items-center space-x-1 text-sm mt-2">
                                            <input
                                                type="number"
                                                value={newEntries[kr.id]?.value || ''}
                                                onChange={e => setNewEntries(p => ({ ...p, [kr.id]: { ...(p[kr.id] || {}), date: p[kr.id]?.date || new Date().toISOString().split('T')[0], value: e.target.value } }))}
                                                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddEntry(kr.id); } }}
                                                placeholder="Value"
                                                className="p-1 bg-white dark:bg-slate-700 rounded flex-1"
                                            />
                                            <input
                                                type="date"
                                                value={newEntries[kr.id]?.date || new Date().toISOString().split('T')[0]}
                                                onChange={e => setNewEntries(p => ({...p, [kr.id]: { ...(p[kr.id] || {}), value: p[kr.id]?.value || '', date: e.target.value }}))}
                                                className="p-1 bg-white dark:bg-slate-700 rounded"
                                            />
                                            <button onClick={() => handleAddEntry(kr.id)}><PlusCircleIcon className="w-5 h-5 text-[--accent-500]"/></button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
                <button onClick={onKrAdd} className="text-sm font-semibold text-[--accent-600] flex items-center"><PlusCircleIcon className="w-5 h-5 mr-1"/>Add Key Result</button>
            </div>
        </div>
    );
};

const GoalTimelineView: React.FC<{ objectives: GoalObjective[]; users: { id: string, name: string }[] }> = ({ objectives, users }) => {
    const sortedObjectives = useMemo(() => 
        [...objectives].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    , [objectives]);

    if (sortedObjectives.length === 0) {
        return <div className="text-center py-12 text-slate-500 dark:text-slate-400">No goals match the current filters.</div>;
    }

    return (
        <div className="relative pl-8 py-4">
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
            <div className="space-y-8">
                {sortedObjectives.map(obj => {
                    const owner = users.find(u => u.id === obj.ownerId);
                    const progress = calculateObjectiveProgress(obj);
                    return (
                        <div key={obj.id} className="relative">
                            <div className="absolute -left-11 top-1.5 w-6 h-6 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center">
                                <div className={`w-4 h-4 rounded-full border-4 border-white dark:border-slate-800 ${obj.isArchived ? 'bg-slate-400' : 'bg-[--accent-500]'}`}></div>
                            </div>
                            <div className={`ml-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg shadow-sm ${obj.isArchived ? 'opacity-60' : ''}`}>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className={`font-bold text-slate-800 dark:text-slate-100 ${obj.isArchived ? 'line-through' : ''}`}>{obj.title}</p>
                                        <p className="text-sm font-semibold text-[--accent-600] dark:text-[--accent-400] mt-0.5">{new Date(obj.dueDate).toLocaleDateString('en-us', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {owner && <div className="flex items-center space-x-1 text-xs text-slate-500 dark:text-slate-400"><UserIcon className="w-3.5 h-3.5"/><span>{owner.name}</span></div>}
                                        {obj.isArchived && <span className="text-xs font-bold text-slate-500 bg-slate-200 dark:bg-slate-600 px-2 py-0.5 rounded-full">Archived</span>}
                                    </div>
                                </div>
                                <div className="mt-2 flex items-center space-x-3">
                                    <ProgressBar progress={progress} />
                                    <span className="font-semibold text-sm">{progress}%</span>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

const ObjectiveEditorModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    objective: GoalObjective;
    onUpdate: (updates: Partial<GoalObjective>) => void;
    onDelete: () => void;
    onKrUpdate: (krId: string, updates: Partial<GoalKeyResult>) => void;
    onKrAdd: () => void;
    onKrDelete: (krId: string) => void;
    onKrEntryAdd: (krId: string, entry: GoalKeyResultEntry) => void;
    onKrEntryDelete: (krId: string, entryId: string) => void;
}> = ({ isOpen, onClose, objective, onUpdate, onDelete, onKrUpdate, onKrAdd, onKrDelete, onKrEntryAdd, onKrEntryDelete }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Edit Objective</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                </header>
                <div className="flex-1 p-6 overflow-y-auto">
                    <ObjectiveEditor 
                        objective={objective} 
                        onUpdate={onUpdate} 
                        onDelete={() => { onDelete(); onClose(); }} 
                        onKrUpdate={onKrUpdate} 
                        onKrAdd={onKrAdd} 
                        onKrDelete={onKrDelete} 
                        onKrEntryAdd={onKrEntryAdd} 
                        onKrEntryDelete={onKrEntryDelete} 
                    />
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">Close</button>
                </footer>
            </div>
        </div>
    );
};


export const Goals: React.FC<GoalsProps> = ({ mode, data, onDataChange }) => {
    const { goalStatuses } = useSettings();
    const { canEditModuleData } = useModulePermissions();
    const assignableUsers = useAssignableUsers();
    const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
    const [view, setView] = useState<'list' | 'timeline'>('list');
    const [filters, setFilters] = useState({ ownerId: '', statusId: '' });
    const [showArchived, setShowArchived] = useState(false);
    const [editingObjectiveId, setEditingObjectiveId] = useState<string | null>(null);
    
    const objectives = data.objectives || [];
    const isEditable = canEditModuleData;

    const displayObjectives = useMemo(() => {
        return objectives.filter(obj => {
            const ownerMatch = !filters.ownerId || obj.ownerId === filters.ownerId;
            const statusMatch = !filters.statusId || obj.keyResults.some(kr => kr.statusId === filters.statusId);
            return ownerMatch && statusMatch;
        });
    }, [objectives, filters]);

    const activeObjectives = useMemo(() => displayObjectives.filter(o => !o.isArchived), [displayObjectives]);
    const archivedObjectives = useMemo(() => displayObjectives.filter(o => o.isArchived), [displayObjectives]);

    const handleUpdate = (updates: { objectives: GoalObjective[] }) => onDataChange(updates);

    const handleAddObjective = () => {
        const newObjective: GoalObjective = {
            id: `obj-${Date.now()}`, title: 'New Objective', description: '', ownerId: '',
            dueDate: new Date().toISOString(), keyResults: [], isArchived: false,
        };
        handleUpdate({ objectives: [...objectives, newObjective] });
        if (mode === 'meeting') {
            setEditingObjectiveId(newObjective.id);
        }
    };

    const handleUpdateObjective = (id: string, updates: Partial<GoalObjective>) => {
        handleUpdate({ objectives: objectives.map(obj => obj.id === id ? { ...obj, ...updates } : obj) });
    };
    
    const handleDeleteObjective = (id: string) => {
        handleUpdate({ objectives: objectives.filter(obj => obj.id !== id) });
    };

    const handleKeyResultUpdate = (objId: string, krId: string, updates: Partial<GoalKeyResult>) => {
        const newObjectives = objectives.map(obj => {
            if (obj.id === objId) {
                return { ...obj, keyResults: obj.keyResults.map(kr => kr.id === krId ? { ...kr, ...updates } : kr) };
            }
            return obj;
        });
        handleUpdate({ objectives: newObjectives });
    };

    const handleAddKeyResult = (objId: string) => {
         const newKr: GoalKeyResult = { id: `kr-${Date.now()}`, title: 'New Key Result', progress: 0, statusId: goalStatuses[0]?.id || '', type: 'Percentage' };
         const newObjectives = objectives.map(obj => {
            if (obj.id === objId) {
                return { ...obj, keyResults: [...(obj.keyResults || []), newKr] };
            }
            return obj;
        });
        handleUpdate({ objectives: newObjectives });
    };
    
    const handleKeyResultDelete = (objId: string, krId: string) => {
         const newObjectives = objectives.map(obj => {
            if (obj.id === objId) {
                return { ...obj, keyResults: obj.keyResults.filter(kr => kr.id !== krId) };
            }
            return obj;
        });
        handleUpdate({ objectives: newObjectives });
    };

    const handleKrEntryAdd = (objId: string, krId: string, entry: GoalKeyResultEntry) => {
        const newObjectives = objectives.map(obj => {
            if (obj.id === objId) {
                return { ...obj, keyResults: obj.keyResults.map(kr => kr.id === krId ? { ...kr, entries: [...(kr.entries || []), entry] } : kr) };
            }
            return obj;
        });
        handleUpdate({ objectives: newObjectives });
    };
    
    const handleKrEntryDelete = (objId: string, krId: string, entryId: string) => {
        const newObjectives = objectives.map(obj => {
            if (obj.id === objId) {
                return { ...obj, keyResults: obj.keyResults.map(kr => kr.id === krId ? { ...kr, entries: (kr.entries || []).filter(e => e.id !== entryId) } : kr) };
            }
            return obj;
        });
        handleUpdate({ objectives: newObjectives });
    };

    if (mode === 'meeting') {
        const editingObjective = objectives.find(o => o.id === editingObjectiveId);
        return (
            <div className="space-y-4">
                {isEditable && (
                    <div className="flex justify-end mb-2">
                        <button onClick={handleAddObjective} className="flex items-center px-3 py-1.5 text-sm font-semibold text-[--accent-600] hover:text-[--accent-700] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md">
                            <PlusCircleIcon className="w-4 h-4 mr-1.5"/> Add Objective
                        </button>
                    </div>
                )}
                {activeObjectives.map(obj => (
                    <ObjectiveView
                        key={obj.id}
                        objective={obj}
                        isExpanded={!!expandedIds[obj.id]}
                        onToggle={() => setExpandedIds(prev => ({...prev, [obj.id]: !prev[obj.id]}))}
                        mode={mode}
                        users={assignableUsers}
                        onEdit={() => setEditingObjectiveId(obj.id)}
                        isEditable={isEditable}
                    />
                ))}
                
                {editingObjective && (
                    <ObjectiveEditorModal
                        isOpen={!!editingObjective}
                        onClose={() => setEditingObjectiveId(null)}
                        objective={editingObjective}
                        onUpdate={(u) => handleUpdateObjective(editingObjective.id, u)}
                        onDelete={() => handleDeleteObjective(editingObjective.id)}
                        onKrUpdate={(krId, u) => handleKeyResultUpdate(editingObjective.id, krId, u)}
                        onKrAdd={() => handleAddKeyResult(editingObjective.id)}
                        onKrDelete={(krId) => handleKeyResultDelete(editingObjective.id, krId)}
                        onKrEntryAdd={(krId, entry) => handleKrEntryAdd(editingObjective.id, krId, entry)}
                        onKrEntryDelete={(krId, entryId) => handleKrEntryDelete(editingObjective.id, krId, entryId)}
                    />
                )}
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 p-2 border-b border-slate-200 dark:border-slate-700">
                <div className="flex items-center space-x-1 bg-slate-200 dark:bg-slate-900 p-1 rounded-lg">
                    <button onClick={() => setView('list')} className={`p-1.5 rounded-md ${view === 'list' ? 'bg-white dark:bg-slate-700' : ''}`} title="List View"><ListBulletIcon /></button>
                    <button onClick={() => setView('timeline')} className={`p-1.5 rounded-md ${view === 'timeline' ? 'bg-white dark:bg-slate-700' : ''}`} title="Timeline View"><Bars3Icon style={{transform: 'rotate(90deg)'}} /></button>
                </div>
                <div className="flex items-center gap-4">
                    <select value={filters.ownerId} onChange={e => setFilters(f => ({...f, ownerId: e.target.value}))} className="p-2 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md">
                        <option value="">All Owners</option>
                        {assignableUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                    <select value={filters.statusId} onChange={e => setFilters(f => ({...f, statusId: e.target.value}))} className="p-2 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md">
                        <option value="">All Statuses</option>
                        {goalStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                     <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} className="h-4 w-4 rounded text-[--accent-600] focus:ring-[--accent-500]"/>
                        <span>Show Archived</span>
                    </label>
                </div>
                {(mode === 'editor' || isEditable) && (
                    <button onClick={handleAddObjective} className="flex items-center px-3 py-1.5 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700]">
                        <PlusCircleIcon className="w-4 h-4 mr-1.5"/> Add Objective
                    </button>
                )}
            </div>

            {view === 'list' ? (
                <div className="space-y-4">
                    {activeObjectives.length > 0 ? activeObjectives.map(obj => (
                        <ObjectiveEditor key={obj.id} objective={obj} onUpdate={(u) => handleUpdateObjective(obj.id, u)} onDelete={() => handleDeleteObjective(obj.id)} onKrUpdate={(krId, u) => handleKeyResultUpdate(obj.id, krId, u)} onKrAdd={() => handleAddKeyResult(obj.id)} onKrDelete={(krId) => handleKeyResultDelete(obj.id, krId)} onKrEntryAdd={(krId, entry) => handleKrEntryAdd(obj.id, krId, entry)} onKrEntryDelete={(krId, entryId) => handleKrEntryDelete(obj.id, krId, entryId)} />
                    )) : (
                        !showArchived && <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg"><p className="text-sm text-slate-500">No active goals match your filters.</p></div>
                    )}
                    {showArchived && (
                         <div className="mt-8">
                            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-2 border-b border-slate-200 dark:border-slate-600 pb-1">Archived Objectives</h3>
                            {archivedObjectives.length > 0 ? (
                                <div className="space-y-4 pt-2">
                                {archivedObjectives.map(obj => (
                                    <ObjectiveEditor key={obj.id} objective={obj} onUpdate={(u) => handleUpdateObjective(obj.id, u)} onDelete={() => handleDeleteObjective(obj.id)} onKrUpdate={(krId, u) => handleKeyResultUpdate(obj.id, krId, u)} onKrAdd={() => handleAddKeyResult(obj.id)} onKrDelete={(krId) => handleKeyResultDelete(obj.id, krId)} onKrEntryAdd={(krId, entry) => handleKrEntryAdd(obj.id, krId, entry)} onKrEntryDelete={(krId, entryId) => handleKrEntryDelete(obj.id, krId, entryId)} />
                                ))}
                                </div>
                            ) : <p className="text-xs text-slate-400 dark:text-slate-500 pt-2">No archived goals match your filters.</p>}
                        </div>
                    )}
                </div>
            ) : (
                <GoalTimelineView objectives={showArchived ? displayObjectives : activeObjectives} users={assignableUsers} />
            )}
        </div>
    );
};