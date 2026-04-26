
import React, { useState, useMemo } from 'react';
import { VantageMode, MetricGroup, MetricItem, MetricEntry, GraphType } from '../types';
import { useSettings } from '../hooks/useSettings';
import { PlusCircleIcon, TrashIcon, ChevronDownIcon, ArrowUpRightIcon, ArrowDownRightIcon, CalendarDaysIcon, PencilSquareIcon, XMarkIcon, ChartBarIcon, FunnelIcon, ArrowsPointingOutIcon, CheckCircleIcon, ExclamationTriangleIcon } from '../components/icons/IconComponents';
import { useCompany } from '../hooks/useCompany';
import { useModulePermissions } from '../hooks/useModulePermissions';

interface MetricsProps {
  mode: VantageMode;
  data: { groups?: MetricGroup[] };
  onDataChange: (data: { groups: MetricGroup[] }) => void;
}

// --- UTILITY FUNCTIONS ---
const formatValue = (value: number, unitName: string | undefined, currencySymbol: string) => {
    if (unitName === 'Currency') return `${currencySymbol}${value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
    if (!unitName || unitName === '(None)') return value.toLocaleString();
    if (unitName === '%') return `${value.toLocaleString()}%`;
    return `${value.toLocaleString()} ${unitName}`;
};

// --- CHART COMPONENT ---
const MiniChart: React.FC<{
    entries: MetricEntry[];
    type: GraphType;
    height?: number;
    color?: string;
    showDots?: boolean;
    fillOpacity?: number;
}> = ({ entries, type, height = 40, color = 'var(--accent-500)', showDots = false, fillOpacity = 0.2 }) => {
    if (entries.length < 2) return null;

    const values = entries.map(e => e.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1; // Avoid division by zero

    // Normalize points to SVG coordinates
    // Width is 100%, we use viewbox 0 0 100 100 for simplicity, scaling X based on index
    const points = entries.map((e, i) => {
        const x = (i / (entries.length - 1)) * 100;
        // Invert Y because SVG 0 is top
        const y = 100 - ((e.value - min) / range) * 80 - 10; // 10% padding
        return `${x},${y}`;
    }).join(' ');

    const strokeColor = color.startsWith('var') ? 'currentColor' : color;
    const isPositive = values[values.length - 1] >= values[0];
    const trendColor = isPositive ? 'text-green-500' : 'text-red-500';

    if (type === 'bar') {
        return (
            <div className="flex items-end space-x-1 h-full w-full">
                {entries.map((entry, i) => {
                    const h = ((entry.value - min) / range) * 80 + 10; // Min 10% height
                    return (
                        <div key={i} className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-t-sm relative group h-full flex items-end">
                            <div 
                                className="w-full bg-[--accent-500] rounded-t-sm opacity-80 group-hover:opacity-100 transition-all"
                                style={{ height: `${h}%` }}
                            />
                        </div>
                    );
                })}
            </div>
        );
    }

    return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`w-full h-full overflow-visible ${type === 'line' ? 'text-[--accent-500]' : ''}`}>
            {type === 'area' && (
                <polygon 
                    points={`0,100 ${points} 100,100`} 
                    fill="currentColor" 
                    fillOpacity={fillOpacity} 
                    className="text-[--accent-500]"
                />
            )}
            <polyline 
                points={points} 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                vectorEffect="non-scaling-stroke"
                className="text-[--accent-600] dark:text-[--accent-400]"
            />
            {showDots && entries.map((e, i) => {
                 const x = (i / (entries.length - 1)) * 100;
                 const y = 100 - ((e.value - min) / range) * 80 - 10;
                 return <circle key={i} cx={x} cy={y} r="1.5" className="fill-[--accent-600] stroke-white dark:stroke-slate-800" strokeWidth="0.5" />
            })}
        </svg>
    );
};

// --- COMPONENTS ---

interface MetricTileProps { 
    item: MetricItem; 
    unitName?: string; 
    currencySymbol: string;
    dateRange?: { start: Date | null, end: Date | null };
    comparison?: { 
        enabled: boolean; 
        type: 'point' | 'cumulative';
        dateA: Date | null; 
        dateB: Date | null;
        rangeA: { start: Date | null, end: Date | null };
        rangeB: { start: Date | null, end: Date | null };
    };
    showCumulative?: boolean;
}

const MetricTile: React.FC<MetricTileProps> = ({ item, unitName, currencySymbol, dateRange, comparison, showCumulative }) => {
    // 1. Filter entries based on the global date range (for the main chart/display)
    const filteredEntries = useMemo(() => {
        let entries = [...item.entries];
        if (dateRange?.start) entries = entries.filter(e => new Date(e.date) >= dateRange.start!);
        if (dateRange?.end) entries = entries.filter(e => new Date(e.date) <= dateRange.end!);
        return entries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [item.entries, dateRange]);

    // 2. Determine "Current Value" logic
    const currentValue = useMemo(() => {
        if (filteredEntries.length === 0) return 0;
        return filteredEntries[filteredEntries.length - 1].value;
    }, [filteredEntries]);

    // 3. Determine "Cumulative Total" logic
    const cumulativeTotal = useMemo(() => {
        return filteredEntries.reduce((sum, entry) => sum + entry.value, 0);
    }, [filteredEntries]);

    // 4. Comparison Logic
    const comparisonData = useMemo(() => {
        if (!comparison?.enabled) return null;

        const getValueForDate = (targetDate: Date | null) => {
            if (!targetDate) return 0;
            // Find closest entry
            // Sort all entries by date
            const allSorted = [...item.entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            if (allSorted.length === 0) return 0;
            
            // Find exact or closest previous
            // Simple approach: Find entry with date <= targetDate
            const valid = allSorted.filter(e => new Date(e.date) <= targetDate);
            return valid.length > 0 ? valid[valid.length - 1].value : 0;
        };

        const getCumulativeValue = (start: Date | null, end: Date | null) => {
            if (!start || !end) return 0;
            return item.entries
                .filter(e => { const d = new Date(e.date); return d >= start && d <= end; })
                .reduce((sum, e) => sum + e.value, 0);
        };

        let valA = 0;
        let valB = 0;

        if (comparison.type === 'point') {
            valA = getValueForDate(comparison.dateA);
            valB = getValueForDate(comparison.dateB);
        } else {
            valA = getCumulativeValue(comparison.rangeA.start, comparison.rangeA.end);
            valB = getCumulativeValue(comparison.rangeB.start, comparison.rangeB.end);
        }

        const delta = valB - valA;
        const percent = valA !== 0 ? (delta / valA) * 100 : 0;

        return { valA, valB, delta, percent };

    }, [comparison, item.entries]);

    // 5. Target Logic
    const targetVariance = useMemo(() => {
        if (item.targetValue === undefined || comparison?.enabled) return null; // Don't show target in comparison mode
        const diff = currentValue - item.targetValue;
        const isPositive = diff >= 0; 
        return { diff, isPositive };
    }, [currentValue, item.targetValue, comparison]);


    const chartType = item.graphType || 'bar';

    return (
        <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-full">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">{item.name}</p>
            
            {comparisonData ? (
                <div className="flex-1 flex flex-col justify-center">
                    <div className="flex justify-between items-end mb-2">
                        <div>
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Period A</p>
                            <p className="text-lg font-bold text-slate-600 dark:text-slate-300">{formatValue(comparisonData.valA, unitName, currencySymbol)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Period B</p>
                            <p className="text-lg font-bold text-slate-900 dark:text-white">{formatValue(comparisonData.valB, unitName, currencySymbol)}</p>
                        </div>
                    </div>
                    <div className={`p-2 rounded-md flex items-center justify-center space-x-2 ${comparisonData.delta >= 0 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'}`}>
                        {comparisonData.delta >= 0 ? <ArrowUpRightIcon className="w-4 h-4"/> : <ArrowDownRightIcon className="w-4 h-4"/>}
                        <span className="font-bold text-sm">
                            {comparisonData.delta > 0 ? '+' : ''}{formatValue(comparisonData.delta, unitName, currencySymbol)} ({comparisonData.percent.toFixed(1)}%)
                        </span>
                    </div>
                </div>
            ) : (
                <>
                    {showCumulative ? (
                        <div className="flex items-start justify-between mb-2">
                            <div>
                                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Latest</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                    {formatValue(currentValue, unitName, currencySymbol)}
                                </p>
                                {targetVariance && (
                                    <div className={`flex items-center text-xs font-semibold mt-0.5 ${targetVariance.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {targetVariance.isPositive ? <CheckCircleIcon className="w-3 h-3 mr-1" /> : <ExclamationTriangleIcon className="w-3 h-3 mr-1" />}
                                        <span>{targetVariance.diff > 0 ? '+' : ''}{formatValue(targetVariance.diff, unitName, currencySymbol)}</span>
                                    </div>
                                )}
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-0.5">Total</p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                    {formatValue(cumulativeTotal, unitName, currencySymbol)}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                                    {formatValue(currentValue, unitName, currencySymbol)}
                                </p>
                                {targetVariance && (
                                    <div className={`flex items-center text-xs font-semibold mt-1 ${targetVariance.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                        {targetVariance.isPositive ? <CheckCircleIcon className="w-3 h-3 mr-1" /> : <ExclamationTriangleIcon className="w-3 h-3 mr-1" />}
                                        <span>{targetVariance.diff > 0 ? '+' : ''}{formatValue(targetVariance.diff, unitName, currencySymbol)} vs Target</span>
                                    </div>
                                )}
                            </div>
                            {item.targetValue !== undefined && (
                                <div className="text-right">
                                    <span className="text-xs text-slate-400 uppercase">Target</span>
                                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{formatValue(item.targetValue, unitName, currencySymbol)}</p>
                                </div>
                            )}
                        </div>
                    )}
                    
                    <div className="mt-auto h-16 w-full pt-2">
                        <MiniChart entries={filteredEntries} type={chartType} />
                    </div>
                </>
            )}
        </div>
    );
};

const MetricEditor: React.FC<{
    item: MetricItem;
    onUpdate: (updates: Partial<MetricItem>) => void;
    onRemove: () => void;
    currencySymbol: string;
}> = ({ item, onUpdate, onRemove, currencySymbol }) => {
    const { metricUnits } = useSettings();
    const [isExpanded, setIsExpanded] = useState(false);

    const addEntry = () => {
        const newEntry: MetricEntry = { date: new Date().toISOString(), value: 0 };
        onUpdate({ entries: [...item.entries, newEntry] });
    };

    const updateEntry = (index: number, updates: Partial<MetricEntry>) => {
        const newEntries = [...item.entries];
        newEntries[index] = { ...newEntries[index], ...updates };
        onUpdate({ entries: newEntries });
    };

    const removeEntry = (index: number) => {
        const newEntries = [...item.entries];
        newEntries.splice(index, 1);
        onUpdate({ entries: newEntries });
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600 p-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                    <button onClick={() => setIsExpanded(!isExpanded)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                        <ChevronDownIcon className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                    <input 
                        type="text" 
                        value={item.name} 
                        onChange={e => onUpdate({ name: e.target.value })}
                        className="bg-transparent font-semibold text-sm text-slate-800 dark:text-slate-100 focus:outline-none w-full"
                        placeholder="Metric Name"
                    />
                </div>
                <div className="flex items-center space-x-2">
                    <button onClick={onRemove} className="text-slate-400 hover:text-red-500"><TrashIcon className="w-4 h-4" /></button>
                </div>
            </div>
            
            {isExpanded && (
                <div className="mt-3 pl-7 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Unit</label>
                            <select 
                                value={item.unitId} 
                                onChange={e => onUpdate({ unitId: e.target.value })}
                                className="w-full text-xs p-1.5 rounded bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 text-slate-700 dark:text-slate-200"
                            >
                                {metricUnits.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Chart Type</label>
                            <select 
                                value={item.graphType || 'bar'} 
                                onChange={e => onUpdate({ graphType: e.target.value as GraphType })}
                                className="w-full text-xs p-1.5 rounded bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 text-slate-700 dark:text-slate-200"
                            >
                                <option value="bar">Bar Chart</option>
                                <option value="line">Line Chart</option>
                                <option value="area">Area Chart</option>
                            </select>
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Target Value (Optional)</label>
                        <input 
                            type="number" 
                            value={item.targetValue ?? ''} 
                            onChange={e => onUpdate({ targetValue: e.target.value ? parseFloat(e.target.value) : undefined })}
                            className="w-full text-xs p-1.5 rounded bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 text-slate-700 dark:text-slate-200"
                            placeholder="Enter target..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Data Entries</label>
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                            {item.entries.map((entry, idx) => (
                                <div key={idx} className="flex items-center space-x-2">
                                    <input 
                                        type="date" 
                                        value={entry.date.split('T')[0]} 
                                        onChange={e => updateEntry(idx, { date: e.target.value ? new Date(e.target.value).toISOString() : new Date().toISOString() })}
                                        className="text-xs p-1 rounded bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 text-slate-700 dark:text-slate-200"
                                    />
                                    <input 
                                        type="number" 
                                        value={entry.value} 
                                        onChange={e => updateEntry(idx, { value: parseFloat(e.target.value) })}
                                        className="text-xs p-1 rounded bg-white dark:bg-slate-600 border border-slate-300 dark:border-slate-500 text-slate-700 dark:text-slate-200 flex-1"
                                        placeholder="Value"
                                    />
                                    <button onClick={() => removeEntry(idx)} className="text-slate-400 hover:text-red-500"><TrashIcon className="w-3 h-3" /></button>
                                </div>
                            ))}
                        </div>
                        <button onClick={addEntry} className="text-xs font-semibold text-sky-600 flex items-center mt-2"><PlusCircleIcon className="w-3 h-3 mr-1" /> Add Entry</button>
                    </div>
                </div>
            )}
        </div>
    );
};

const GroupEditor: React.FC<{
    group: MetricGroup;
    onUpdate: (updates: Partial<MetricGroup>) => void;
    onRemove: () => void;
    currencySymbol: string;
}> = ({ group, onUpdate, onRemove, currencySymbol }) => {
    
    const addMetric = () => {
        const newMetric: MetricItem = {
            id: `metric-${Date.now()}`,
            name: 'New Metric',
            unitId: 'mu-0',
            entries: [],
            graphType: 'bar'
        };
        onUpdate({ metrics: [...group.metrics, newMetric] });
    };

    const updateMetric = (id: string, updates: Partial<MetricItem>) => {
        onUpdate({ metrics: group.metrics.map(m => m.id === id ? { ...m, ...updates } : m) });
    };

    const removeMetric = (id: string) => {
        onUpdate({ metrics: group.metrics.filter(m => m.id !== id) });
    };
    
    return (
        <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
                <input 
                    type="text" 
                    value={group.name} 
                    onChange={e => onUpdate({ name: e.target.value })}
                    className="text-lg font-bold bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none border-b border-transparent focus:border-slate-300"
                    placeholder="Group Name"
                />
                <button onClick={onRemove} className="text-slate-400 hover:text-red-500"><TrashIcon className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
                {group.metrics.map(metric => (
                    <MetricEditor 
                        key={metric.id} 
                        item={metric} 
                        onUpdate={(u) => updateMetric(metric.id, u)} 
                        onRemove={() => removeMetric(metric.id)}
                        currencySymbol={currencySymbol}
                    />
                ))}
                <button onClick={addMetric} className="flex items-center justify-center w-full p-2 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500 transition-colors">
                    <PlusCircleIcon className="w-4 h-4 mr-2" /> Add Metric
                </button>
            </div>
        </div>
    );
};

const ManageMetricsModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    groups: MetricGroup[];
    onUpdateGroup: (id: string, updates: Partial<MetricGroup>) => void;
    onRemoveGroup: (id: string) => void;
    onAddGroup: () => void;
    currencySymbol: string;
}> = ({ isOpen, onClose, groups, onUpdateGroup, onRemoveGroup, onAddGroup, currencySymbol }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Manage Metrics</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                </header>
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                    <div className="space-y-6">
                        {groups.map(group => (
                            <GroupEditor 
                                key={group.id} 
                                group={group} 
                                onUpdate={(u) => onUpdateGroup(group.id, u)} 
                                onRemove={() => onRemoveGroup(group.id)}
                                currencySymbol={currencySymbol}
                            />
                        ))}
                        <button onClick={onAddGroup} className="flex items-center justify-center w-full p-4 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                            <PlusCircleIcon className="w-5 h-5 mr-2" /> Add Metric Group
                        </button>
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">Close</button>
                </footer>
            </div>
        </div>
    );
}

// --- MAIN MODULE COMPONENT ---
export const Metrics: React.FC<MetricsProps> = ({ mode, data, onDataChange }) => {
    const { metricUnits } = useSettings();
    const { companies, activeCompanyId } = useCompany();
    const { canEditModuleData } = useModulePermissions();
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Filter & Comparison State
    const [dateFilter, setDateFilter] = useState<{ start: string; end: string }>({ start: '', end: '' });
    const [comparisonEnabled, setComparisonEnabled] = useState(false);
    const [comparisonType, setComparisonType] = useState<'point' | 'cumulative'>('point');
    const [comparePointA, setComparePointA] = useState('');
    const [comparePointB, setComparePointB] = useState('');
    const [compareRangeA, setCompareRangeA] = useState({ start: '', end: '' });
    const [compareRangeB, setCompareRangeB] = useState({ start: '', end: '' });
    const [showCumulative, setShowCumulative] = useState(false);

    const activeCompany = companies.find(c => c.id === activeCompanyId);
    const currencySymbol = activeCompany?.currencySymbol || '$';
    const isEditable = canEditModuleData;

    const groups = data.groups || [];

    const updateGroups = (newGroups: MetricGroup[]) => {
        onDataChange({ groups: newGroups });
    };

    const addGroup = () => {
        const newGroup: MetricGroup = {
            id: `group-${Date.now()}`,
            name: 'New Metric Group',
            metrics: [],
            subGroups: []
        };
        updateGroups([...groups, newGroup]);
    };

    const updateGroup = (id: string, updates: Partial<MetricGroup>) => {
        updateGroups(groups.map(g => g.id === id ? { ...g, ...updates } : g));
    };

    const removeGroup = (id: string) => {
        updateGroups(groups.filter(g => g.id !== id));
    };

    const parsedDateRange = useMemo(() => ({
        start: dateFilter.start ? new Date(dateFilter.start) : null,
        end: dateFilter.end ? new Date(dateFilter.end) : null
    }), [dateFilter]);

    const comparisonConfig = useMemo(() => ({
        enabled: comparisonEnabled,
        type: comparisonType,
        dateA: comparePointA ? new Date(comparePointA) : null,
        dateB: comparePointB ? new Date(comparePointB) : null,
        rangeA: { start: compareRangeA.start ? new Date(compareRangeA.start) : null, end: compareRangeA.end ? new Date(compareRangeA.end) : null },
        rangeB: { start: compareRangeB.start ? new Date(compareRangeB.start) : null, end: compareRangeB.end ? new Date(compareRangeB.end) : null },
    }), [comparisonEnabled, comparisonType, comparePointA, comparePointB, compareRangeA, compareRangeB]);

    if (mode === 'editor') {
        return (
            <div className="space-y-6">
                {groups.map(group => (
                    <GroupEditor 
                        key={group.id} 
                        group={group} 
                        onUpdate={(u) => updateGroup(group.id, u)} 
                        onRemove={() => removeGroup(group.id)}
                        currencySymbol={currencySymbol}
                    />
                ))}
                <button onClick={addGroup} className="flex items-center justify-center w-full p-4 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    <PlusCircleIcon className="w-5 h-5 mr-2" /> Add Metric Group
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Top Toolbar: Date Filters and Tools */}
            <div className="bg-slate-100 dark:bg-slate-700/50 p-3 rounded-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    {/* Standard Date Filter */}
                    <div className="flex items-center space-x-2 text-sm">
                        <CalendarDaysIcon className="w-5 h-5 text-slate-500" />
                        <span className="font-semibold text-slate-700 dark:text-slate-300 mr-2">Filter Dates:</span>
                        <input type="date" value={dateFilter.start} onChange={e => setDateFilter(prev => ({ ...prev, start: e.target.value }))} className="p-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs" />
                        <span className="text-slate-400">-</span>
                        <input type="date" value={dateFilter.end} onChange={e => setDateFilter(prev => ({ ...prev, end: e.target.value }))} className="p-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs" />
                    </div>

                    <div className="flex items-center space-x-2">
                        <label className="flex items-center space-x-2 text-sm font-medium text-slate-600 dark:text-slate-300 cursor-pointer bg-white dark:bg-slate-700 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors select-none">
                            <input 
                                type="checkbox" 
                                checked={showCumulative} 
                                onChange={e => setShowCumulative(e.target.checked)} 
                                className="rounded text-[--accent-600] focus:ring-[--accent-500] w-4 h-4" 
                            />
                            <span>Show Totals</span>
                        </label>

                        {isEditable && (
                            <button onClick={() => setIsModalOpen(true)} className="flex items-center px-3 py-1.5 text-sm font-semibold text-[--accent-600] hover:text-[--accent-700] hover:bg-white dark:hover:bg-slate-700 rounded-md">
                                <PencilSquareIcon className="w-4 h-4 mr-1.5"/> Manage Metrics
                            </button>
                        )}
                        <button 
                            onClick={() => setComparisonEnabled(!comparisonEnabled)} 
                            className={`flex items-center px-3 py-1.5 text-sm font-semibold rounded-md transition-colors ${comparisonEnabled ? 'bg-[--accent-600] text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'}`}
                        >
                            <ArrowsPointingOutIcon className="w-4 h-4 mr-1.5" /> Comparison Tools
                        </button>
                    </div>
                </div>

                {/* Comparison Toolbar (Conditional) */}
                {comparisonEnabled && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-600 animate-fadeIn">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-md">
                                <button onClick={() => setComparisonType('point')} className={`px-3 py-1 text-xs font-semibold rounded-md ${comparisonType === 'point' ? 'bg-white dark:bg-slate-600 shadow' : ''}`}>Point-in-Time</button>
                                <button onClick={() => setComparisonType('cumulative')} className={`px-3 py-1 text-xs font-semibold rounded-md ${comparisonType === 'cumulative' ? 'bg-white dark:bg-slate-600 shadow' : ''}`}>Cumulative Range</button>
                            </div>

                            {comparisonType === 'point' ? (
                                <div className="flex items-center space-x-2 text-sm">
                                    <span className="text-slate-500">Compare</span>
                                    <input type="date" value={comparePointA} onChange={e => setComparePointA(e.target.value)} className="p-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs" />
                                    <span className="text-slate-500">vs</span>
                                    <input type="date" value={comparePointB} onChange={e => setComparePointB(e.target.value)} className="p-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs" />
                                </div>
                            ) : (
                                <div className="flex flex-wrap items-center gap-2 text-sm">
                                    <span className="text-slate-500">Range A:</span>
                                    <input type="date" value={compareRangeA.start} onChange={e => setCompareRangeA(p => ({...p, start: e.target.value}))} className="p-1 rounded-md border text-xs" />
                                    <span>-</span>
                                    <input type="date" value={compareRangeA.end} onChange={e => setCompareRangeA(p => ({...p, end: e.target.value}))} className="p-1 rounded-md border text-xs" />
                                    
                                    <div className="w-px h-4 bg-slate-300 mx-2"></div>

                                    <span className="text-slate-500">Range B:</span>
                                    <input type="date" value={compareRangeB.start} onChange={e => setCompareRangeB(p => ({...p, start: e.target.value}))} className="p-1 rounded-md border text-xs" />
                                    <span>-</span>
                                    <input type="date" value={compareRangeB.end} onChange={e => setCompareRangeB(p => ({...p, end: e.target.value}))} className="p-1 rounded-md border text-xs" />
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {groups.map(group => (
                <div key={group.id}>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">{group.name}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {group.metrics.map(metric => {
                            const unit = metricUnits.find(u => u.id === metric.unitId);
                            return (
                                <div key={metric.id} className="h-64">
                                    <MetricTile 
                                        item={metric} 
                                        unitName={unit?.name}
                                        currencySymbol={currencySymbol}
                                        dateRange={parsedDateRange}
                                        comparison={comparisonConfig}
                                        showCumulative={showCumulative}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
            {groups.length === 0 && (
                <div className="text-center py-10 text-slate-500 dark:text-slate-400">
                    No metrics configured. Switch to Editor mode or click "Manage Metrics" to add some.
                </div>
            )}
            <ManageMetricsModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                groups={groups}
                onUpdateGroup={updateGroup}
                onRemoveGroup={removeGroup}
                onAddGroup={addGroup}
                currencySymbol={currencySymbol}
            />
        </div>
    );
};
