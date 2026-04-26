
import React, { useState, useMemo, useEffect } from 'react';
import { VantageMode, RoadmapItem, RoadmapStatusOption, ModuleType, BudgetGroup, BudgetPeriod } from '../types';
import { PlusCircleIcon, ListBulletIcon, ViewColumnsIcon, XMarkIcon, UserIcon, CalendarDaysIcon, FunnelIcon, ArchiveBoxIcon, TrashIcon, LinkIcon } from '../components/icons/IconComponents';
import { MOCK_USERS } from '../constants';
import { useSettings, usePermissions } from '../hooks/useSettings';
import { useCompany } from '../hooks/useCompany';
import { useStoryboard } from '../hooks/useStoryboard';
import { SourceReferenceTooltip } from '../components/SourceReferenceTooltip';

// --- TYPE DEFINITIONS ---
interface RoadMapProps {
  mode: VantageMode;
  data: { items?: RoadmapItem[] };
  onDataChange: (data: { items: RoadmapItem[] }) => void;
}
type ViewType = 'list' | 'kanban';

// --- HELPER FUNCTIONS & COMPONENTS ---
const formatDateRange = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${startDate.toLocaleDateString('en-us', options)} - ${endDate.toLocaleDateString('en-us', { ...options, year: 'numeric' })}`;
}

const getQuarter = (date: Date) => `Q${Math.floor(date.getMonth() / 3) + 1} ${date.getFullYear()}`;

const StatusBadge: React.FC<{ status: RoadmapStatusOption }> = ({ status }) => (
    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full`} style={{ backgroundColor: `${status.color}20`, color: status.color }}>
        {status.name}
    </span>
);


// --- MODAL FOR ADD/EDIT ---
const InitiativeModal: React.FC<{
    item: RoadmapItem | Omit<RoadmapItem, 'id'> | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (item: RoadmapItem | Omit<RoadmapItem, 'id'>) => void;
    onDelete?: (id: string) => void;
}> = ({ item, isOpen, onClose, onSave, onDelete }) => {
    const { modules } = useStoryboard();
    const { roadmapStatuses } = useSettings();
    const { companies, activeCompanyId } = useCompany();
    const [editedItem, setEditedItem] = useState(item);
    
    const currencySymbol = useMemo(() => companies.find(c => c.id === activeCompanyId)?.currencySymbol || '$', [companies, activeCompanyId]);

    const budgetGroups = useMemo(() => {
        const budgetModule = modules.find(m => m.type === ModuleType.BUDGET);
        if (budgetModule && budgetModule.data && Array.isArray(budgetModule.data.periods)) {
            return budgetModule.data.periods.flatMap((p: BudgetPeriod) => 
                p.groups.map(g => ({ ...g, periodName: p.name }))
            );
        }
        return [];
    }, [modules]);

    React.useEffect(() => { setEditedItem(item) }, [item]);

    if (!isOpen || !editedItem) return null;

    const handleSave = () => { onSave(editedItem); onClose(); };
    const handleFieldChange = (field: keyof RoadmapItem, value: any) => {
        setEditedItem(prev => {
            if (!prev) return null;
            
            if (field === 'plannedCost' || field === 'actualCost') {
                const numericString = String(value).replace(/[^0-9]/g, ''); // Remove all non-digit characters
                let finalValue: number | undefined;
                if (numericString === '') {
                    finalValue = undefined;
                } else {
                    const parsed = parseInt(numericString, 10);
                    finalValue = isNaN(parsed) ? undefined : parsed;
                }
                return { ...prev, [field]: finalValue };
            }
            
            return { ...prev, [field]: value };
        });
    };

    const handleDelete = () => {
        if ('id' in editedItem && onDelete && window.confirm("Are you sure you want to delete this initiative?")) {
            onDelete(editedItem.id);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{'id' in editedItem ? 'Edit' : 'Add'} Initiative</h2>
                    <div className="flex items-center space-x-2">
                        {'id' in editedItem && (
                            <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer mr-2">
                                <input
                                    type="checkbox"
                                    checked={!!editedItem.isArchived}
                                    onChange={e => handleFieldChange('isArchived', e.target.checked)}
                                    className="rounded text-[--accent-600] focus:ring-[--accent-500]"
                                />
                                <span>Archived</span>
                            </label>
                        )}
                        <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                    </div>
                </header>
                <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Title</label>
                        <input type="text" value={editedItem.title} onChange={e => handleFieldChange('title', e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100" placeholder="e.g., Launch New Feature"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Description</label>
                        <textarea value={editedItem.description} onChange={e => handleFieldChange('description', e.target.value)} rows={4} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100" placeholder="Provide a detailed description of the initiative..."/>
                    </div>
                    <div className="pt-2 pb-2">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={!!editedItem.isMilestone}
                                onChange={e => handleFieldChange('isMilestone', e.target.checked)}
                                className="h-4 w-4 rounded text-[--accent-600] focus:ring-[--accent-500]"
                            />
                            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Mark as a key milestone</span>
                        </label>
                        <p className="text-xs text-slate-500 dark:text-slate-400 ml-6">Makes this initiative visible in the Milestones module.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Owner</label>
                            <select value={editedItem.ownerId} onChange={e => handleFieldChange('ownerId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100">
                                <option value="">Select an owner...</option>
                                {MOCK_USERS.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Status</label>
                             <select value={editedItem.statusId} onChange={e => handleFieldChange('statusId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100">
                                {roadmapStatuses.map(status => <option key={status.id} value={status.id}>{status.name}</option>)}
                            </select>
                        </div>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Start Date</label>
                            <input type="date" value={editedItem.startDate.split('T')[0]} onChange={e => handleFieldChange('startDate', `${e.target.value}T00:00:00Z`)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"/>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">End Date</label>
                            <input type="date" value={editedItem.endDate.split('T')[0]} onChange={e => handleFieldChange('endDate', `${e.target.value}T00:00:00Z`)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"/>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Planned Cost ({currencySymbol})</label>
                            <input type="text" value={editedItem.plannedCost === undefined ? '' : editedItem.plannedCost.toLocaleString('en-US')} onChange={e => handleFieldChange('plannedCost', e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100" placeholder="e.g., 50,000"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Actual Cost ({currencySymbol})</label>
                            <input type="text" value={editedItem.actualCost === undefined ? '' : editedItem.actualCost.toLocaleString('en-US')} onChange={e => handleFieldChange('actualCost', e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100" placeholder="e.g., 55,000"/>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Budget Group</label>
                        <select value={editedItem.budgetGroupId || ''} onChange={e => handleFieldChange('budgetGroupId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100">
                            <option value="">None / Uncategorized</option>
                            {budgetGroups.map(group => <option key={group.id} value={group.id}>{group.name} ({group.periodName})</option>)}
                        </select>
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <div>
                        {'id' in editedItem && onDelete && (
                            <button onClick={handleDelete} className="text-sm text-red-600 hover:text-red-800 font-semibold flex items-center">
                                <TrashIcon className="w-4 h-4 mr-1"/> Delete
                            </button>
                        )}
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={onClose} className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 font-semibold rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 text-sm bg-[--accent-600] text-white font-semibold rounded-md hover:bg-[--accent-700]">Save Initiative</button>
                    </div>
                </footer>
            </div>
        </div>
    );
}


// --- KANBAN VIEW ---
const KanbanView: React.FC<{
    items: RoadmapItem[];
    statuses: RoadmapStatusOption[];
    onItemClick: (item: RoadmapItem) => void;
    onStatusChange: (itemId: string, newStatusId: string) => void;
    mode: VantageMode;
    internallyHighlightedId: string | null;
    isEditable: boolean;
}> = ({ items, statuses, onItemClick, onStatusChange, mode, internallyHighlightedId, isEditable }) => {

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, itemId: string) => {
        if (mode !== 'editor') return;
        e.dataTransfer.setData("itemId", itemId);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatusId: string) => {
        if (mode !== 'editor') return;
        const itemId = e.dataTransfer.getData("itemId");
        onStatusChange(itemId, newStatusId);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        if (mode === 'editor') e.preventDefault();
    };

    return (
        <div className="flex-1 flex gap-4 overflow-x-auto p-1 pb-4">
            {statuses.map(status => (
                <div
                    key={status.id}
                    onDrop={(e) => handleDrop(e, status.id)}
                    onDragOver={handleDragOver}
                    className="flex-shrink-0 w-72 bg-slate-100 dark:bg-slate-900/50 rounded-lg flex flex-col"
                >
                    <div className="p-3 border-b-4" style={{ borderBottomColor: status.color }}>
                        <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-200">{status.name}</h3>
                    </div>
                    <div className="flex-1 p-2 space-y-2 overflow-y-auto">
                        {items.filter(item => item.statusId === status.id).map(item => {
                            const owner = MOCK_USERS.find(u => u.id === item.ownerId);
                            return (
                                <div
                                    key={item.id}
                                    draggable={mode === 'editor'}
                                    onDragStart={(e) => handleDragStart(e, item.id)}
                                    onClick={() => {
                                        // In meeting mode, only allow clicking to edit if user has permissions
                                        if (mode === 'editor' || isEditable) {
                                            onItemClick(item);
                                        }
                                    }}
                                    className={`p-3 bg-white dark:bg-slate-800 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 space-y-2 transition-all duration-300 ${mode === 'editor' || isEditable ? 'cursor-pointer hover:shadow-md' : ''} ${internallyHighlightedId === item.id ? 'ring-2 ring-offset-2 ring-amber-500 dark:ring-offset-slate-900' : ''} ${item.isArchived ? 'opacity-60' : ''}`}
                                >
                                    <div className="flex justify-between items-start">
                                        <p className={`font-semibold text-sm text-slate-800 dark:text-slate-100 ${item.isArchived ? 'line-through' : ''}`}>{item.title}</p>
                                        <div className="flex items-center space-x-1">
                                            {item.sourceAssessmentId && item.sourceQuestionId && (
                                                <SourceReferenceTooltip assessmentId={item.sourceAssessmentId} questionId={item.sourceQuestionId} />
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                                        <div className="flex items-center space-x-1" title={owner?.name}>
                                            <UserIcon className="w-3.5 h-3.5" />
                                            <span>{owner?.name.split(' ')[0] || 'N/A'}</span>
                                        </div>
                                        <StatusBadge status={status} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
};

// --- LIST VIEW ---
const ListView: React.FC<{
    items: RoadmapItem[];
    statuses: RoadmapStatusOption[];
    onItemClick: (item: RoadmapItem) => void;
    mode: VantageMode;
    internallyHighlightedId: string | null;
    isEditable: boolean;
}> = ({ items, statuses, onItemClick, mode, internallyHighlightedId, isEditable }) => {
    const listGroups = useMemo(() => {
        return items.reduce((acc, item) => {
            const quarter = getQuarter(new Date(item.startDate));
            if (!acc[quarter]) {
                acc[quarter] = [];
            }
            acc[quarter].push(item);
            return acc;
        }, {} as Record<string, RoadmapItem[]>);
    }, [items]);

    const sortedQuarters = Object.keys(listGroups).sort((a, b) => {
        const [aQ, aY] = a.split(' ');
        const [bQ, bY] = b.split(' ');
        if (aY !== bY) return Number(aY) - Number(bY);
        return Number(aQ.slice(1)) - Number(bQ.slice(1));
    });

    return (
        <div className="flex-1 overflow-y-auto px-2">
            <div className="grid grid-cols-12 gap-x-4 text-xs font-bold uppercase text-slate-400 dark:text-slate-500 px-4 py-2 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-slate-100 dark:bg-slate-800/50">
                <div className="col-span-5">Initiative</div>
                <div className="col-span-3">Timeline</div>
                <div className="col-span-2">Owner</div>
                <div className="col-span-2">Status</div>
            </div>
            {sortedQuarters.map(quarter => (
                <div key={quarter} className="mt-4">
                    <h4 className="font-bold text-slate-700 dark:text-slate-200 px-4 py-1">{quarter}</h4>
                    {listGroups[quarter].map(item => {
                        const owner = MOCK_USERS.find(u => u.id === item.ownerId);
                        const status = statuses.find(s => s.id === item.statusId);
                        return (
                            <div
                                key={item.id}
                                onClick={() => {
                                    // In meeting mode, only allow clicking to edit if user has permissions
                                    if (mode === 'editor' || isEditable) {
                                        onItemClick(item);
                                    }
                                }}
                                className={`grid grid-cols-12 gap-x-4 items-center p-4 border-l-4 rounded-r-md my-1 transition-colors duration-300 ${mode === 'editor' || isEditable ? 'cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700/50' : ''} ${internallyHighlightedId === item.id ? 'bg-amber-100 dark:bg-amber-900/50 ring-2 ring-amber-400' : ''} ${item.isArchived ? 'opacity-60' : ''}`}
                                style={{ borderLeftColor: status?.color || 'transparent' }}
                            >
                                <div className={`col-span-5 font-semibold text-slate-800 dark:text-slate-100 ${item.isArchived ? 'line-through' : ''} flex items-center`}>
                                    {item.title}
                                    {item.sourceAssessmentId && item.sourceQuestionId && (
                                        <SourceReferenceTooltip assessmentId={item.sourceAssessmentId} questionId={item.sourceQuestionId} />
                                    )}
                                </div>
                                <div className="col-span-3 text-sm text-slate-500 dark:text-slate-400">{formatDateRange(item.startDate, item.endDate)}</div>
                                <div className="col-span-2 text-sm text-slate-500 dark:text-slate-400">{owner?.name || 'N/A'}</div>
                                <div className="col-span-2">{status && <StatusBadge status={status} />}</div>
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
};


// --- MAIN MODULE COMPONENT ---
export const RoadMap: React.FC<RoadMapProps> = ({ mode, data, onDataChange }) => {
    const { roadmapStatuses } = useSettings();
    const { highlightedItemId, setHighlightedItemId } = useStoryboard();
    const { canEditReports } = usePermissions();
    const [internallyHighlightedId, setInternallyHighlightedId] = useState<string | null>(null);
    const [view, setView] = useState<ViewType>('list');
    const [modalState, setModalState] = useState<{ isOpen: boolean, item: RoadmapItem | Omit<RoadmapItem, 'id'> | null }>({ isOpen: false, item: null });
    const [filters, setFilters] = useState({ startDate: '', endDate: '', statusId: '', showArchived: false });

    const items = data.items || [];
    const isEditable = canEditReports;

    useEffect(() => {
        // Check if the highlighted item is part of this component's data
        const isHighlightable = items.some(item => item.id === highlightedItemId);
        if (highlightedItemId && isHighlightable) {
            setInternallyHighlightedId(highlightedItemId);
    
            const timer = setTimeout(() => {
                setInternallyHighlightedId(null);
                setHighlightedItemId(null); // Clear the global highlight state so it doesn't trigger again
            }, 3000); // Highlight for 3 seconds
    
            return () => clearTimeout(timer);
        }
    }, [highlightedItemId, items, setHighlightedItemId]);

    const filteredItems = useMemo(() => {
        return items.filter(item => {
            if (!filters.showArchived && item.isArchived) return false;
            if (filters.showArchived && !item.isArchived) return false;

            const startDate = filters.startDate ? new Date(filters.startDate) : null;
            const endDate = filters.endDate ? new Date(filters.endDate) : null;
            const itemStartDate = new Date(item.startDate);
            const itemEndDate = new Date(item.endDate);

            if (startDate && itemEndDate < startDate) return false;
            if (endDate && itemStartDate > endDate) return false;
            if (filters.statusId && item.statusId !== filters.statusId) return false;
            return true;
        });
    }, [items, filters]);

    const handleSaveItem = (itemData: RoadmapItem | Omit<RoadmapItem, 'id'>) => {
        if ('id' in itemData) {
            onDataChange({ items: items.map(i => i.id === itemData.id ? itemData : i) });
        } else {
            const newItem: RoadmapItem = { id: `rm-${Date.now()}`, ...itemData };
            onDataChange({ items: [...items, newItem] });
        }
    };

    const handleDeleteItem = (id: string) => {
        onDataChange({ items: items.filter(i => i.id !== id) });
    };

    const handleStatusChange = (itemId: string, newStatusId: string) => {
        onDataChange({
            items: items.map(item => item.id === itemId ? { ...item, statusId: newStatusId } : item)
        });
    };

    const openModal = (item: RoadmapItem | null) => {
        if (item) {
            setModalState({ isOpen: true, item });
        } else {
            // FIX: Added missing isMilestone property to satisfy Omit<RoadmapItem, 'id'> type.
            const newItem: Omit<RoadmapItem, 'id'> = {
                title: '',
                description: '',
                ownerId: '',
                startDate: new Date().toISOString(),
                endDate: new Date().toISOString(),
                statusId: roadmapStatuses[0]?.id || '',
                isMilestone: false,
                plannedCost: undefined,
                actualCost: undefined,
                isArchived: false,
            };
            setModalState({ isOpen: true, item: newItem });
        }
    };

    return (
        <div className="flex flex-col h-[70vh]">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-t-lg">
                <div className="flex items-center gap-4">
                    <div className="flex items-center space-x-1 bg-slate-200 dark:bg-slate-700 p-1 rounded-lg">
                        <button onClick={() => setView('list')} className={`p-1.5 rounded-md ${view === 'list' ? 'bg-white dark:bg-slate-600' : ''}`}><ListBulletIcon /></button>
                        <button onClick={() => setView('kanban')} className={`p-1.5 rounded-md ${view === 'kanban' ? 'bg-white dark:bg-slate-600' : ''}`}><ViewColumnsIcon /></button>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                        <CalendarDaysIcon className="w-5 h-5 flex-shrink-0" />
                        <input type="date" value={filters.startDate} onChange={e => setFilters(f => ({...f, startDate: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none dark:text-slate-200"/>
                        <span>-</span>
                        <input type="date" value={filters.endDate} onChange={e => setFilters(f => ({...f, endDate: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none dark:text-slate-200"/>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                        <FunnelIcon className="w-5 h-5 flex-shrink-0" />
                        <select value={filters.statusId} onChange={e => setFilters(f => ({...f, statusId: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none appearance-none dark:text-slate-200">
                            <option value="">All Statuses</option>
                            {roadmapStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={filters.showArchived} onChange={e => setFilters(f => ({...f, showArchived: e.target.checked}))} className="h-4 w-4 rounded text-[--accent-600] focus:ring-[--accent-500]"/>
                        <span>Show Archived</span>
                    </label>
                </div>
                {(mode === 'editor' || isEditable) && (
                    <button onClick={() => openModal(null)} className="flex items-center px-3 py-1.5 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700]">
                        <PlusCircleIcon className="w-4 h-4 mr-1.5" />
                        Add Initiative
                    </button>
                )}
            </div>

            {/* Body */}
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-100 dark:bg-slate-800/50">
                {view === 'list'
                    ? <ListView items={filteredItems} statuses={roadmapStatuses} onItemClick={openModal} mode={mode} internallyHighlightedId={internallyHighlightedId} isEditable={isEditable} />
                    : <KanbanView items={filteredItems} statuses={roadmapStatuses} onItemClick={openModal} onStatusChange={handleStatusChange} mode={mode} internallyHighlightedId={internallyHighlightedId} isEditable={isEditable} />
                }
                {filteredItems.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg m-4">
                        <p className="text-sm text-slate-500">No initiatives match your filters.</p>
                    </div>
                )}
            </div>

            <InitiativeModal
                isOpen={modalState.isOpen}
                item={modalState.item}
                onClose={() => setModalState({ isOpen: false, item: null })}
                onSave={handleSaveItem}
                onDelete={handleDeleteItem}
            />
        </div>
    );
};
