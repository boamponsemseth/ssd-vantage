import React from 'react';
import { Page } from '../../types';
import { useReports } from '../../hooks/useReports';
import { useCompany } from '../../hooks/useCompany';
import { DocumentTextIcon } from '../../components/icons/IconComponents';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className}`}>
        {children}
    </div>
);

interface RecentReportsWidgetProps {
    handleSelectReport: (reportId: string) => void;
}

export const RecentReportsWidget: React.FC<RecentReportsWidgetProps> = ({ handleSelectReport }) => {
    const { reports } = useReports();
    const { companies } = useCompany();
    const recentReports = [...reports].sort((a,b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()).slice(0, 5);

    return (
        <Widget>
             <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Recent Reports</h2>
             <div className="space-y-2">
                {recentReports.map(report => {
                    const company = companies.find(c => c.id === report.companyId);
                    return (
                        <div key={report.id} onClick={() => handleSelectReport(report.id)} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex items-center justify-between cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700">
                            <div className="flex items-center space-x-3">
                                <DocumentTextIcon className="w-5 h-5 text-slate-400" />
                                <div>
                                    <p className="font-semibold text-slate-700 dark:text-slate-200">{report.title}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{company?.name}</p>
                                </div>
                            </div>
                            <span className="text-xs text-slate-500 dark:text-slate-400">Updated: {new Date(report.lastUpdated).toLocaleDateString()}</span>
                        </div>
                    );
                })}
             </div>
        </Widget>
    );
};
