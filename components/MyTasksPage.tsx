
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useLog } from '../hooks/useLog';
import { useCompany } from '../hooks/useCompany';
import { useReports } from '../hooks/useReports';
import { useSettings } from '../hooks/useSettings';
import { useNotification } from '../hooks/useNotification';
import { useAuth } from '../hooks/useAuth';
import { LogItem, LogItemType, ActionStatusOption, Report, Company, NotificationType } from '../types';
import { BuildingOfficeIcon, CalendarDaysIcon, FunnelIcon, UserIcon, XMarkIcon, PlusCircleIcon, PencilIcon, TrashIcon, LinkIcon, CheckCircleIcon } from './icons/IconComponents';

const SERVICE_PROVIDER_USER_ID = 'spu-1'; // Fallback if no auth user

interface TasksPageProps {
    onSelectReport: (reportId: string) => void;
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

const TaskStatusDropdown: React.FC<{
    item: LogItem;
    statuses: ActionStatusOption[];
    onUpdate: (id: string, updates: Partial<LogItem>) => void;
}> = ({ item, statuses, onUpdate }) => {
    return (
        <select
            value={item.statusId || ''}
            onChange={(e) => onUpdate(item.id, { statusId: e.target.value })}
            onClick={(e) => e.stopPropagation()} // Prevent row click from firing
            className="p-1 text-xs bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-md border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-1 focus:ring-[--accent-500]"
        >
            {statuses.map(status => <option key={status.id} value={status.id}>{status.name}</option>)}
        </select>
    );
};

const TaskEditorModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    item: LogItem | Partial<LogItem> | null;
    onSave: (item: LogItem | Omit<LogItem, 'id'>) => void;
    onDelete?: (id: string) => void;
    isNew: boolean;
    companyUsers: { id: string, name: string }[];
    companies: Company[];
    reports: Report[];
    actionStatuses: ActionStatusOption[];
    currentUser: any;
    onSelectReport: (reportId: string) => void; // For navigation
}> = ({ isOpen, onClose, item, onSave, onDelete, isNew, companyUsers, companies, reports, actionStatuses, currentUser, onSelectReport }) => {
    const { addNotification } = useNotification();
    const [editedItem, setEditedItem] = useState<Partial<LogItem>>(item || {});
    const [selectedCompanyId, setSelectedCompanyId] = useState<string>(currentUser.companyId || '');
    const [selectedReportId, setSelectedReportId] = useState<string>('');

    // Reset state when opening for a new item
    useEffect(() => {
        if (isOpen) {
            if (isNew) {
                setEditedItem({ 
                    content: '', 
                    type: LogItemType.ACTION, 
                    createdAt: new Date().toISOString(),
                    createdBy: currentUser.id,
                    statusId: actionStatuses[0]?.id,
                    priority: 'Medium'
                });
                setSelectedCompanyId(currentUser.companyId || '');
                setSelectedReportId('');
            } else {
                setEditedItem(item || {});
                // Try to infer company/report from existing item
                if (item && item.moduleId) {
                    const report = reports.find(r => r.modules.some(m => m.id === item.moduleId));
                    if (report) {
                        setSelectedCompanyId(report.companyId);
                        setSelectedReportId(report.id);
                    }
                }
            }
        }
    }, [isOpen, isNew, item, currentUser, actionStatuses, reports]);

    // Find a valid moduleId when report changes (for new items)
    useEffect(() => {
        if (isNew && selectedReportId) {
            const report = reports.find(r => r.id === selectedReportId);
            if (report) {
                // Try to find a Decisions/Actions module, or fallback to any module
                const daModule = report.modules.find(m => m.type === 'DECISIONS_ACTIONS_NOTES');
                if (daModule) {
                    setEditedItem(prev => ({ ...prev, moduleId: daModule.id }));
                } else if (report.modules.length > 0) {
                    setEditedItem(prev => ({ ...prev, moduleId: report.modules[0].id }));
                }
            }
        }
    }, [selectedReportId, isNew, reports]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!editedItem.content) return alert("Task content is required");
        if (!editedItem.moduleId && isNew) return alert("Please select a report to attach this task to.");
        
        onSave(editedItem as LogItem);

        // --- TRIGGER NOTIFICATION ---
        // If assigned to someone else, notify them
        if (editedItem.assignedTo && editedItem.assignedTo !== currentUser.id) {
            // In a real app we'd have robust user lookup. Here we trust assignee exists if ID is set.
            addNotification({
                type: NotificationType.TASK_ASSIGNED,
                userId: editedItem.assignedTo,
                title: 'New Task Assigned',
                message: `${currentUser.name} assigned you a task: "${editedItem.content}"`,
            });
        }

        onClose();
    };

    const handleDelete = () => {
        if (onDelete && editedItem.id) {
            onDelete(editedItem.id);
            onClose();
        }
    }

    const availableReports = reports.filter(r => r.companyId === selectedCompanyId);
    
    // Filter users based on selected company context
    const availableUsers = companyUsers.filter(u => !selectedCompanyId || (u as any).companyId === selectedCompanyId || u.name.includes('(SP)')); // quick hack for SP users

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{isNew ? 'Add Task' : 'Edit Task'}</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                </header>
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                    
                    {/* Context Selection (Only for New or viewing existing context) */}
                    <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg space-y-4 border border-slate-200 dark:border-slate-700">
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Context</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Client</label>
                                <select 
                                    value={selectedCompanyId} 
                                    onChange={e => { setSelectedCompanyId(e.target.value); setSelectedReportId(''); }}
                                    disabled={!isNew || !!currentUser.companyId}
                                    className="w-full p-2 text-sm bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-md text-slate-800 dark:text-slate-100"
                                >
                                    <option value="">Select Client...</option>
                                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Report</label>
                                <select 
                                    value={selectedReportId} 
                                    onChange={e => setSelectedReportId(e.target.value)}
                                    disabled={!isNew || !selectedCompanyId}
                                    className="w-full p-2 text-sm bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 rounded-md text-slate-800 dark:text-slate-100"
                                >
                                    <option value="">Select Report...</option>
                                    {availableReports.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
                                </select>
                            </div>
                        </div>
                        {!isNew && selectedReportId && (
                            <div className="flex justify-end">
                                <button 
                                    onClick={() => { onClose(); onSelectReport(selectedReportId); }}
                                    className="text-xs font-semibold text-[--accent-600] hover:underline flex items-center"
                                >
                                    <LinkIcon className="w-3 h-3 mr-1" />
                                    Go to Report
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Task Details */}
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Task Description</label>
                        <textarea 
                            value={editedItem.content || ''} 
                            onChange={e => setEditedItem(prev => ({ ...prev, content: e.target.value }))}
                            rows={2} 
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]" 
                            placeholder="What needs to be done?"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Additional Details</label>
                        <textarea 
                            value={editedItem.details || ''} 
                            onChange={e => setEditedItem(prev => ({ ...prev, details: e.target.value }))}
                            rows={3} 
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]" 
                            placeholder="More context..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Assigned To</label>
                            <select 
                                value={editedItem.assignedTo || ''} 
                                onChange={e => setEditedItem(prev => ({ ...prev, assignedTo: e.target.value }))}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"
                            >
                                <option value="">Unassigned</option>
                                {availableUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Due Date</label>
                            <input 
                                type="date"
                                value={editedItem.dueDate ? new Date(editedItem.dueDate).toISOString().split('T')[0] : ''}
                                onChange={e => setEditedItem(prev => ({ ...prev, dueDate: e.target.value ? new Date(e.target.value).toISOString() : undefined }))}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Status</label>
                            <select 
                                value={editedItem.statusId || ''} 
                                onChange={e => setEditedItem(prev => ({ ...prev, statusId: e.target.value }))}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"
                            >
                                {actionStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Priority</label>
                            <select 
                                value={editedItem.priority || 'Medium'} 
                                onChange={e => setEditedItem(prev => ({ ...prev, priority: e.target.value as any }))}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"
                            >
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <div>
                        {!isNew && onDelete && (
                            <button onClick={handleDelete} className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-semibold flex items-center">
                                <TrashIcon className="w-4 h-4 mr-1"/> Delete
                            </button>
                        )}
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={onClose} className="px-4 py-2 text-sm text-slate-700 dark:text-slate-200 font-semibold rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 text-sm bg-[--accent-600] text-white font-semibold rounded-md hover:bg-[--accent-700]">Save Task</button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export const TasksPage: React.FC<TasksPageProps> = ({ onSelectReport }) => {
    const { logItems, addLogItem, updateLogItem, deleteLogItem } = useLog();
    const { companies, companyUsers, impersonatedUserId } = useCompany();
    const { reports } = useReports();
    const { actionStatuses } = useSettings();
    const { user: authUser } = useAuth();

    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<LogItem | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>('');
    const [filterPriority, setFilterPriority] = useState<string>('');
    const [filterCompany, setFilterCompany] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');

    const currentUser = authUser || { id: SERVICE_PROVIDER_USER_ID, name: 'Service Provider', role: 'Service Provider' };
    const effectiveUserId = impersonatedUserId || currentUser.id;

    // Report Map for quick lookup of companyId from moduleId
    const reportModuleMap = useMemo(() => {
        const map = new Map<string, { reportId: string, companyId: string }>();
        reports.forEach(r => {
            r.modules.forEach(m => {
                map.set(m.id, { reportId: r.id, companyId: r.companyId });
            });
        });
        return map;
    }, [reports]);

    const tasks = useMemo(() => {
        return logItems.filter(item => {
            if (item.type !== LogItemType.ACTION) return false;
            
            const context = reportModuleMap.get(item.moduleId);
            const itemCompanyId = context?.companyId;

            if (impersonatedUserId) {
                const user = companyUsers.find(u => u.id === impersonatedUserId);
                if (user?.companyId !== itemCompanyId) return false;
            } else if (currentUser.role === 'Client') {
                 if (currentUser.companyId !== itemCompanyId) return false;
            }

            // Apply Filters
            if (filterStatus && item.statusId !== filterStatus) return false;
            if (filterPriority && item.priority !== filterPriority) return false;
            if (filterCompany && itemCompanyId !== filterCompany) return false;
            if (searchTerm && !item.content.toLowerCase().includes(searchTerm.toLowerCase())) return false;

            return true;
        }).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [logItems, effectiveUserId, reportModuleMap, filterStatus, filterPriority, filterCompany, searchTerm, impersonatedUserId, currentUser, companyUsers]);

    const handleCreateTask = () => {
        setEditingItem(null);
        setIsEditorOpen(true);
    };

    const handleEditTask = (task: LogItem) => {
        setEditingItem(task);
        setIsEditorOpen(true);
    };

    const handleSaveTask = (taskData: LogItem | Omit<LogItem, 'id'>) => {
        if ('id' in taskData) {
            updateLogItem(taskData.id, taskData);
        } else {
            addLogItem(taskData);
        }
    };

    const handleDeleteTask = (id: string) => {
        if (window.confirm("Are you sure you want to delete this task?")) {
            deleteLogItem(id);
        }
    };

    return (
        <div className="p-8 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Tasks</h1>
                <button onClick={handleCreateTask} className="flex items-center px-4 py-2 bg-[--accent-600] text-white font-semibold rounded-md hover:bg-[--accent-700] transition-colors shadow-sm">
                    <PlusCircleIcon className="w-5 h-5 mr-2" /> Add Task
                </button>
            </div>

            {/* Filter Bar */}
            <div className="bg-slate-100 dark:bg-slate-800/50 p-4 rounded-lg mb-6 flex flex-wrap gap-4 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <input 
                        type="text" 
                        placeholder="Search tasks..." 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-3 pr-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                    />
                </div>
                <div className="relative">
                    <FunnelIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select 
                        value={filterStatus} 
                        onChange={e => setFilterStatus(e.target.value)} 
                        className="pl-9 pr-8 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500] appearance-none"
                    >
                        <option value="">All Statuses</option>
                        {actionStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                <div className="relative">
                    <select 
                        value={filterPriority} 
                        onChange={e => setFilterPriority(e.target.value)} 
                        className="pl-3 pr-8 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500] appearance-none"
                    >
                        <option value="">All Priorities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                </div>
                {!impersonatedUserId && currentUser.role === 'Service Provider' && (
                    <div className="relative">
                        <BuildingOfficeIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <select 
                            value={filterCompany} 
                            onChange={e => setFilterCompany(e.target.value)} 
                            className="pl-9 pr-8 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500] appearance-none"
                        >
                            <option value="">All Clients</option>
                            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                )}
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-800 rounded-lg shadow border border-slate-200 dark:border-slate-700">
                {tasks.length > 0 ? (
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-3">Task</th>
                                <th className="px-6 py-3">Assigned To</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Priority</th>
                                <th className="px-6 py-3">Due Date</th>
                                <th className="px-6 py-3">Client</th>
                                <th className="px-6 py-3 w-[50px]"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {tasks.map(task => {
                                const assignee = companyUsers.find(u => u.id === task.assignedTo) || { name: 'Unassigned' };
                                const context = reportModuleMap.get(task.moduleId);
                                const company = companies.find(c => c.id === context?.companyId);
                                
                                return (
                                    <tr key={task.id} onClick={() => handleEditTask(task)} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors group">
                                        <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-100">{task.content}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2">
                                                <div className="h-6 w-6 rounded-full bg-slate-200 dark:bg-slate-600 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                                                    {assignee.name.charAt(0)}
                                                </div>
                                                <span className="text-slate-600 dark:text-slate-300">{assignee.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <TaskStatusDropdown item={task} statuses={actionStatuses} onUpdate={updateLogItem} />
                                        </td>
                                        <td className="px-6 py-4"><PriorityBadge priority={task.priority} /></td>
                                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                                            {task.dueDate ? (
                                                <div className="flex items-center space-x-1">
                                                    <CalendarDaysIcon className="w-4 h-4" />
                                                    <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                                                </div>
                                            ) : <span className="text-slate-400">-</span>}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{company?.name || 'N/A'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={(e) => { e.stopPropagation(); handleEditTask(task); }} className="text-slate-400 hover:text-[--accent-600]"><PencilIcon className="w-4 h-4" /></button>
                                                <button onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }} className="text-slate-400 hover:text-red-500"><TrashIcon className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full p-12">
                        <div className="bg-slate-100 dark:bg-slate-700/50 p-4 rounded-full mb-4">
                            <CheckCircleIcon className="w-12 h-12 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No tasks found</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Get started by creating a new task.</p>
                    </div>
                )}
            </div>

            <TaskEditorModal 
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                item={editingItem}
                onSave={handleSaveTask}
                onDelete={handleDeleteTask}
                isNew={!editingItem}
                companyUsers={companyUsers}
                companies={companies}
                reports={reports}
                actionStatuses={actionStatuses}
                currentUser={currentUser}
                onSelectReport={onSelectReport}
            />
        </div>
    );
};
