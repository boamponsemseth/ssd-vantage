

import React, { useState, useMemo } from 'react';
import { LogItem, LogItemType, User, MeetingType } from '../types';
import { useLog } from '../hooks/useLog';
import { AVAILABLE_MODULES } from '../constants';
import { UserIcon, CalendarDaysIcon, TagIcon, XMarkIcon } from '../components/icons/IconComponents';
import { useSettings } from '../hooks/useSettings';
import { useStoryboard } from '../hooks/useStoryboard';
import { useAssignableUsers } from '../hooks/useAssignableUsers';

interface DecisionsActionsNotesProps {}

const StatusBadge: React.FC<{ statusId: string | undefined }> = ({ statusId }) => {
    const { actionStatuses } = useSettings();
    const status = actionStatuses.find(s => s.id === statusId);
    if (!status) return null;

    return (
        <span 
            className="px-2 py-0.5 text-xs font-semibold rounded-full"
            style={{ 
                backgroundColor: `${status.color}20`,
                color: status.color 
            }}
        >
            {status.name}
        </span>
    );
}

const PriorityBadge: React.FC<{ priority?: 'High' | 'Medium' | 'Low' }> = ({ priority = 'Medium' }) => {
    const colors = {
        High: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
        Medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
        Low: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    };
    return (
        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${colors[priority]}`}>
            {priority}
        </span>
    );
};

const TypeBadge: React.FC<{ type: LogItemType }> = ({ type }) => {
    const styles = {
        [LogItemType.ACTION]: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
        [LogItemType.DECISION]: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200',
        [LogItemType.NOTE]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    };
    const text = type === LogItemType.ACTION ? 'Action' : type;
    return <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${styles[type]}`}>{text}</span>;
}

const UserDisplay: React.FC<{ userId: string | undefined, users: {id: string; name: string}[] }> = ({ userId, users }) => {
    const user = users.find(u => u.id === userId);
    if (!user) return <span className="text-xs text-slate-400">Unassigned</span>;
    return (
        <div className="flex items-center space-x-2" title={user.name}>
            <UserIcon className="w-4 h-4 text-slate-500" />
            <span className="text-xs text-slate-600 dark:text-slate-300 truncate">{user.name}</span>
        </div>
    );
};

const MeetingTypeBadge: React.FC<{ type?: MeetingType }> = ({ type }) => {
    if (!type) return null;
    return (
        <span 
            className="px-2 py-0.5 text-xs font-semibold rounded-full"
            style={{ 
                backgroundColor: `${type.color}20`, // 20% opacity
                color: type.color 
            }}
        >
            {type.name}
        </span>
    );
};

// --- MODAL COMPONENT ---
const LogItemModal: React.FC<{
    item: LogItem | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (item: LogItem) => void;
}> = ({ item, isOpen, onClose, onSave }) => {
    const { meetingTypes, actionStatuses } = useSettings();
    const assignableUsers = useAssignableUsers();
    const [editedItem, setEditedItem] = useState<LogItem | null>(item);

    React.useEffect(() => { setEditedItem(item) }, [item]);

    if (!isOpen || !editedItem) return null;

    const handleSave = () => { onSave(editedItem); onClose(); };
    
    const handleFieldChange = (field: keyof LogItem, value: any) => {
        setEditedItem(prev => prev ? { ...prev, [field]: value } : null);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Edit {editedItem.type}</h2>
                <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
            </header>
            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Content</label>
                    <textarea value={editedItem.content} onChange={e => handleFieldChange('content', e.target.value)} rows={3} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500" placeholder={`Enter the main content of the ${editedItem.type.toLowerCase()}...`}/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Details (optional)</label>
                    <textarea value={editedItem.details || ''} onChange={e => handleFieldChange('details', e.target.value)} rows={4} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500" placeholder="Add any extra details, context, or notes here..."/>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Meeting Type</label>
                        <select value={editedItem.meetingTypeId || ''} onChange={e => handleFieldChange('meetingTypeId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500">
                             <option value="">None</option>
                             {meetingTypes.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
                        </select>
                    </div>
                    {editedItem.type === LogItemType.ACTION && (
                       <>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Assigned To</label>
                            <select value={editedItem.assignedTo || ''} onChange={e => handleFieldChange('assignedTo', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500">
                                <option value="">Unassigned</option>
                                {assignableUsers.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Status</label>
                            <select value={editedItem.statusId || ''} onChange={e => handleFieldChange('statusId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500">
                                {actionStatuses.map(status => <option key={status.id} value={status.id}>{status.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Priority</label>
                            <select 
                                value={editedItem.priority || 'Medium'} 
                                onChange={e => handleFieldChange('priority', e.target.value)}
                                className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                            >
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>
                       </>
                    )}
                </div>
            </div>
            <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end space-x-2">
                <button onClick={onClose} className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 font-semibold rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">Cancel</button>
                <button onClick={handleSave} className="px-4 py-2 text-sm bg-sky-600 text-white font-semibold rounded-md hover:bg-sky-700">Save Changes</button>
            </footer>
        </div>
    </div>
    )
}

export const DecisionsActionsNotes: React.FC<DecisionsActionsNotesProps> = () => {
    const { logItems, updateLogItem } = useLog();
    const { meetingTypes } = useSettings();
    const { modules, setHighlightedItemId } = useStoryboard();
    const assignableUsers = useAssignableUsers();
    
    const [searchTerm, setSearchTerm] = useState('');
    const [activeType, setActiveType] = useState<LogItemType | 'All'>('All');
    const [selectedSource, setSelectedSource] = useState('');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [editingItem, setEditingItem] = useState<LogItem | null>(null);
    
    const sortedLogItems = useMemo(() => 
        [...logItems].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    , [logItems]);

    const sourceOptions = useMemo(() => {
        const moduleSources = new Set<string>();
        logItems.forEach(item => {
            const moduleInstance = modules.find(m => m.id === item.moduleId);
            if (moduleInstance) {
                moduleSources.add(moduleInstance.type);
            }
        });

        const moduleOptions = Array.from(moduleSources).map(type => {
            const moduleDef = AVAILABLE_MODULES.find(def => def.type === type);
            return {
                value: `module_${type}`,
                name: moduleDef?.name || 'Unknown Module'
            };
        }).sort((a, b) => a.name.localeCompare(b.name));

        const meetingTypeOptions = meetingTypes.map(type => ({
            value: `type_${type.id}`,
            name: type.name
        })).sort((a, b) => a.name.localeCompare(b.name));

        return { moduleOptions, meetingTypeOptions };
    }, [logItems, modules, meetingTypes]);

    const filteredItems = useMemo(() => {
        return sortedLogItems.filter(item => {
            const itemDate = new Date(item.createdAt);
            const startDate = dateRange.start ? new Date(dateRange.start) : null;
            if (startDate) startDate.setHours(0,0,0,0);
            
            const endDate = dateRange.end ? new Date(dateRange.end) : null;
            if (endDate) endDate.setHours(23,59,59,999);

            const searchMatch = !searchTerm || item.content.toLowerCase().includes(searchTerm.toLowerCase());
            const typeMatch = activeType === 'All' || item.type === activeType;
            
            let sourceMatch = true;
            if (selectedSource) {
                const [sourceCat, sourceId] = selectedSource.split('_');
                if (sourceCat === 'type') {
                    sourceMatch = item.meetingTypeId === sourceId;
                } else if (sourceCat === 'module') {
                    const moduleInstance = modules.find(m => m.id === item.moduleId);
                    sourceMatch = moduleInstance?.type === sourceId;
                }
            }
            
            const startDateMatch = !startDate || itemDate >= startDate;
            const endDateMatch = !endDate || itemDate <= endDate;
            
            return searchMatch && typeMatch && sourceMatch && startDateMatch && endDateMatch;
        });
    }, [sortedLogItems, searchTerm, activeType, selectedSource, dateRange, modules]);
    
    const typeFilters: (LogItemType | 'All')[] = ['All', LogItemType.DECISION, LogItemType.ACTION, LogItemType.NOTE];
    const getTypeButtonText = (type: LogItemType | 'All') => {
        if (type === 'All') return 'All';
        if (type === LogItemType.ACTION) return 'Action Items';
        return `${type}s`;
    }

    const handleSaveItem = (item: LogItem) => {
        updateLogItem(item.id, item);
    };

    const handleSourceClick = (item: LogItem) => {
        const targetModule = modules.find(m => m.id === item.moduleId);
        if (!targetModule) return;

        // If there's a linked item (like a risk or rec), highlight it.
        if (item.linkedItemId) {
            setHighlightedItemId(item.linkedItemId);
        }

        const element = document.getElementById(`module-wrapper-${item.moduleId}`);
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className="space-y-6">
             <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                        type="text"
                        placeholder="Search all items..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
                    />
                     <div>
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Filter Source</label>
                        <div className="relative">
                            <TagIcon className="w-5 h-5 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <select value={selectedSource} onChange={e => setSelectedSource(e.target.value)} className="w-full pl-10 p-2 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 appearance-none">
                                <option value="">All Sources</option>
                                {sourceOptions.meetingTypeOptions.length > 0 && (
                                    <optgroup label="Meeting Types">
                                        {sourceOptions.meetingTypeOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.name}</option>)}
                                    </optgroup>
                                )}
                                {sourceOptions.moduleOptions.length > 0 && (
                                    <optgroup label="Modules">
                                        {sourceOptions.moduleOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.name}</option>)}
                                    </optgroup>
                                )}
                            </select>
                        </div>
                    </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center space-x-1 bg-slate-200 dark:bg-slate-800 p-1 rounded-lg">
                        {typeFilters.map(type => (
                            <button
                                key={type}
                                onClick={() => setActiveType(type)}
                                className={`px-3 py-1 text-sm font-semibold rounded-md transition-all duration-200 ${
                                    activeType === type ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-400 shadow' : 'text-slate-600 dark:text-slate-300'
                                }`}
                            >
                                {getTypeButtonText(type)}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                        <CalendarDaysIcon className="w-5 h-5 flex-shrink-0" />
                        <input type="date" value={dateRange.start} onChange={e => setDateRange(f => ({...f, start: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500" />
                        <span>-</span>
                        <input type="date" value={dateRange.end} onChange={e => setDateRange(f => ({...f, end: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500" />
                    </div>
                </div>
            </div>
            <div className="overflow-x-auto bg-white dark:bg-slate-800 rounded-lg shadow">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        <tr>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3 w-1/2">Content</th>
                            <th className="px-4 py-3">Assigned To</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Priority</th>
                            <th className="px-4 py-3">Source</th>
                            <th className="px-4 py-3">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {filteredItems.map(item => {
                             const sourceModuleInstance = modules.find(m => m.id === item.moduleId);
                             const sourceModuleDef = sourceModuleInstance ? AVAILABLE_MODULES.find(def => def.type === sourceModuleInstance.type) : null;
                             const meetingType = meetingTypes.find(t => t.id === item.meetingTypeId);
                             return (
                                <tr key={item.id} onClick={() => setEditingItem(item)} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer">
                                    <td className="px-4 py-3"><TypeBadge type={item.type} /></td>
                                    <td className="px-4 py-3 text-slate-800 dark:text-slate-100 font-medium">{item.content}</td>
                                    <td className="px-4 py-3"><UserDisplay userId={item.assignedTo} users={assignableUsers} /></td>
                                    <td className="px-4 py-3">{item.statusId && <StatusBadge statusId={item.statusId} />}</td>
                                    <td className="px-4 py-3">
                                        {item.type === LogItemType.ACTION && <PriorityBadge priority={item.priority} />}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-col space-y-1 items-start">
                                            {sourceModuleDef ? (
                                                <button onClick={(e) => { e.stopPropagation(); handleSourceClick(item); }} className="text-sky-600 dark:text-sky-400 hover:underline text-xs font-semibold text-left">
                                                    {sourceModuleDef.name}
                                                </button>
                                            ) : <span className="text-xs text-slate-400">N/A</span>}
                                            {meetingType && <MeetingTypeBadge type={meetingType} />}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap">{new Date(item.createdAt).toLocaleDateString()}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
             {filteredItems.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No items match your filters.</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Try adjusting your search or filter criteria.</p>
                </div>
             )}
             <LogItemModal
                isOpen={!!editingItem}
                item={editingItem}
                onClose={() => setEditingItem(null)}
                onSave={handleSaveItem}
             />
        </div>
    );
};