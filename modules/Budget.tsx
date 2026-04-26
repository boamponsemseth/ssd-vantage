

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { VantageMode, ModuleType, RoadmapItem, BudgetGroup, BudgetItem, BudgetPeriod } from '../types';
import { useStoryboard } from '../hooks/useStoryboard';
import { useCompany } from '../hooks/useCompany';
import { useModulePermissions } from '../hooks/useModulePermissions';
import { PencilIcon, PlusCircleIcon, TrashIcon, XMarkIcon, ChevronDownIcon, DocumentDuplicateIcon, CalendarDaysIcon, FunnelIcon } from '../components/icons/IconComponents';

interface BudgetProps {
  mode: VantageMode;
  data: { periods?: BudgetPeriod[] };
  onDataChange: (data: { periods: BudgetPeriod[] }) => void;
}

const MultiSelectDropdown: React.FC<{
    title: string;
    options: { id: string, name: string }[];
    selectedIds: string[];
    onSelectionChange: (id: string) => void;
    onClear: () => void;
}> = ({ title, options, selectedIds, onSelectionChange, onClear }) => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedCount = selectedIds.length;
    const displayTitle = selectedCount > 0 ? `${title} (${selectedCount})` : title;

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-2 p-2 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200"
            >
                <FunnelIcon className="w-4 h-4 text-slate-400" />
                <span>{displayTitle}</span>
                <ChevronDownIcon className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="absolute top-full mt-2 w-72 bg-white dark:bg-slate-800 rounded-lg shadow-lg z-20 border dark:border-slate-700 p-2 max-h-80 overflow-y-auto">
                    {options.map(opt => (
                        <label key={opt.id} className="flex items-center space-x-2 p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={selectedIds.includes(opt.id)}
                                onChange={() => onSelectionChange(opt.id)}
                                className="h-4 w-4 rounded text-sky-600 focus:ring-sky-500"
                            />
                            <span className="text-sm text-slate-800 dark:text-slate-100">{opt.name}</span>
                        </label>
                    ))}
                    {selectedIds.length > 0 && (
                        <>
                            <div className="border-t border-slate-200 dark:border-slate-700 my-1"></div>
                            <button onClick={onClear} className="w-full text-center text-xs font-semibold text-red-500 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/50">Clear Selection</button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

const BudgetTile: React.FC<{ title: string; value: number; colorClass?: string; formatCurrency: (value: number) => string }> = ({ title, value, colorClass = 'text-slate-900 dark:text-white', formatCurrency }) => (
    <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{title}</p>
        <p className={`text-3xl font-bold mt-1 ${colorClass}`}>{formatCurrency(value)}</p>
    </div>
);

const InitiativeRow: React.FC<{ item: RoadmapItem, formatCurrency: (value: number) => string }> = ({ item, formatCurrency }) => {
    const planned = item.plannedCost || 0;
    const actual = item.actualCost || 0;
    const progress = planned > 0 ? (actual / planned) * 100 : 0;
    const isOverBudget = actual > planned;

    return (
        <tr className="border-b border-slate-100 dark:border-slate-700">
            <td className="p-3 font-medium text-slate-800 dark:text-slate-100">{item.title}</td>
            <td className="p-3 text-slate-600 dark:text-slate-300">{formatCurrency(planned)}</td>
            <td className="p-3 text-slate-600 dark:text-slate-300">{formatCurrency(actual)}</td>
            <td className="p-3">
                <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-4 relative">
                    <div
                        className={`h-4 rounded-full ${isOverBudget ? 'bg-red-500' : 'bg-sky-500'}`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white mix-blend-difference">
                        {Math.round(progress)}%
                    </span>
                </div>
            </td>
        </tr>
    );
};

const EditableCurrency: React.FC<{ value: number; onChange: (value: number) => void; formatCurrency: (value: number) => string }> = ({ value, onChange, formatCurrency }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [textValue, setTextValue] = useState(value.toLocaleString('en-US'));

    const handleBlur = () => {
        const numericValue = parseInt(textValue.replace(/[^0-9]/g, ''), 10) || 0;
        onChange(numericValue);
        setIsEditing(false);
    };

    if (isEditing) {
        return (
            <input
                type="text"
                value={textValue}
                onChange={e => setTextValue(e.target.value)}
                onBlur={handleBlur}
                onKeyDown={e => e.key === 'Enter' && handleBlur()}
                autoFocus
                className="p-1 -m-1 w-full bg-white dark:bg-slate-600 rounded"
            />
        );
    }
    return <span onClick={() => setIsEditing(true)} className="cursor-pointer font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(value)}</span>;
};

const BudgetGroupMeetingView: React.FC<{
    group: BudgetGroup & { periodName?: string };
    roadmapItemsInGroup: RoadmapItem[];
    formatCurrency: (value: number) => string;
}> = ({ group, roadmapItemsInGroup, formatCurrency }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const groupManualPlanned = group.items.reduce((sum, item) => sum + item.plannedCost, 0);
    const groupManualActual = group.items.reduce((sum, item) => sum + item.actualCost, 0);
    const groupRoadmapPlanned = roadmapItemsInGroup.reduce((sum, item) => sum + (item.plannedCost || 0), 0);
    const groupRoadmapActual = roadmapItemsInGroup.reduce((sum, item) => sum + (item.actualCost || 0), 0);

    const groupTotalPlanned = groupManualPlanned + groupRoadmapPlanned;
    const groupTotalActual = groupManualActual + groupRoadmapActual;

    const groupProgress = group.totalBudget > 0 ? (groupTotalActual / group.totalBudget) * 100 : 0;
    const isOverBudget = groupTotalActual > group.totalBudget;

    return (
        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg overflow-hidden">
            <button onClick={() => setIsExpanded(!isExpanded)} className="w-full p-4 text-left">
                <div className="flex justify-between items-start">
                    <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-100">{group.name}</h4>
                         {group.periodName && <p className="text-xs text-slate-500 dark:text-slate-400">{group.periodName}</p>}
                        <div className="flex items-baseline space-x-4 mt-1">
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">ACTUAL</p>
                                <p className="text-lg font-bold text-slate-700 dark:text-slate-200">{formatCurrency(groupTotalActual)}</p>
                            </div>
                             <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">PLANNED</p>
                                <p className="text-lg font-bold text-slate-700 dark:text-slate-200">{formatCurrency(groupTotalPlanned)}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex-shrink-0 flex items-center space-x-3">
                        <div className="text-right">
                             <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">BUDGET</p>
                            <p className="text-lg font-bold text-slate-700 dark:text-slate-200">{formatCurrency(group.totalBudget)}</p>
                        </div>
                        <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </div>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-2.5 mt-2">
                    <div className={`${isOverBudget ? 'bg-red-500' : 'bg-sky-500'} h-2.5 rounded-full`} style={{ width: `${Math.min(groupProgress, 100)}%` }}></div>
                </div>
            </button>
            {isExpanded && (
                <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                    <table className="w-full text-sm">
                        <thead className="text-left text-xs text-slate-500 dark:text-slate-400">
                            <tr>
                                <th className="p-1 pb-2 w-1/2 font-semibold">Line Item</th>
                                <th className="p-1 pb-2 w-1/4 font-semibold">Planned</th>
                                <th className="p-1 pb-2 w-1/4 font-semibold">Actual</th>
                            </tr>
                        </thead>
                        <tbody>
                            {group.items.map(item => (
                                <tr key={item.id}>
                                    <td className="p-1">{item.name}</td>
                                    <td className="p-1">{formatCurrency(item.plannedCost)}</td>
                                    <td className="p-1">{formatCurrency(item.actualCost)}</td>
                                </tr>
                            ))}
                            {roadmapItemsInGroup.map(item => (
                                <tr key={item.id}>
                                    <td className="p-1 italic">{item.title} (from Roadmap)</td>
                                    <td className="p-1">{formatCurrency(item.plannedCost || 0)}</td>
                                    <td className="p-1">{formatCurrency(item.actualCost || 0)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const BudgetPeriodEditor: React.FC<{
    period: BudgetPeriod;
    onUpdate: (id: string, updates: Partial<BudgetPeriod>) => void;
    onDelete: (id: string) => void;
    onDuplicate: (id: string) => void;
    onGroupUpdate: (periodId: string, groupId: string, updates: Partial<BudgetGroup>) => void;
    onGroupDelete: (periodId: string, groupId: string) => void;
    onGroupAdd: (periodId: string) => void;
    onItemUpdate: (periodId: string, groupId: string, itemId: string, updates: Partial<BudgetItem>) => void;
    onItemDelete: (periodId: string, groupId: string, itemId: string) => void;
    onItemAdd: (periodId: string, groupId: string) => void;
    allRoadmapItems: RoadmapItem[];
    formatCurrency: (value: number) => string;
}> = (props) => {
    const { period, onUpdate, onDelete, onDuplicate, onGroupUpdate, onGroupDelete, onGroupAdd, onItemUpdate, onItemDelete, onItemAdd, allRoadmapItems, formatCurrency } = props;
    const [isExpanded, setIsExpanded] = useState(true);

    return (
        <div className="bg-slate-100 dark:bg-slate-800/50 rounded-lg">
             <div className="p-4 flex justify-between items-center cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="flex items-center space-x-3">
                    <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    <input type="text" value={period.name} onChange={e => onUpdate(period.id, { name: e.target.value })} onClick={e => e.stopPropagation()} className="font-bold text-lg bg-transparent p-1 -m-1 focus:outline-none focus:bg-white dark:focus:bg-slate-600 rounded"/>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                        <CalendarDaysIcon className="w-4 h-4"/>
                        <input type="date" value={period.startDate} onChange={e => onUpdate(period.id, { startDate: e.target.value })} onClick={e => e.stopPropagation()} className="p-1 text-sm bg-white dark:bg-slate-700 rounded-md"/>
                        <span>-</span>
                        <input type="date" value={period.endDate} onChange={e => onUpdate(period.id, { endDate: e.target.value })} onClick={e => e.stopPropagation()} className="p-1 text-sm bg-white dark:bg-slate-700 rounded-md"/>
                    </div>
                    <button onClick={e => {e.stopPropagation(); onDuplicate(period.id)}} title="Duplicate Period"><DocumentDuplicateIcon className="w-5 h-5 text-slate-400 hover:text-sky-600"/></button>
                    <button onClick={e => {e.stopPropagation(); onDelete(period.id)}} title="Delete Period"><TrashIcon className="w-5 h-5 text-slate-400 hover:text-red-500"/></button>
                </div>
             </div>
             {isExpanded && (
                <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
                    {period.groups.map(group => {
                        const roadmapItemsInGroup = allRoadmapItems.filter(item => item.budgetGroupId === group.id && new Date(item.endDate) >= new Date(period.startDate) && new Date(item.endDate) <= new Date(period.endDate));
                        const groupTotalPlanned = group.items.reduce((s, i) => s + i.plannedCost, 0) + roadmapItemsInGroup.reduce((s, i) => s + (i.plannedCost || 0), 0);
                        const groupTotalActual = group.items.reduce((s, i) => s + i.actualCost, 0) + roadmapItemsInGroup.reduce((s, i) => s + (i.actualCost || 0), 0);
                        return (
                            <div key={group.id} className="p-4 bg-slate-200/50 dark:bg-slate-700/50 rounded-lg">
                                 <div className="flex justify-between items-center mb-3">
                                    <input type="text" value={group.name} onChange={e => onGroupUpdate(period.id, group.id, { name: e.target.value })} className="font-bold bg-transparent p-1 -m-1 focus:outline-none focus:bg-white dark:focus:bg-slate-600 rounded"/>
                                    <button onClick={() => onGroupDelete(period.id, group.id)}><TrashIcon className="w-4 h-4 text-slate-400 hover:text-red-500"/></button>
                                </div>
                                <div className="grid grid-cols-3 gap-2 mb-4">
                                    <div className="p-2 bg-white/50 dark:bg-slate-600/50 rounded-md">
                                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">PLANNED</p>
                                        <p className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(groupTotalPlanned)}</p>
                                    </div>
                                    <div className="p-2 bg-white/50 dark:bg-slate-600/50 rounded-md">
                                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">ACTUAL</p>
                                        <p className="font-semibold text-slate-800 dark:text-slate-100">{formatCurrency(groupTotalActual)}</p>
                                    </div>
                                    <div className="p-2 bg-white/50 dark:bg-slate-600/50 rounded-md">
                                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">BUDGET</p>
                                        <EditableCurrency value={group.totalBudget} onChange={value => onGroupUpdate(period.id, group.id, { totalBudget: value })} formatCurrency={formatCurrency} />
                                    </div>
                                </div>
                                <table className="w-full text-sm">
                                    <thead className="text-left text-xs text-slate-500 dark:text-slate-400">
                                        <tr>
                                            <th className="p-1 pb-2 font-semibold w-1/2">Line Item</th>
                                            <th className="p-1 pb-2 font-semibold w-1/4">Planned</th>
                                            <th className="p-1 pb-2 font-semibold w-1/4">Actual</th>
                                            <th className="p-1 pb-2 w-[24px]"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {group.items.map(item => (<tr key={item.id}><td className="p-1 w-1/2"><input type="text" value={item.name} onChange={e => onItemUpdate(period.id, group.id, item.id, { name: e.target.value })} className="w-full p-1 bg-white dark:bg-slate-600 rounded"/></td><td className="p-1 w-1/4"><EditableCurrency value={item.plannedCost} onChange={value => onItemUpdate(period.id, group.id, item.id, { plannedCost: value })} formatCurrency={formatCurrency}/></td><td className="p-1 w-1/4"><EditableCurrency value={item.actualCost} onChange={value => onItemUpdate(period.id, group.id, item.id, { actualCost: value })} formatCurrency={formatCurrency}/></td><td className="p-1"><button onClick={() => onItemDelete(period.id, group.id, item.id)}><XMarkIcon className="w-4 h-4 text-slate-400"/></button></td></tr>))}
                                        {roadmapItemsInGroup.map(item => (<tr key={item.id} className="opacity-70"><td className="p-1 italic">{item.title} (Roadmap)</td><td className="p-1">{formatCurrency(item.plannedCost || 0)}</td><td className="p-1">{formatCurrency(item.actualCost || 0)}</td><td className="p-1"></td></tr>))}
                                    </tbody>
                                </table>
                                <button onClick={() => onItemAdd(period.id, group.id)} className="text-xs font-semibold text-sky-600 flex items-center mt-2"><PlusCircleIcon className="w-4 h-4 mr-1"/>Add Line Item</button>
                            </div>
                        )
                    })}
                    <button onClick={() => onGroupAdd(period.id)} className="w-full p-2 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-200/50 dark:bg-slate-800/50 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800">Add Budget Group</button>
                </div>
             )}
        </div>
    );
}

const BudgetModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    periods: BudgetPeriod[];
    onUpdate: (id: string, updates: Partial<BudgetPeriod>) => void;
    onDelete: (id: string) => void;
    onDuplicate: (id: string) => void;
    onGroupUpdate: (periodId: string, groupId: string, updates: Partial<BudgetGroup>) => void;
    onGroupDelete: (periodId: string, groupId: string) => void;
    onGroupAdd: (periodId: string) => void;
    onItemUpdate: (periodId: string, groupId: string, itemId: string, updates: Partial<BudgetItem>) => void;
    onItemDelete: (periodId: string, groupId: string, itemId: string) => void;
    onItemAdd: (periodId: string, groupId: string) => void;
    onPeriodAdd: () => void;
    allRoadmapItems: RoadmapItem[];
    formatCurrency: (value: number) => string;
}> = (props) => {
    const { isOpen, onClose, onPeriodAdd, periods, ...rest } = props;
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Manage Budget</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                </header>
                <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                     <div className="flex justify-end">
                        <button onClick={onPeriodAdd} className="flex items-center px-3 py-1.5 bg-sky-600 text-white text-sm font-semibold rounded-md hover:bg-sky-700"><PlusCircleIcon className="w-4 h-4 mr-1.5"/>Add Budget Period</button>
                    </div>
                    {periods.map(period => <BudgetPeriodEditor key={period.id} period={period} {...rest} />)}
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">Close</button>
                </footer>
            </div>
        </div>
    );
}

export const Budget: React.FC<BudgetProps> = ({ mode, data, onDataChange }) => {
    const { modules } = useStoryboard();
    const { companies, activeCompanyId } = useCompany();
    const { canEditModuleData } = useModulePermissions();
    const periods = data.periods || [];

    const [selectedPeriodIds, setSelectedPeriodIds] = useState<string[]>([]);
    const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const activeCompany = companies.find(c => c.id === activeCompanyId);
    const currencySymbol = activeCompany?.currencySymbol || '$';
    const isEditable = canEditModuleData;

    const groupOptionsForFilter = useMemo(() => {
        return periods
            .filter(p => selectedPeriodIds.includes(p.id))
            .flatMap(p => p.groups)
            .map(g => ({ id: g.id, name: g.name }));
    }, [periods, selectedPeriodIds]);

    const formatCurrency = (value: number) => {
        return `${currencySymbol}${new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value)}`;
    };

    // --- Period Management & Calculation ---
    useEffect(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        const currentPeriod = periods.find(p => {
            const start = new Date(p.startDate);
            const end = new Date(p.endDate);
            return now >= start && now <= end;
        });

        if (currentPeriod && selectedPeriodIds.length === 0) {
            setSelectedPeriodIds([currentPeriod.id]);
        } else if (periods.length > 0 && selectedPeriodIds.length === 0) {
            setSelectedPeriodIds([periods[0].id]);
        }
    }, [periods, selectedPeriodIds.length]);

    const allRoadmapItems = useMemo(() => modules
        .filter(m => m.type === ModuleType.ROAD_MAP)
        .flatMap(m => m.data.items || []), [modules]);

    const { displayGroups, uncategorizedRoadmapItems, totalBudget, totalPlannedSpend, totalActualSpend, remainingBudget } = useMemo(() => {
        if (selectedPeriodIds.length === 0) {
            return { displayGroups: [], uncategorizedRoadmapItems: [], totalBudget: 0, totalPlannedSpend: 0, totalActualSpend: 0, remainingBudget: 0 };
        }

        const selectedPeriods = periods.filter(p => selectedPeriodIds.includes(p.id));

        const groupsInSelectedPeriods = selectedPeriods.flatMap(p => p.groups.map(g => ({ ...g, periodName: p.name })));
        
        const displayGroups = selectedGroupIds.length > 0
            ? groupsInSelectedPeriods.filter(g => selectedGroupIds.includes(g.id))
            : groupsInSelectedPeriods;
        
        const displayGroupIds = new Set(displayGroups.map(g => g.id));
        
        const periodStartDates = selectedPeriods.map(p => new Date(p.startDate));
        const periodEndDates = selectedPeriods.map(p => new Date(p.endDate));
        const minStartDate = periodStartDates.length > 0 ? new Date(Math.min(...periodStartDates.map(d => d.getTime()))) : null;
        const maxEndDate = periodEndDates.length > 0 ? new Date(Math.max(...periodEndDates.map(d => d.getTime()))) : null;

        const periodRoadmapItems = allRoadmapItems.filter(item => {
            const itemEndDate = new Date(item.endDate);
            return minStartDate && maxEndDate && itemEndDate >= minStartDate && itemEndDate <= maxEndDate;
        });

        const categorizedRoadmapItems = periodRoadmapItems.filter(item => item.budgetGroupId && displayGroupIds.has(item.budgetGroupId));
        const uncategorized = periodRoadmapItems.filter(item => !item.budgetGroupId && (item.plannedCost || item.actualCost));

        const manualPlanned = displayGroups.flatMap(g => g.items).reduce((sum, item) => sum + (item.plannedCost || 0), 0);
        const manualActual = displayGroups.flatMap(g => g.items).reduce((sum, item) => sum + (item.actualCost || 0), 0);

        const budget = displayGroups.reduce((sum, group) => sum + (group.totalBudget || 0), 0);
        const planned = categorizedRoadmapItems.reduce((sum, item) => sum + (item.plannedCost || 0), 0) + manualPlanned + uncategorized.reduce((sum, item) => sum + (item.plannedCost || 0), 0);
        const actual = categorizedRoadmapItems.reduce((sum, item) => sum + (item.actualCost || 0), 0) + manualActual + uncategorized.reduce((sum, item) => sum + (item.actualCost || 0), 0);
        const remaining = budget - actual;

        return { displayGroups, uncategorizedRoadmapItems: uncategorized, totalBudget: budget, totalPlannedSpend: planned, totalActualSpend: actual, remainingBudget: remaining };
    }, [selectedPeriodIds, selectedGroupIds, periods, allRoadmapItems]);


    // --- Handlers ---
    const handleDataChange = (newPeriods: BudgetPeriod[]) => onDataChange({ periods: newPeriods });
    
    const handleAddPeriod = () => {
        const today = new Date();
        const newPeriod: BudgetPeriod = {
            id: `bp-${Date.now()}`,
            name: 'New Budget Period',
            startDate: today.toISOString().split('T')[0],
            endDate: new Date(today.setMonth(today.getMonth() + 3)).toISOString().split('T')[0],
            groups: []
        };
        handleDataChange([...periods, newPeriod]);
    };

    const handleDuplicatePeriod = (periodId: string) => {
        const sourcePeriod = periods.find(p => p.id === periodId);
        if (!sourcePeriod) return;

        const newPeriod: BudgetPeriod = {
            ...JSON.parse(JSON.stringify(sourcePeriod)), // deep copy
            id: `bp-${Date.now()}`,
            name: `${sourcePeriod.name} (Copy)`,
        };
        handleDataChange([...periods, newPeriod]);
    }
    
    const handleUpdatePeriod = (id: string, updates: Partial<BudgetPeriod>) => {
        handleDataChange(periods.map(p => p.id === id ? { ...p, ...updates } : p));
    };

    const handleDeletePeriod = (id: string) => {
        if(window.confirm("Are you sure? This will delete the entire budget period and all its contents.")) {
            handleDataChange(periods.filter(p => p.id !== id));
        }
    };
    
    const handleUpdateGroup = (periodId: string, groupId: string, updates: Partial<BudgetGroup>) => {
        handleDataChange(periods.map(p => p.id === periodId ? { ...p, groups: p.groups.map(g => g.id === groupId ? {...g, ...updates} : g) } : p));
    };
    const handleDeleteGroup = (periodId: string, groupId: string) => {
        handleDataChange(periods.map(p => p.id === periodId ? { ...p, groups: p.groups.filter(g => g.id !== groupId) } : p));
    };
    const handleAddGroup = (periodId: string) => {
        const newGroup: BudgetGroup = { id: `bg-${Date.now()}`, name: 'New Department', totalBudget: 0, items: [] };
        handleDataChange(periods.map(p => p.id === periodId ? { ...p, groups: [...p.groups, newGroup] } : p));
    };
    
    const handleUpdateItem = (periodId: string, groupId: string, itemId: string, updates: Partial<BudgetItem>) => {
        handleDataChange(periods.map(p => p.id === periodId ? { ...p, groups: p.groups.map(g => g.id === groupId ? { ...g, items: g.items.map(i => i.id === itemId ? { ...i, ...updates} : i) } : g) } : p));
    };
    const handleDeleteItem = (periodId: string, groupId: string, itemId: string) => {
        handleDataChange(periods.map(p => p.id === periodId ? { ...p, groups: p.groups.map(g => g.id === groupId ? { ...g, items: g.items.filter(i => i.id !== itemId) } : g) } : p));
    };
    const handleAddItem = (periodId: string, groupId: string) => {
        const newItem: BudgetItem = { id: `bi-${Date.now()}`, name: 'New Line Item', plannedCost: 0, actualCost: 0 };
        handleDataChange(periods.map(p => p.id === periodId ? { ...p, groups: p.groups.map(g => g.id === groupId ? { ...g, items: [...g.items, newItem]} : g) } : p));
    };

    
    // --- Render Functions ---
    const renderMeetingView = () => {
        const periodOptions = periods.map(p => ({ id: p.id, name: p.name }));
        
        return (
            <div className="space-y-8">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-4">
                        <MultiSelectDropdown 
                            title="Periods"
                            options={periodOptions}
                            selectedIds={selectedPeriodIds}
                            onSelectionChange={(id) => setSelectedPeriodIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
                            onClear={() => setSelectedPeriodIds([])}
                        />
                        <MultiSelectDropdown 
                            title="Groups"
                            options={groupOptionsForFilter}
                            selectedIds={selectedGroupIds}
                            onSelectionChange={(id) => setSelectedGroupIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
                            onClear={() => setSelectedGroupIds([])}
                        />
                    </div>
                    {mode === 'meeting' && isEditable && (
                        <button onClick={() => setIsModalOpen(true)} className="flex items-center px-3 py-1.5 text-sm font-semibold text-[--accent-600] hover:text-[--accent-700] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md">
                            <PencilIcon className="w-4 h-4 mr-1.5"/> Edit Budget
                        </button>
                    )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <BudgetTile title="Total Budget" value={totalBudget} formatCurrency={formatCurrency} />
                    <BudgetTile title="Planned Spend" value={totalPlannedSpend} formatCurrency={formatCurrency} />
                    <BudgetTile title="Actual Spend" value={totalActualSpend} formatCurrency={formatCurrency} />
                    <BudgetTile title="Remaining" value={remainingBudget} colorClass={remainingBudget < 0 ? 'text-red-500' : 'text-green-600 dark:text-green-400'} formatCurrency={formatCurrency} />
                </div>
                
                {displayGroups.length > 0 && (
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Department Budgets</h3>
                        <div className="space-y-4">
                            {displayGroups.map(group => {
                                const roadmapItemsInGroup = allRoadmapItems.filter(item => item.budgetGroupId === group.id);
                                return <BudgetGroupMeetingView key={`${group.id}-${group.periodName}`} group={group} roadmapItemsInGroup={roadmapItemsInGroup} formatCurrency={formatCurrency} />;
                            })}
                        </div>
                    </div>
                )}
                
                {uncategorizedRoadmapItems.length > 0 && (
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Uncategorized Roadmap Initiatives</h3>
                        <div className="overflow-x-auto bg-white dark:bg-slate-800 rounded-lg shadow"><table className="w-full text-sm text-left"><thead className="bg-slate-50 dark:bg-slate-700/50 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider"><tr><th className="p-3">Initiative</th><th className="p-3">Planned</th><th className="p-3">Actual</th><th className="p-3 w-1/4">Spend Progress</th></tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-700">{uncategorizedRoadmapItems.map(item => <InitiativeRow key={item.id} item={item} formatCurrency={formatCurrency}/>)}</tbody></table></div>
                    </div>
                )}

                <BudgetModal 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)}
                    periods={periods}
                    onPeriodAdd={handleAddPeriod}
                    onUpdate={handleUpdatePeriod} 
                    onDelete={handleDeletePeriod} 
                    onDuplicate={handleDuplicatePeriod} 
                    onGroupUpdate={handleUpdateGroup} 
                    onGroupDelete={handleDeleteGroup} 
                    onGroupAdd={handleAddGroup} 
                    onItemUpdate={handleUpdateItem} 
                    onItemDelete={handleDeleteItem} 
                    onItemAdd={handleAddItem} 
                    allRoadmapItems={allRoadmapItems} 
                    formatCurrency={formatCurrency}
                />
            </div>
        );
    };
    
    const renderEditorView = () => (
         <div className="space-y-6">
             <div className="flex justify-end">
                <button onClick={handleAddPeriod} className="flex items-center px-3 py-1.5 bg-sky-600 text-white text-sm font-semibold rounded-md hover:bg-sky-700"><PlusCircleIcon className="w-4 h-4 mr-1.5"/>Add Budget Period</button>
            </div>
            {periods.map(period => <BudgetPeriodEditor key={period.id} period={period} onUpdate={handleUpdatePeriod} onDelete={handleDeletePeriod} onDuplicate={handleDuplicatePeriod} onGroupUpdate={handleUpdateGroup} onGroupDelete={handleDeleteGroup} onGroupAdd={handleAddGroup} onItemUpdate={handleUpdateItem} onItemDelete={handleDeleteItem} onItemAdd={handleAddItem} allRoadmapItems={allRoadmapItems} formatCurrency={formatCurrency}/>)}
         </div>
    );

    return mode === 'editor' ? renderEditorView() : renderMeetingView();
};