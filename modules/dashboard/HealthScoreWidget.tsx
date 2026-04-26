import React, { useMemo } from 'react';
import { ModuleType } from '../../types';
import { useReports } from '../../hooks/useReports';
import { useAssessments } from '../../hooks/useAssessments';
import { useCompany } from '../../hooks/useCompany';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className}`}>
        {children}
    </div>
);

export const HealthScoreWidget: React.FC = () => {
    const { reports } = useReports();
    const { assessments } = useAssessments();
    const { activeCompanyId } = useCompany();
    
    const score = useMemo(() => {
        const vantageReport = reports.find(r => r.companyId === activeCompanyId && r.isVantageReport);
        const healthModule = vantageReport?.modules.find(m => m.type === ModuleType.BUSINESS_HEALTH_SCORE);
        if (!healthModule?.data.selectedAssessmentIds) return 0;

        const selectedIds = new Set(healthModule.data.selectedAssessmentIds);
        const relevantAssessments = assessments.filter(a => a.companyId === activeCompanyId && a.status === 'Completed' && typeof a.score === 'number' && selectedIds.has(a.id));
        if (relevantAssessments.length === 0) return 0;
        
        const total = relevantAssessments.reduce((sum, a) => sum + a.score!, 0);
        return Math.round(total / relevantAssessments.length);
    }, [reports, assessments, activeCompanyId]);

    return (
        <Widget className="flex flex-col items-center justify-center">
             <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Business Health Score</h2>
             <div className="relative w-36 h-36">
                <svg viewBox="0 0 120 120" className="w-full h-full"><circle className="text-slate-200 dark:text-slate-700" strokeWidth="10" stroke="currentColor" fill="transparent" r="52" cx="60" cy="60"/><circle className="text-[--accent-600]" strokeWidth="10" strokeDasharray={2 * Math.PI * 52} strokeDashoffset={(2 * Math.PI * 52) - (score/100) * (2 * Math.PI * 52)} strokeLinecap="round" stroke="currentColor" fill="transparent" r="52" cx="60" cy="60" style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}/></svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-bold text-slate-900 dark:text-white">{score}</span><span className="text-sm text-slate-500 dark:text-slate-400">/ 100</span></div>
            </div>
        </Widget>
    );
};
