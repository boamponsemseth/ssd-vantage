
import React, { useMemo, useState } from 'react';
import { useReports } from '../../hooks/useReports';
import { useAssessments } from '../../hooks/useAssessments';
import { useCompany } from '../../hooks/useCompany';
import { ModuleType } from '../../types';
import { TrashIcon, PlusCircleIcon, ChartBarIcon, VantageIcon, BuildingOfficeIcon } from '../../components/icons/IconComponents';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className} flex flex-col h-full`}>
        {children}
    </div>
);

type ScoreType = 'assessment' | 'vantage';

interface ScoreCardItem {
    id: string;
    companyId: string;
    type: ScoreType;
    targetId: string;
}

interface ScoreCardsWidgetProps {
    data: { items?: ScoreCardItem[] };
    onDataChange?: (data: { items: ScoreCardItem[] }) => void;
}

export const ScoreCardsWidget: React.FC<ScoreCardsWidgetProps> = ({ data, onDataChange }) => {
    const { reports } = useReports();
    const { assessments } = useAssessments();
    const { companies } = useCompany();

    // Local state for the "Add New" form
    const [newCompanyId, setNewCompanyId] = useState<string>('');
    const [newType, setNewType] = useState<ScoreType>('assessment');
    const [newTargetId, setNewTargetId] = useState<string>('');
    const [isAdding, setIsAdding] = useState(false);

    const items = data.items || [];

    // --- HELPER: Score Calculation ---
    const getScore = (item: ScoreCardItem): number | null => {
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

            if (relevantAssessments.length === 0) return 0;
            const total = relevantAssessments.reduce((sum, a) => sum + a.score!, 0);
            return Math.round(total / relevantAssessments.length);
        }
    };

    // --- HELPER: Display Info ---
    const getItemInfo = (item: ScoreCardItem) => {
        const company = companies.find(c => c.id === item.companyId);
        let name = 'Unknown';
        
        if (item.type === 'assessment') {
            const assessment = assessments.find(a => a.id === item.targetId);
            name = assessment?.title || 'Deleted Assessment';
        } else {
            const report = reports.find(r => r.id === item.targetId);
            name = report?.title || 'Deleted Report';
        }

        return { 
            companyName: company?.name || 'Unknown Client', 
            name, 
            logoUrl: company?.logoUrl 
        };
    };

    const getScoreColor = (score: number | null) => {
        if (score === null) return 'text-slate-400 bg-slate-100 dark:bg-slate-700';
        if (score >= 80) return 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30';
        if (score >= 50) return 'text-amber-700 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30';
        return 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30';
    };

    // --- HANDLERS ---
    const handleAddItem = () => {
        if (!newCompanyId || !newTargetId) return;

        const newItem: ScoreCardItem = {
            id: `sc-${Date.now()}`,
            companyId: newCompanyId,
            type: newType,
            targetId: newTargetId
        };

        if (onDataChange) {
            onDataChange({ items: [...items, newItem] });
        }

        // Reset form
        setNewTargetId('');
        setIsAdding(false);
    };

    const handleDeleteItem = (id: string) => {
        if (onDataChange) {
            onDataChange({ items: items.filter(i => i.id !== id) });
        }
    };

    // --- OPTIONS ---
    const availableCompanies = companies.filter(c => !c.isInternal);
    
    const targetOptions = useMemo(() => {
        if (!newCompanyId) return [];
        if (newType === 'assessment') {
            return assessments
                .filter(a => a.companyId === newCompanyId && a.status === 'Completed')
                .map(a => ({ id: a.id, name: `${a.title} (${a.score})` }));
        } else {
            return reports
                .filter(r => r.companyId === newCompanyId && r.isVantageReport) // Typically Vantage Score comes from Vantage Report, but user said "option for vantage score"
                .map(r => ({ id: r.id, name: r.title }));
        }
    }, [newCompanyId, newType, assessments, reports]);

    return (
        <Widget>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Score Cards</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 flex-1 overflow-y-auto min-h-[100px]">
                {items.length === 0 && (
                    <div className="col-span-1 sm:col-span-2 text-center py-8 text-slate-400 dark:text-slate-500 italic text-sm border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        No score cards configured. Add one below.
                    </div>
                )}
                {items.map(item => {
                    const info = getItemInfo(item);
                    const score = getScore(item);
                    const scoreColor = getScoreColor(score);

                    return (
                        <div key={item.id} className="relative group bg-white dark:bg-slate-700/50 rounded-xl shadow-sm border border-slate-200 dark:border-slate-600 p-4 flex flex-col justify-between hover:shadow-md transition-shadow">
                            <button 
                                onClick={() => handleDeleteItem(item.id)}
                                className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Remove Card"
                            >
                                <TrashIcon className="w-4 h-4" />
                            </button>
                            
                            <div className="flex items-center space-x-3 mb-3">
                                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                                    {info.logoUrl ? (
                                        <img src={info.logoUrl} alt={info.companyName} className="w-full h-full object-contain" />
                                    ) : (
                                        <BuildingOfficeIcon className="w-6 h-6 text-slate-400" />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{info.companyName}</h4>
                                    <div className="flex items-center text-xs text-slate-500 dark:text-slate-400">
                                        {item.type === 'vantage' ? (
                                            <VantageIcon className="w-3 h-3 mr-1 text-sky-500" />
                                        ) : (
                                            <ChartBarIcon className="w-3 h-3 mr-1 text-amber-500" />
                                        )}
                                        <span className="truncate">{item.type === 'vantage' ? 'Vantage Score' : 'Assessment'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-auto pt-2 border-t border-slate-100 dark:border-slate-600">
                                <div className="flex justify-between items-end">
                                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[60%] block" title={info.name}>
                                        {info.name}
                                    </span>
                                    <span className={`text-2xl font-bold ${scoreColor}`}>
                                        {score !== null ? score : 'N/A'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Add Item Form */}
            {onDataChange && (
                <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-700">
                    {!isAdding ? (
                        <button 
                            onClick={() => setIsAdding(true)}
                            className="flex items-center justify-center w-full py-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-md transition-colors border-2 border-dashed border-slate-200 dark:border-slate-700"
                        >
                            <PlusCircleIcon className="w-4 h-4 mr-2" />
                            Add Score Card
                        </button>
                    ) : (
                        <div className="flex flex-col gap-3 bg-slate-50 dark:bg-slate-700/30 p-3 rounded-lg animate-fadeIn">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Configure Card</h3>
                                <button onClick={() => setIsAdding(false)} className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                    Cancel
                                </button>
                            </div>
                            <select 
                                value={newCompanyId} 
                                onChange={e => { setNewCompanyId(e.target.value); setNewTargetId(''); }}
                                className="w-full p-2 text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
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
                                        className={`px-3 py-1.5 text-xs font-semibold rounded ${newType === 'assessment' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}
                                    >
                                        Assessment
                                    </button>
                                    <button 
                                        onClick={() => { setNewType('vantage'); setNewTargetId(''); }}
                                        className={`px-3 py-1.5 text-xs font-semibold rounded ${newType === 'vantage' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}
                                    >
                                        Vantage
                                    </button>
                                </div>
                                
                                <select 
                                    value={newTargetId} 
                                    onChange={e => setNewTargetId(e.target.value)}
                                    disabled={!newCompanyId}
                                    className="flex-1 p-2 text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 disabled:opacity-50"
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
                                Add Card
                            </button>
                        </div>
                    )}
                </div>
            )}
        </Widget>
    );
};
