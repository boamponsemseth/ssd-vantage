


import React, { useState, useMemo } from 'react';
import { VantageMode, LogItemType, LogItem, User } from '../types';
import { useLog } from '../hooks/useLog';
import { CalendarDaysIcon, PlusCircleIcon, TagIcon, UserIcon, XMarkIcon } from '../components/icons/IconComponents';
import { useSettings } from '../hooks/useSettings';
import { useAssignableUsers } from '../hooks/useAssignableUsers';

// --- TYPE DEFINITIONS ---
interface MeetingSummaryProps {
  mode: VantageMode;
  moduleId: string;
}

// --- HELPER COMPONENTS ---
const StatusBadge: React.FC<{ statusId: string | undefined }> = ({ statusId }) => {
    const { actionStatuses } = useSettings();
    const status = actionStatuses.find(s => s.id === statusId);
    if (!status) return null;

    return (
        <span 
            className="px-2 py-0.5 text-xs font-semibold rounded-full"
            style={{ 
                backgroundColor: `${status.color}20`, // 20% opacity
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

const LogItemTile: React.FC<{ item: LogItem; onClick: () => void; users: { id: string; name: string }[] }> = ({ item, onClick, users }) => {
    const assignedUser = users.find(u => u.id === item.assignedTo);
    return (
        <div onClick={onClick} className="p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 cursor-pointer hover:shadow-md hover:border-[--accent-400] dark:hover:border-[--accent-600] transition-all">
            <div className="flex justify-between items-start mb-2">
                <p className="text-sm text-slate-800 dark:text-slate-100">{item.content}</p>
                {item.type === LogItemType.ACTION && <PriorityBadge priority={item.priority} />}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                {item.type === LogItemType.ACTION && (
                    <div className="flex items-center space-x-2">
                        {/* FIX: Wrapped UserIcon in a span to apply the title attribute, resolving the prop type error. */}
                        {assignedUser && <span title={`Assigned to ${assignedUser.name}`}><UserIcon className="w-4 h-4 text-slate-400" /></span>}
                        {item.statusId && <StatusBadge statusId={item.statusId} />}
                    </div>
                )}
                <div className="flex-1" />
                <span className="text-xs text-slate-400 dark:text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</span>
            </div>
        </div>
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
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{editedItem.id ? 'Edit' : 'Add'} {editedItem.type}</h2>
                <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
            </header>
            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Content</label>
                    <textarea value={editedItem.content} onChange={e => handleFieldChange('content', e.target.value)} rows={3} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]" placeholder={`Enter the main content of the ${editedItem.type.toLowerCase()}...`}/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Details (optional)</label>
                    <textarea value={editedItem.details || ''} onChange={e => handleFieldChange('details', e.target.value)} rows={4} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]" placeholder="Add any extra details, context, or notes here..."/>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Meeting Type</label>
                        <select value={editedItem.meetingTypeId || ''} onChange={e => handleFieldChange('meetingTypeId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]">
                             <option value="">None</option>
                             {meetingTypes.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
                        </select>
                    </div>
                    {editedItem.type === LogItemType.ACTION && (
                       <>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Assigned To</label>
                            <select value={editedItem.assignedTo || ''} onChange={e => handleFieldChange('assignedTo', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]">
                                <option value="">Unassigned</option>
                                {assignableUsers.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Status</label>
                            <select value={editedItem.statusId || ''} onChange={e => handleFieldChange('statusId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]">
                                {actionStatuses.map(status => <option key={status.id} value={status.id}>{status.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Priority</label>
                            <select 
                                value={editedItem.priority || 'Medium'} 
                                onChange={e => handleFieldChange('priority', e.target.value)}
                                className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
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
                <button onClick={handleSave} className="px-4 py-2 text-sm bg-[--accent-600] text-white font-semibold rounded-md hover:bg-[--accent-700]">Save</button>
            </footer>
        </div>
    </div>
    )
}


// --- MAIN MODULE ---
export const MeetingSummary: React.FC<MeetingSummaryProps> = ({ mode, moduleId }) => {
    const { logItems, addLogItem, updateLogItem } = useLog();
    const { meetingTypes, actionStatuses } = useSettings();
    const assignableUsers = useAssignableUsers();
    const [filters, setFilters] = useState({ startDate: '', endDate: '', typeId: '' });
    const [modalState, setModalState] = useState<{ isOpen: boolean; item: LogItem | null; type?: LogItemType }>({ isOpen: false, item: null });

    const filteredItems = useMemo(() => {
        return logItems.filter(item => {
            const itemDate = new Date(item.createdAt);
            const startDate = filters.startDate ? new Date(filters.startDate) : null;
            if(startDate) startDate.setHours(0,0,0,0);

            const endDate = filters.endDate ? new Date(filters.endDate) : null;
            if(endDate) endDate.setHours(23,59,59,999);
            
            if (startDate && itemDate < startDate) return false;
            if (endDate && itemDate > endDate) return false;
            if (filters.typeId && item.meetingTypeId !== filters.typeId) return false;
            return true;
        });
    }, [logItems, filters]);

    const handleOpenModal = (item: LogItem | null, type?: LogItemType) => {
        if (item) {
             setModalState({ isOpen: true, item });
        } else if (type) {
            const newItem: Omit<LogItem, 'id'> = {
                type,
                content: '',
                createdAt: new Date().toISOString(),
                createdBy: 'user-sp-1', // Mock current user
                moduleId,
                priority: 'Medium',
            };
            if (type === LogItemType.ACTION) {
                (newItem as Partial<LogItem>).statusId = actionStatuses[0]?.id || undefined;
            }
            setModalState({ isOpen: true, item: { ...newItem, id: '' } });
        }
    };
    
    const handleSaveItem = (item: LogItem) => {
        if (item.id) {
            updateLogItem(item.id, item);
        } else {
            const { id, ...newItemData } = item;
            addLogItem(newItemData);
        }
    }

    const renderColumn = (type: LogItemType) => (
        <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg flex-1">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800 dark:text-slate-100">{type}s</h3>
                <button onClick={() => handleOpenModal(null, type)} className="text-[--accent-600] hover:text-[--accent-700] dark:text-[--accent-400] dark:hover:text-[--accent-100]">
                    <PlusCircleIcon className="w-6 h-6" />
                </button>
            </div>
            <div className="space-y-3">
                {filteredItems.filter(i => i.type === type).map(item => (
                    <LogItemTile key={item.id} item={item} onClick={() => handleOpenModal(item)} users={assignableUsers} />
                ))}
            </div>
        </div>
    );

    return (
        <div>
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                <div className="flex items-center space-x-2">
                    <CalendarDaysIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    <input type="date" value={filters.startDate} onChange={e => setFilters(f => ({...f, startDate: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-[--accent-500]" />
                    <span className="text-slate-500 dark:text-slate-400">-</span>
                    <input type="date" value={filters.endDate} onChange={e => setFilters(f => ({...f, endDate: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-[--accent-500]" />
                </div>
                 <div className="flex items-center space-x-2">
                    <TagIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    <select value={filters.typeId} onChange={e => setFilters(f => ({...f, typeId: e.target.value}))} className="w-full p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-[--accent-500]">
                        <option value="">All Meeting Types</option>
                        {meetingTypes.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
                    </select>
                </div>
            </div>

            {/* Columns */}
            <div className="flex flex-col md:flex-row gap-6">
                {renderColumn(LogItemType.DECISION)}
                {renderColumn(LogItemType.ACTION)}
                {renderColumn(LogItemType.NOTE)}
            </div>

            <LogItemModal 
                isOpen={modalState.isOpen}
                item={modalState.item}
                onClose={() => setModalState({ isOpen: false, item: null })}
                onSave={handleSaveItem}
            />
        </div>
    );
};