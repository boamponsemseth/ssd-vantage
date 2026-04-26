
import React, { useMemo } from 'react';
import { Page, LogItemType } from '../../types';
import { useCompany } from '../../hooks/useCompany';
import { useLog } from '../../hooks/useLog';
import { useReports } from '../../hooks/useReports';
import { ClockIcon } from '../../components/icons/IconComponents';

const SERVICE_PROVIDER_USER_ID = 'spu-1';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className}`}>
        {children}
    </div>
);

interface TasksSummaryWidgetProps {
    handleNav: (page: Page) => void;
}

const priorityColors: Record<string, string> = {
    High: 'bg-red-500',
    Medium: 'bg-amber-500',
    Low: 'bg-green-500'
};

export const TasksSummaryWidget: React.FC<TasksSummaryWidgetProps> = ({ handleNav }) => {
    const { logItems } = useLog();
    const { reports } = useReports();
    const { companies, impersonatedUserId } = useCompany();
    
    const reportModuleMap = useMemo(() => new Map(reports.flatMap(r => r.modules.map(m => [m.id, r.companyId]))), [reports]);

    const myTasks = useMemo(() => {
        const userId = impersonatedUserId || SERVICE_PROVIDER_USER_ID;
        return logItems.filter(item => 
            item.type === LogItemType.ACTION && 
            item.assignedTo === userId && 
            item.statusId !== 'status-3' // Not 'Done'
        );
    }, [logItems, impersonatedUserId]);
    
    return (
        <Widget>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">My Open Tasks</h2>
            <div className="space-y-3">
                {myTasks.length > 0 ? myTasks.slice(0, 4).map(task => {
                    const companyId = reportModuleMap.get(task.moduleId);
                    const company = companies.find(c => c.id === companyId);
                    return (
                        <div key={task.id} className="p-2 bg-slate-50 dark:bg-slate-700/50 rounded-md">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate flex-1 mr-2">{task.content}</p>
                                <div className={`w-2 h-2 rounded-full ${priorityColors[task.priority || 'Medium']}`} title={task.priority || 'Medium'}></div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-1">
                                {company && !impersonatedUserId && <span className="font-semibold">{company.name}</span>}
                                {task.dueDate && <div className="flex items-center space-x-1.5"><ClockIcon className="w-4 h-4" /><span>{new Date(task.dueDate).toLocaleDateString()}</span></div>}
                            </div>
                        </div>
                    );
                }) : <p className="text-sm text-slate-500 dark:text-slate-400">You have no open tasks. Great job!</p>}
            </div>
            <button onClick={() => handleNav(Page.TASKS)} className="w-full mt-4 text-center text-sm font-semibold text-[--accent-600] dark:text-[--accent-400] hover:underline">View All Tasks</button>
        </Widget>
    );
};