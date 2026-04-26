
import React, { useState, useMemo } from 'react';
import { ModuleInstance, Snapshot, ModuleType, RiskItem, MetricGroup, BudgetPeriod } from '../types';
import { XMarkIcon, ArrowsRightLeftIcon, PlusCircleIcon, MinusIcon, PencilIcon } from './icons/IconComponents';

interface ReportDiffModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentModules: ModuleInstance[];
    snapshots: Snapshot[];
}

interface DiffResult {
    moduleId: string;
    moduleType: ModuleType;
    title: string;
    type: 'added' | 'removed' | 'modified' | 'unchanged';
    details: string[];
}

// --- HELPER: Deep Diff Logic ---
const getBudgetDiff = (dataA: any, dataB: any): string[] => {
    const getBudgetTotal = (data: any) => {
        if (!data || !data.periods) return 0;
        return data.periods.reduce((total: number, p: BudgetPeriod) => 
            total + p.groups.reduce((gTotal, g) => gTotal + g.totalBudget, 0), 0);
    };
    const totalA = getBudgetTotal(dataA);
    const totalB = getBudgetTotal(dataB);
    
    if (totalA !== totalB) {
        return [`Total Budget changed from $${totalA.toLocaleString()} to $${totalB.toLocaleString()}`];
    }
    return [];
};

const getRiskDiff = (dataA: any, dataB: any): string[] => {
    const risksA = (dataA?.risks || []) as RiskItem[];
    const risksB = (dataB?.risks || []) as RiskItem[];
    const activeA = risksA.filter(r => !r.isArchived).length;
    const activeB = risksB.filter(r => !r.isArchived).length;
    
    if (activeA !== activeB) {
        return [`Active Risks count changed from ${activeA} to ${activeB}`];
    }
    return [];
};

const getMetricDiff = (dataA: any, dataB: any): string[] => {
    const groupsA = (dataA?.groups || []) as MetricGroup[];
    const groupsB = (dataB?.groups || []) as MetricGroup[];
    
    // Simple count check for now, can be expanded to check specific values
    const metricsCountA = groupsA.reduce((c, g) => c + g.metrics.length, 0);
    const metricsCountB = groupsB.reduce((c, g) => c + g.metrics.length, 0);

    if (metricsCountA !== metricsCountB) {
        return [`Total Metrics tracked changed from ${metricsCountA} to ${metricsCountB}`];
    }
    return [];
};

export const ReportDiffModal: React.FC<ReportDiffModalProps> = ({ isOpen, onClose, currentModules, snapshots }) => {
    const [versionAId, setVersionAId] = useState<string>(snapshots.length > 0 ? snapshots[0].id : 'current');
    const [versionBId, setVersionBId] = useState<string>('current');

    const getModulesForVersion = (id: string): ModuleInstance[] => {
        if (id === 'current') return currentModules;
        const snapshot = snapshots.find(s => s.id === id);
        return snapshot ? snapshot.modules : [];
    };

    const diffResults = useMemo(() => {
        const modulesA = getModulesForVersion(versionAId);
        const modulesB = getModulesForVersion(versionBId);
        const results: DiffResult[] = [];

        const mapA = new Map(modulesA.map(m => [m.id, m]));
        const mapB = new Map(modulesB.map(m => [m.id, m]));

        // Check for Removed and Modified
        modulesA.forEach(modA => {
            const modB = mapB.get(modA.id);
            if (!modB) {
                results.push({ moduleId: modA.id, moduleType: modA.type, title: modA.title, type: 'removed', details: ['Module removed from report'] });
            } else {
                // Check modification
                const details: string[] = [];
                if (modA.title !== modB.title) details.push(`Title changed: "${modA.title}" -> "${modB.title}"`);
                
                // Specific Module Logic
                if (modA.type === ModuleType.BUDGET) details.push(...getBudgetDiff(modA.data, modB.data));
                if (modA.type === ModuleType.RISK_MANAGEMENT) details.push(...getRiskDiff(modA.data, modB.data));
                if (modA.type === ModuleType.METRICS) details.push(...getMetricDiff(modA.data, modB.data));
                
                // Fallback: Generic Data change detection if no specific logic triggered but data is different
                if (details.length === 0 && JSON.stringify(modA.data) !== JSON.stringify(modB.data)) {
                    details.push("Content data has been modified.");
                }

                if (details.length > 0) {
                    results.push({ moduleId: modA.id, moduleType: modA.type, title: modB.title, type: 'modified', details });
                } else {
                    results.push({ moduleId: modA.id, moduleType: modA.type, title: modB.title, type: 'unchanged', details: [] });
                }
            }
        });

        // Check for Added
        modulesB.forEach(modB => {
            if (!mapA.has(modB.id)) {
                results.push({ moduleId: modB.id, moduleType: modB.type, title: modB.title, type: 'added', details: ['Module added to report'] });
            }
        });

        return results.sort((a, b) => {
            // Sort: Added/Removed/Modified first, Unchanged last
            const priority = { added: 1, removed: 1, modified: 2, unchanged: 3 };
            return priority[a.type] - priority[b.type];
        });
    }, [versionAId, versionBId, currentModules, snapshots]);

    if (!isOpen) return null;

    const options = [
        { id: 'current', name: 'Current Version (Live)' },
        ...snapshots.map(s => ({ id: s.id, name: `Snapshot: ${s.name} (${new Date(s.createdAt).toLocaleDateString()})` }))
    ];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[70] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 rounded-t-xl">
                    <div className="flex items-center space-x-2">
                        <div className="p-2 bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-lg">
                            <ArrowsRightLeftIcon className="w-6 h-6" />
                        </div>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Compare Versions</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                </header>
                
                <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Base Version</label>
                        <select 
                            value={versionAId} 
                            onChange={e => setVersionAId(e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                            {options.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                        </select>
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Comparison Target</label>
                        <select 
                            value={versionBId} 
                            onChange={e => setVersionBId(e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                            {options.map(opt => <option key={opt.id} value={opt.id}>{opt.name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-slate-100 dark:bg-slate-900/50">
                    <div className="space-y-4">
                        {diffResults.filter(r => r.type !== 'unchanged').length === 0 ? (
                            <div className="text-center py-12">
                                <p className="text-slate-500 dark:text-slate-400 font-medium">No differences found between these versions.</p>
                            </div>
                        ) : (
                            diffResults.filter(r => r.type !== 'unchanged').map((result, idx) => (
                                <div key={idx} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-4 flex items-start space-x-4 animate-fadeIn">
                                    <div className={`p-2 rounded-full flex-shrink-0 mt-1 ${
                                        result.type === 'added' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' :
                                        result.type === 'removed' ? 'bg-red-100 text-red-600 dark:bg-red-900/30' :
                                        'bg-blue-100 text-blue-600 dark:bg-blue-900/30'
                                    }`}>
                                        {result.type === 'added' ? <PlusCircleIcon className="w-5 h-5" /> :
                                         result.type === 'removed' ? <MinusIcon className="w-5 h-5" /> :
                                         <PencilIcon className="w-5 h-5" />}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center mb-1">
                                            <h3 className="font-bold text-slate-800 dark:text-slate-100">{result.title || "Untitled Module"}</h3>
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full uppercase ${
                                                result.type === 'added' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' :
                                                result.type === 'removed' ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' :
                                                'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                                            }`}>
                                                {result.type}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Module Type: {result.moduleType}</p>
                                        {result.details.length > 0 && (
                                            <ul className="space-y-1 mt-2 bg-slate-50 dark:bg-slate-700/50 p-2 rounded text-sm text-slate-700 dark:text-slate-300">
                                                {result.details.map((detail, i) => (
                                                    <li key={i} className="flex items-start">
                                                        <span className="mr-2">•</span>
                                                        <span>{detail}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
