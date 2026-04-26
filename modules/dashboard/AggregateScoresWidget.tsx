
import React, { useMemo, useState } from 'react';
import { useReports } from '../../hooks/useReports';
import { useAssessments } from '../../hooks/useAssessments';
import { useCompany } from '../../hooks/useCompany';
import { ModuleType } from '../../types';
import { TrashIcon, PlusCircleIcon, ChartBarIcon, DocumentTextIcon, BuildingOfficeIcon, VantageIcon } from '../../components/icons/IconComponents';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className} flex flex-col h-full`}>
        {children}
    </div>
);

type WatchType = 'report' | 'assessment';

interface WatchItem {
    id: string;
    companyId: string;
    type: WatchType;
    targetId: string;
}

interface AggregateScoresWidgetProps {
    data: { items?: WatchItem[] };
    onDataChange?: (data: { items: WatchItem[] }) => void;
}

export const AggregateScoresWidget: React.FC<AggregateScoresWidgetProps> = ({ data, onDataChange }) => {
    const { reports } = useReports();
    const { assessments } = useAssessments();
    const { companies } = useCompany();

    // Local state for the "Add New" form
    const [newCompanyId, setNewCompanyId] = useState<string>('');
    const [newType, setNewType] = useState<WatchType>('report');
    const [newTargetId, setNewTargetId] = useState<string>('');

    const watchItems = data.items || [];

    // --- HELPER: Score Calculation ---
    const getScore = (item: WatchItem): number | null => {
        if (item.type === 'assessment') {
            const assessment = assessments.find(a => a.id === item.targetId);
            return (assessment && typeof assessment.score === 'number') ? assessment.score : null;
        } else {
            const report = reports.find(r => r.id === item.targetId);
            if (!report) return null;

            const healthModule = report.modules.find(m => m.type === ModuleType.BUSINESS_HEALTH_SCORE);
            if (!healthModule?.data.selectedAssessmentIds) return null;

            const selectedIds = new Set(healthModule.data.selectedAssessmentIds);
            const relevantAssessments = assessments.filter(a => 
                a.companyId === report.companyId && 
                a.status === 'Completed' && 
                typeof a.score === 'number' && 
                selectedIds.has(a.id)
            );

            if (relevantAssessments.length === 0) return 0; // Or null? 0 is safer for "no score yet"
            const total = relevantAssessments.reduce((sum, a) => sum + a.score!, 0);
            return Math.round(total / relevantAssessments.length);
        }
    };

    // --- HELPER: Display Info ---
    const getItemInfo = (item: WatchItem) => {
        const company = companies.find(c => c.id === item.companyId);
        let name = 'Unknown';
        let subtext = '';

        if (item.type === 'assessment') {
            const assessment = assessments.find(a => a.id === item.targetId);
            name = assessment?.title || 'Deleted Assessment';
            subtext = 'Assessment';
        } else {
            const report = reports.find(r => r.id === item.targetId);
            name = report?.title || 'Deleted Report';
            subtext = 'Vantage Score';
        }

        return { companyName: company?.name || 'Unknown Client', name, subtext };
    };

    // --- HANDLERS ---
    const handleAddItem = () => {
        if (!newCompanyId || !newTargetId) return;

        const newItem: WatchItem = {
            id: `wi-${Date.now()}`,
            companyId: newCompanyId,
            type: newType,
            targetId: newTargetId
        };

        if (onDataChange) {
            onDataChange({ items: [...watchItems, newItem] });
        }

        // Reset form (keep company selected for convenience)
        setNewTargetId('');
    };

    const handleDeleteItem = (id: string) => {
        if (onDataChange) {
            onDataChange({ items: watchItems.filter(i => i.id !== id) });
        }
    };

    // --- OPTIONS FOR DROPDOWNS ---
    const availableCompanies = companies.filter(c => !c.isInternal);
    
    const targetOptions = useMemo(() => {
        if (!newCompanyId) return [];
        if (newType === 'assessment') {
            return assessments
                .filter(a => a.companyId === newCompanyId && a.status === 'Completed')
                .map(a => ({ id: a.id, name: `${a.title} (${a.score})` }));
        } else {
            return reports
                .filter(r => r.companyId === newCompanyId)
                .map(r => ({ id: r.id, name: r.title }));
        }
    }, [newCompanyId, newType, assessments, reports]);

    const getScoreColor = (score: number | null) => {
        if (score === null) return 'text-slate-400 bg-slate-100 dark:bg-slate-700';
        if (score >= 80) return 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30';
        if (score >= 50) return 'text-amber-700 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30';
        return 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30';
    };

    return (
        <Widget>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Score Monitor</h2>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[150px] space-y-2">
                {watchItems.length === 0 && (
                    <div className="text-center py-8 text-slate-400 dark:text-slate-500 italic text-sm">
                        No items monitored. Add one below.
                    </div>
                )}
                {watchItems.map(item => {
                    const info = getItemInfo(item);
                    const score = getScore(item);
                    const scoreColor = getScoreColor(score);

                    return (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-100 dark:border-slate-700">
                            <div className="flex-1 min-w-0 mr-4">
                                <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 mb-0.5">
                                    <BuildingOfficeIcon className="w-3 h-3 mr-1" />
                                    <span className="truncate">{info.companyName}</span>
                                    <span className="mx-1.5">•</span>
                                    {item.type === 'report' ? <VantageIcon className="w-3 h-3 mr-1 text-sky-500"/> : <ChartBarIcon className="w-3 h-3 mr-1 text-amber-500"/>}
                                    <span>{info.subtext}</span>
                                </div>
                                <div className="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate" title={info.name}>
                                    {info.name}
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className={`px-2.5 py-1 rounded-md font-bold text-lg min-w-[3rem] text-center ${scoreColor}`}>
                                    {score !== null ? score : '-'}
                                </div>
                                <button 
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="text-slate-400 hover:text-red-500 transition-colors p-1"
                                    title="Remove"
                                >
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add Item Form */}
            {onDataChange && (
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
                    <select 
                        value={newCompanyId} 
                        onChange={e => { setNewCompanyId(e.target.value); setNewTargetId(''); }}
                        className="w-full p-2 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                    >
                        <option value="">Select Company...</option>
                        {availableCompanies.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                    
                    <div className="flex gap-2">
                        <div className="flex bg-slate-100 dark:bg-slate-700 rounded-md p-1 flex-shrink-0">
                            <button 
                                onClick={() => { setNewType('assessment'); setNewTargetId(''); }}
                                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors ${newType === 'assessment' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}
                            >
                                Assessment
                            </button>
                            <button 
                                onClick={() => { setNewType('report'); setNewTargetId(''); }}
                                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors ${newType === 'report' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}
                            >
                                Vantage
                            </button>
                        </div>
                        
                        <select 
                            value={newTargetId} 
                            onChange={e => setNewTargetId(e.target.value)}
                            disabled={!newCompanyId}
                            className="flex-1 p-2 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                        >
                            <option value="">Select {newType === 'assessment' ? 'Assessment' : 'Report'}...</option>
                            {targetOptions.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>

                    <button 
                        onClick={handleAddItem}
                        disabled={!newCompanyId || !newTargetId}
                        className="w-full flex items-center justify-center py-2 bg-slate-800 dark:bg-slate-600 text-white text-sm font-semibold rounded-md hover:bg-slate-700 dark:hover:bg-slate-500 disabled:opacity-50 transition-colors"
                    >
                        <PlusCircleIcon className="w-4 h-4 mr-2" />
                        Add Monitor Item
                    </button>
                </div>
            )}
        </Widget>
    );
};
