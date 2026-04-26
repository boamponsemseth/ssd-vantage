


import React, { useState, useMemo } from 'react';
import { useAuditLog } from '../hooks/useAuditLog';
import { useCompany } from '../hooks/useCompany';
import { useSettings } from '../hooks/useSettings';
import { AuditLogActionType } from '../types';
// FIX: Added missing icon imports
import { ArrowLeftEndOnRectangleIcon, ArrowRightStartOnRectangleIcon, CalendarDaysIcon, PencilIcon, PlusCircleIcon, TrashIcon, BuildingOfficeIcon, ClipboardDocumentCheckIcon, ChartBarIcon, DocumentIcon } from './icons/IconComponents';

const actionTypeConfig: { [key in AuditLogActionType]: { color: string; icon: React.FC<{ className?: string }> } } = {
    [AuditLogActionType.USER_LOGIN]: { color: 'green', icon: ArrowRightStartOnRectangleIcon },
    [AuditLogActionType.USER_LOGOUT]: { color: 'gray', icon: ArrowLeftEndOnRectangleIcon },
    [AuditLogActionType.REPORT_CREATE]: { color: 'green', icon: PlusCircleIcon },
    [AuditLogActionType.REPORT_UPDATE]: { color: 'blue', icon: PencilIcon },
    [AuditLogActionType.REPORT_DELETE]: { color: 'red', icon: TrashIcon },
    [AuditLogActionType.MODULE_CREATE]: { color: 'green', icon: PlusCircleIcon },
    [AuditLogActionType.MODULE_UPDATE]: { color: 'blue', icon: PencilIcon },
    [AuditLogActionType.MODULE_DELETE]: { color: 'red', icon: TrashIcon },
    [AuditLogActionType.SNAPSHOT_CREATE]: { color: 'purple', icon: PlusCircleIcon },
    [AuditLogActionType.USER_CREATE]: { color: 'green', icon: PlusCircleIcon },
    [AuditLogActionType.USER_UPDATE]: { color: 'blue', icon: PencilIcon },
    [AuditLogActionType.USER_DELETE]: { color: 'red', icon: TrashIcon },
    [AuditLogActionType.COMPANY_CREATE]: { color: 'green', icon: BuildingOfficeIcon },
    [AuditLogActionType.COMPANY_UPDATE]: { color: 'blue', icon: PencilIcon },
    [AuditLogActionType.COMPANY_DELETE]: { color: 'red', icon: TrashIcon },
    [AuditLogActionType.ASSESSMENT_CREATE]: { color: 'green', icon: ChartBarIcon },
    [AuditLogActionType.ASSESSMENT_UPDATE]: { color: 'blue', icon: PencilIcon },
    [AuditLogActionType.ASSESSMENT_DELETE]: { color: 'red', icon: TrashIcon },
    [AuditLogActionType.LOG_ITEM_CREATE]: { color: 'green', icon: ClipboardDocumentCheckIcon },
    [AuditLogActionType.LOG_ITEM_UPDATE]: { color: 'blue', icon: PencilIcon },
    [AuditLogActionType.LOG_ITEM_DELETE]: { color: 'red', icon: TrashIcon },
    [AuditLogActionType.DOCUMENT_CREATE]: { color: 'green', icon: DocumentIcon },
    [AuditLogActionType.DOCUMENT_UPDATE]: { color: 'blue', icon: PencilIcon },
    [AuditLogActionType.DOCUMENT_DELETE]: { color: 'red', icon: TrashIcon },
};

const colorClasses: Record<string, string> = {
    green: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    red: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
    gray: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
}

export const AuditLogPage: React.FC = () => {
    const { logEntries } = useAuditLog();
    const { companies, companyUsers } = useCompany();
    const { serviceProviderUsers } = useSettings();
    const [filters, setFilters] = useState({ companyId: '', actionType: '', startDate: '', endDate: '', search: '' });

    const filteredLogs = useMemo(() => {
        return logEntries.filter(log => {
            const logDate = new Date(log.timestamp);
            const startDate = filters.startDate ? new Date(filters.startDate) : null;
            if (startDate) startDate.setHours(0,0,0,0);
            const endDate = filters.endDate ? new Date(filters.endDate) : null;
            if (endDate) endDate.setHours(23,59,59,999);

            if (filters.companyId && log.companyId !== filters.companyId) return false;
            if (filters.actionType && log.actionType !== filters.actionType) return false;
            if (startDate && logDate < startDate) return false;
            if (endDate && logDate > endDate) return false;
            if (filters.search && !log.details.toLowerCase().includes(filters.search.toLowerCase())) return false;
            
            return true;
        });
    }, [logEntries, filters]);

    const handleFilterChange = (key: keyof typeof filters, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const getUserName = (userId: string) => {
        const spUser = serviceProviderUsers.find(u => u.id === userId);
        if (spUser) return spUser.name;
        
        const clientUser = companyUsers.find(u => u.id === userId);
        if (clientUser) return clientUser.name;
        
        return 'Unknown User';
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-6">Audit Log</h1>

            <div className="p-4 bg-slate-100 dark:bg-slate-800/50 rounded-lg space-y-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <input type="text" placeholder="Search details..." value={filters.search} onChange={e => handleFilterChange('search', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"/>
                    <select value={filters.companyId} onChange={e => handleFilterChange('companyId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500">
                        <option value="">All Companies</option>
                        {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select value={filters.actionType} onChange={e => handleFilterChange('actionType', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500">
                        <option value="">All Action Types</option>
                        {Object.values(AuditLogActionType).map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                    <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                        <CalendarDaysIcon className="w-5 h-5 flex-shrink-0" />
                        <input type="date" value={filters.startDate} onChange={e => handleFilterChange('startDate', e.target.value)} className="w-full p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none text-slate-800 dark:text-slate-200 dark:[color-scheme:dark]"/>
                        <span>-</span>
                        <input type="date" value={filters.endDate} onChange={e => handleFilterChange('endDate', e.target.value)} className="w-full p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none text-slate-800 dark:text-slate-200 dark:[color-scheme:dark]"/>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky top-0">
                        <tr>
                            <th className="px-4 py-3">Action</th>
                            <th className="px-4 py-3">User</th>
                            <th className="px-4 py-3">Company</th>
                            <th className="px-4 py-3 w-1/2">Details</th>
                            <th className="px-4 py-3">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {filteredLogs.map(log => {
                            const config = actionTypeConfig[log.actionType];
                            const Icon = config.icon;
                            return (
                                <tr key={log.id}>
                                    <td className="px-4 py-3">
                                        <div className={`inline-flex items-center space-x-2 px-2 py-1 rounded-full text-xs font-semibold ${colorClasses[config.color]}`}>
                                            <Icon className="w-3.5 h-3.5" />
                                            <span>{log.actionType}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{getUserName(log.userId)}</td>
                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{companies.find(c => c.id === log.companyId)?.name || 'N/A'}</td>
                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{log.details}</td>
                                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                 </table>
                  {filteredLogs.length === 0 && (
                    <div className="text-center py-20">
                        <p className="font-semibold text-slate-600 dark:text-slate-300">No log entries found.</p>
                        <p className="text-xs text-slate-400 mt-1">Try adjusting your filters.</p>
                    </div>
                 )}
            </div>
        </div>
    );
};