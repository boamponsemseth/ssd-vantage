
import React, { useMemo } from 'react';
import { useReports } from '../../hooks/useReports';
import { useAssessments } from '../../hooks/useAssessments';
import { useCompany } from '../../hooks/useCompany';
import { ModuleType } from '../../types';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className}`}>
        {children}
    </div>
);

interface ReportScoreWidgetProps {
    data: { companyId?: string; reportId?: string };
    onDataChange?: (data: any) => void;
}

export const ReportScoreWidget: React.FC<ReportScoreWidgetProps> = ({ data, onDataChange }) => {
    const { reports } = useReports();
    const { assessments } = useAssessments();
    const { companies } = useCompany();

    const selectedCompanyId = data.companyId || '';
    const selectedReportId = data.reportId || '';

    const companyReports = useMemo(() => {
        if (!selectedCompanyId) return [];
        return reports.filter(r => r.companyId === selectedCompanyId);
    }, [reports, selectedCompanyId]);

    const selectedReport = useMemo(() => reports.find(r => r.id === selectedReportId), [reports, selectedReportId]);
    const selectedCompany = useMemo(() => companies.find(c => c.id === selectedCompanyId), [companies, selectedCompanyId]);

    const score = useMemo(() => {
        if (!selectedReport) return 0;
        const healthModule = selectedReport.modules.find(m => m.type === ModuleType.BUSINESS_HEALTH_SCORE);
        if (!healthModule?.data.selectedAssessmentIds) return 0;

        const selectedIds = new Set(healthModule.data.selectedAssessmentIds);
        const relevantAssessments = assessments.filter(a => a.companyId === selectedReport.companyId && a.status === 'Completed' && typeof a.score === 'number' && selectedIds.has(a.id));
        
        if (relevantAssessments.length === 0) return 0;
        
        const total = relevantAssessments.reduce((sum, a) => sum + a.score!, 0);
        return Math.round(total / relevantAssessments.length);
    }, [selectedReport, assessments]);

    const handleCompanyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (onDataChange) {
            onDataChange({ companyId: e.target.value, reportId: '' });
        }
    };

    const handleReportChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (onDataChange) {
            onDataChange({ ...data, reportId: e.target.value });
        }
    };

    return (
        <Widget className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Report Score</h2>
            </div>
            
            <div className="flex space-x-2 mb-4">
                <select 
                    value={selectedCompanyId} 
                    onChange={handleCompanyChange} 
                    className="flex-1 p-2 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200"
                >
                    <option value="">Select Client...</option>
                    {companies.filter(c => !c.isInternal).map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
                <select 
                    value={selectedReportId} 
                    onChange={handleReportChange} 
                    disabled={!selectedCompanyId}
                    className="flex-1 p-2 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 disabled:opacity-50"
                >
                    <option value="">Select Report...</option>
                    {companyReports.map(r => (
                        <option key={r.id} value={r.id}>{r.title}</option>
                    ))}
                </select>
            </div>

            {selectedReport ? (
                <div className="flex flex-col items-center justify-center flex-1">
                    <div className="relative w-32 h-32">
                        <svg viewBox="0 0 120 120" className="w-full h-full"><circle className="text-slate-200 dark:text-slate-700" strokeWidth="10" stroke="currentColor" fill="transparent" r="52" cx="60" cy="60"/><circle className="text-[--accent-600]" strokeWidth="10" strokeDasharray={2 * Math.PI * 52} strokeDashoffset={(2 * Math.PI * 52) - (score/100) * (2 * Math.PI * 52)} strokeLinecap="round" stroke="currentColor" fill="transparent" r="52" cx="60" cy="60" style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}/></svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-bold text-slate-900 dark:text-white">{score}</span><span className="text-xs text-slate-500 dark:text-slate-400">/ 100</span></div>
                    </div>
                    <div className="text-center mt-2">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{selectedReport.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{selectedCompany?.name}</p>
                    </div>
                </div>
            ) : (
                <div className="flex items-center justify-center flex-1 text-sm text-slate-400 dark:text-slate-500">
                    Select a report to view score
                </div>
            )}
        </Widget>
    );
};
