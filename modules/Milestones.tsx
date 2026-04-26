
import React, { useState, useMemo, useEffect } from 'react';
import { VantageMode, MilestoneItem, MilestoneStatusOption, MilestoneCategoryOption, ModuleType, RoadmapItem } from '../types';
import { useSettings } from '../hooks/useSettings';
import { PlusCircleIcon, TrashIcon, FlagIcon, XMarkIcon, PencilSquareIcon, CalendarDaysIcon, TagIcon, ListBulletIcon, Bars3Icon, LinkIcon } from '../components/icons/IconComponents';
import { useCompany } from '../hooks/useCompany';
import { useStoryboard } from '../hooks/useStoryboard';
import { useModulePermissions } from '../hooks/useModulePermissions';

// --- TYPE DEFINITIONS ---
interface MilestonesProps {
  mode: VantageMode;
  data: { milestones?: MilestoneItem[]; view?: 'vertical' | 'horizontal' };
  onDataChange: (data: any) => void;
}
type ViewType = 'vertical' | 'horizontal';

// --- HELPER COMPONENTS ---
const StatusBadge: React.FC<{ status?: MilestoneStatusOption }> = ({ status }) => {
    if (!status) return null;
    return <span className="px-2 py-0.5 text-xs font-semibold rounded-full" style={{ backgroundColor: `${status.color}20`, color: status.color }}>{status.name}</span>;
};

const CategoryBadge: React.FC<{ category?: MilestoneCategoryOption }> = ({ category }) => {
    if (!category) return null;
    return <span className="px-2 py-0.5 text-xs font-semibold rounded-full" style={{ backgroundColor: `${category.color}20`, color: category.color }}>{category.name}</span>;
};


// --- MODAL FOR ADD/EDIT ---
const MilestoneEditorModal: React.FC<{
    item: Partial<MilestoneItem> | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (item: Partial<MilestoneItem>) => void;
    availableCategories: MilestoneCategoryOption[];
    onAddCategory: (name: string) => void;
}> = ({ item, isOpen, onClose, onSave, availableCategories, onAddCategory }) => {
    const { milestoneStatuses } = useSettings();
    const [editedItem, setEditedItem] = useState(item);

    React.useEffect(() => { setEditedItem(item) }, [item]);

    if (!isOpen || !editedItem) return null;

    const handleSave = () => { 
        if (!editedItem.title?.trim()) return alert("Title is required.");
        if (!editedItem.date) return alert("Date is required.");
        onSave(editedItem); 
        onClose(); 
    };
    const handleFieldChange = (field: keyof MilestoneItem, value: any) => {
        setEditedItem(prev => prev ? { ...prev, [field]: value } : null);
    };

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val === 'NEW') {
            const name = prompt("Enter new milestone category name:");
            if (name) {
                onAddCategory(name);
            }
        } else {
            handleFieldChange('categoryId', val);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{editedItem.id ? 'Edit' : 'Add'} Milestone</h2>
                    <button onClick={onClose}><XMarkIcon /></button>
                </header>
                <div className="p-6 space-y-4">
                    <input type="text" value={editedItem.title || ''} onChange={e => handleFieldChange('title', e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100" placeholder="e.g., Project Kickoff"/>
                    <textarea value={editedItem.description || ''} onChange={e => handleFieldChange('description', e.target.value)} rows={3} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100" placeholder="Description..."/>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="date" value={editedItem.date?.split('T')[0] || ''} onChange={e => handleFieldChange('date', `${e.target.value}T00:00:00Z`)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100"/>
                        <select value={editedItem.statusId || ''} onChange={e => handleFieldChange('statusId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100">
                            {milestoneStatuses.map(status => <option key={status.id} value={status.id}>{status.name}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Category</label>
                        <select value={editedItem.categoryId || ''} onChange={handleCategoryChange} className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100">
                             <option value="">No Category</option>
                            {availableCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                            <option value="NEW" className="font-semibold text-[--accent-600] bg-slate-100 dark:bg-slate-800">+ Create New Category...</option>
                        </select>
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 text-sm bg-sky-600 text-white rounded-md hover:bg-sky-700">Save Milestone</button>
                </footer>
            </div>
        </div>
    );
}

// --- VIEW COMPONENTS ---
const VerticalTimelineView: React.FC<{ milestones: MilestoneItem[]; categories: MilestoneCategoryOption[]; statuses: MilestoneStatusOption[]; onGoToSource: (moduleId: string, itemId: string) => void; onEdit: (item: MilestoneItem) => void; mode: VantageMode; isEditable: boolean }> = ({ milestones, categories, statuses, onGoToSource, onEdit, mode, isEditable }) => (
     <div className="relative pl-8">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
        <div className="space-y-8">
            {milestones.map(item => {
                const status = statuses.find(s => s.id === item.statusId);
                const category = categories.find(c => c.id === item.categoryId);
                const isItemEditable = isEditable && !item.sourceModuleId; // Roadmap items are read-only here

                return (
                    <div key={item.id} className="relative group">
                        <div className="absolute -left-11 top-1.5 w-6 h-6 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center">
                            <div className="w-4 h-4 rounded-full bg-sky-500 border-4 border-white dark:border-slate-800"></div>
                        </div>
                        <div className="ml-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg shadow-sm relative">
                            {mode === 'meeting' && isItemEditable && (
                                <button onClick={() => onEdit(item)} className="absolute top-2 right-2 p-1 text-slate-400 hover:text-[--accent-600] opacity-0 group-hover:opacity-100 transition-opacity">
                                    <PencilSquareIcon className="w-4 h-4" />
                                </button>
                            )}
                            <div className="flex justify-between items-start pr-6">
                                <div>
                                    <p className="font-bold text-slate-800 dark:text-slate-100 flex items-center">
                                        {item.sourceModuleId && item.sourceItemId && (
                                            <button
                                                onClick={() => onGoToSource(item.sourceModuleId!, item.sourceItemId!)}
                                                className="mr-2 text-slate-500 hover:text-[--accent-600] transition-colors"
                                                title="Go to source in Road Map"
                                            >
                                                <LinkIcon className="w-4 h-4" />
                                            </button>
                                        )}
                                        {item.title}
                                    </p>
                                    <p className="text-sm font-semibold text-sky-600 dark:text-sky-400 mt-0.5">{new Date(item.date).toLocaleDateString('en-us', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {category && <CategoryBadge category={category} />}
                                    {status && <StatusBadge status={status} />}
                                </div>
                            </div>
                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
                        </div>
                    </div>
                )
            })}
        </div>
    </div>
);

const HorizontalTimelineView: React.FC<{ milestones: MilestoneItem[]; categories: MilestoneCategoryOption[]; statuses: MilestoneStatusOption[]; onGoToSource: (moduleId: string, itemId: string) => void; onEdit: (item: MilestoneItem) => void; mode: VantageMode; isEditable: boolean }> = ({ milestones, categories, statuses, onGoToSource, onEdit, mode, isEditable }) => (
    <div className="w-full overflow-x-auto pb-4">
        {/* Use min-w-max for the child to make the container scrollable */}
        <div className="min-w-max px-12 py-10">
            {/* The main relative container for positioning the timeline bar */}
            <div className="relative">
                {/* The timeline bar itself. Positioned absolutely. `bottom-2` aligns it with the center of the 1rem (h-4) dot. */}
                <div className="absolute bottom-2 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-700"></div>

                {/* A flex container for all the milestone items. `items-end` aligns all items to their bottom edge. */}
                <div className="flex items-end justify-start space-x-20">
                    {milestones.map((item) => {
                         const status = statuses.find(s => s.id === item.statusId);
                         const category = categories.find(c => c.id === item.categoryId);
                         const isItemEditable = isEditable && !item.sourceModuleId;

                         return(
                            <div key={item.id} className="w-64 flex flex-col items-center group">
                                {/* The Tile. This will be at the top. */}
                                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg shadow-sm w-full relative">
                                    {mode === 'meeting' && isItemEditable && (
                                        <button onClick={() => onEdit(item)} className="absolute top-1 right-1 p-1 text-slate-400 hover:text-[--accent-600] opacity-0 group-hover:opacity-100 transition-opacity">
                                            <PencilSquareIcon className="w-3 h-3" />
                                        </button>
                                    )}
                                    <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">{new Date(item.date).toLocaleDateString('en-us', { month: 'short', year: 'numeric' })}</p>
                                    <p className="font-bold text-sm text-slate-800 dark:text-slate-100 flex items-center pr-4">
                                        {item.sourceModuleId && item.sourceItemId && (
                                            <button
                                                onClick={() => onGoToSource(item.sourceModuleId!, item.sourceItemId!)}
                                                className="mr-1.5 text-slate-500 hover:text-[--accent-600] transition-colors"
                                                title="Go to source in Road Map"
                                            >
                                                <LinkIcon className="w-3 h-3" />
                                            </button>
                                        )}
                                        {item.title}
                                    </p>
                                    <div className="flex items-center space-x-1 mt-1">
                                        {category && <CategoryBadge category={category} />}
                                        {status && <StatusBadge status={status} />}
                                    </div>
                                </div>
    
                                {/* The vertical connector line */}
                                <div className="h-8 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                                
                                {/* The dot. It's now part of the flex flow, sitting below the connector. `h-4` is 1rem. */}
                                <div className="w-4 h-4 rounded-full bg-sky-500 border-4 border-white dark:border-slate-800 z-10"></div>
                            </div>
                         )
                    })}
                </div>
            </div>
        </div>
    </div>
);


// --- MAIN MODULE COMPONENT ---
export const Milestones: React.FC<MilestonesProps> = ({ mode, data, onDataChange }) => {
    const { modules, setHighlightedItemId } = useStoryboard();
    const { milestoneStatuses, milestoneCategories, roadmapStatuses, addMilestoneCategory } = useSettings();
    const { activeCompanyId } = useCompany();
    const { canEditModuleData } = useModulePermissions();

    const [modalState, setModalState] = useState<{ isOpen: boolean, item: Partial<MilestoneItem> | null }>({ isOpen: false, item: null });
    const [dateRange, setDateRange] = useState({ start: '', end: '' });
    const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
    const [isCategoryFilterOpen, setIsCategoryFilterOpen] = useState(false);
    
    const milestones = data.milestones || [];
    const view = data.view || 'vertical';
    const isEditable = canEditModuleData;

    const handleGoToSource = (moduleId: string, itemId: string) => {
        const targetModule = modules.find(m => m.id === moduleId);
    
        // In meeting mode, we can only scroll to visible modules.
        if (mode === 'meeting' && targetModule && !targetModule.isVisible) {
            alert("Cannot navigate to the source item because its module (Road Map) is hidden in Meeting Mode. Please make the module visible or switch to Editor Mode.");
            return;
        }
    
        setHighlightedItemId(itemId);
        const element = document.getElementById(`module-wrapper-${moduleId}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    const availableCategories = useMemo(() => 
        milestoneCategories.filter(c => !c.companyId || c.companyId === activeCompanyId)
    , [milestoneCategories, activeCompanyId]);

    const roadmapMilestones = useMemo(() => {
        const upcomingStatus = milestoneStatuses.find(s => s.name.toLowerCase() === 'upcoming');
        const completedStatus = milestoneStatuses.find(s => s.name.toLowerCase() === 'completed');
        const roadmapDoneStatus = roadmapStatuses.find(s => s.name.toLowerCase() === 'done');
        
        const allRoadmapItems = modules
            .filter(m => m.type === ModuleType.ROAD_MAP && m.data && Array.isArray(m.data.items))
            .flatMap(m => m.data.items.map((item: RoadmapItem) => ({ ...item, moduleId: m.id })));

        return allRoadmapItems
            .filter(item => item && item.isMilestone === true)
            .map((item): MilestoneItem => {
                let statusId = upcomingStatus?.id || milestoneStatuses[0]?.id || '';
                if (item.statusId === roadmapDoneStatus?.id && completedStatus) {
                    statusId = completedStatus.id;
                }
                
                return {
                    id: `roadmap-ms-${item.id}`,
                    title: item.title,
                    date: item.endDate,
                    description: item.description,
                    statusId: statusId,
                    categoryId: '', // No category for roadmap milestones
                    sourceModuleId: item.moduleId,
                    sourceItemId: item.id,
                };
            });
    }, [modules, milestoneStatuses, roadmapStatuses]);

    const allMilestones = useMemo(() => {
        const combined = [...milestones, ...roadmapMilestones];
        return combined.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }, [milestones, roadmapMilestones]);

    const filteredAndSortedMilestones = useMemo(() => {
        return allMilestones.filter(item => {
            const startDate = dateRange.start ? new Date(dateRange.start) : null;
            if (startDate) startDate.setHours(0,0,0,0);
            const endDate = dateRange.end ? new Date(dateRange.end) : null;
            if (endDate) endDate.setHours(23,59,59,999);
            const itemDate = new Date(item.date);

            if (startDate && itemDate < startDate) return false;
            if (endDate && itemDate > endDate) return false;
            if (selectedCategoryIds.length > 0 && !selectedCategoryIds.includes(item.categoryId)) return false;

            return true;
        })
    }, [allMilestones, dateRange, selectedCategoryIds]);

    const handleDataChange = (updates: any) => onDataChange({ ...data, ...updates });
    
    const handleSaveMilestone = (itemData: Partial<MilestoneItem>) => {
        if (itemData.id) {
            handleDataChange({ milestones: milestones.map(m => m.id === itemData.id ? itemData as MilestoneItem : m) });
        } else {
            const newItem: MilestoneItem = { id: `ms-item-${Date.now()}`, title: 'New', date: new Date().toISOString(), description: '', statusId: milestoneStatuses[0]?.id || '', categoryId: availableCategories[0]?.id || '', ...itemData };
            handleDataChange({ milestones: [...milestones, newItem] });
        }
    };

    const handleDeleteMilestone = (id: string) => {
        if (window.confirm("Are you sure?")) {
            handleDataChange({ milestones: milestones.filter(m => m.id !== id) });
        }
    };
    
    const openModal = (item: MilestoneItem | null) => {
        if (item) {
            if (item.sourceModuleId) return; // Don't open editor for roadmap items
            setModalState({ isOpen: true, item });
        } else {
            const defaultStatusId = milestoneStatuses.find(s => s.name.toLowerCase() === 'upcoming')?.id || milestoneStatuses[0]?.id || '';
            setModalState({ isOpen: true, item: { statusId: defaultStatusId, categoryId: availableCategories[0]?.id || '' } });
        }
    };

    const handleCategoryFilterToggle = (categoryId: string) => {
        setSelectedCategoryIds(prev => prev.includes(categoryId) ? prev.filter(id => id !== categoryId) : [...prev, categoryId]);
    };

    const handleAddCategory = (name: string) => {
        if (activeCompanyId) {
            addMilestoneCategory({ name, color: '#3b82f6' }, activeCompanyId);
        } else {
            alert("Please select a company context first.");
        }
    }

    if (mode === 'editor') {
        return (
            <div>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-200">Timeline Milestones</h3>
                    <button onClick={() => openModal(null)} className="flex items-center text-sm font-semibold text-sky-600">
                        <PlusCircleIcon className="w-5 h-5 mr-1" /> Add Milestone
                    </button>
                </div>
                <div className="space-y-2">
                    {allMilestones.map(item => {
                        if (item.sourceModuleId) {
                            return (
                                <div key={item.id} className="p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg flex justify-between items-center opacity-70">
                                    <div>
                                        <p className="font-semibold text-slate-800 dark:text-slate-100 flex items-center">
                                            <LinkIcon className="w-4 h-4 mr-2 text-slate-500"/>
                                            {item.title}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 ml-6">From Road Map - read only</p>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(item.date).toLocaleDateString()}</p>
                                </div>
                            );
                        }
                        const status = milestoneStatuses.find(s => s.id === item.statusId);
                        return (
                            <div key={item.id} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-slate-800 dark:text-slate-100">{item.title}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(item.date).toLocaleDateString()}</p>
                                </div>
                                <div className="flex items-center space-x-3">
                                    {status && <StatusBadge status={status} />}
                                    <button onClick={() => openModal(item)} className="text-slate-400 hover:text-sky-600"><PencilSquareIcon className="w-4 h-4" /></button>
                                    <button onClick={() => handleDeleteMilestone(item.id)} className="text-slate-400 hover:text-red-500"><TrashIcon className="w-4 h-4"/></button>
                                </div>
                            </div>
                        )
                    })}
                </div>
                <MilestoneEditorModal isOpen={modalState.isOpen} item={modalState.item} onClose={() => setModalState({ isOpen: false, item: null })} onSave={handleSaveMilestone} availableCategories={availableCategories} onAddCategory={handleAddCategory}/>
            </div>
        );
    }
    
    return (
        <div>
            {/* Filter Bar */}
            <div className="flex flex-wrap items-center gap-4 mb-6 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                <div className="flex items-center space-x-1 bg-slate-200 dark:bg-slate-700 p-1 rounded-lg">
                    <button onClick={() => handleDataChange({ view: 'vertical' })} className={`p-1.5 rounded-md ${view === 'vertical' ? 'bg-white dark:bg-slate-600' : ''}`}><ListBulletIcon /></button>
                    <button onClick={() => handleDataChange({ view: 'horizontal' })} className={`p-1.5 rounded-md ${view === 'horizontal' ? 'bg-white dark:bg-slate-600' : ''}`}><Bars3Icon /></button>
                </div>
                <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                    <CalendarDaysIcon className="w-5 h-5"/>
                    <input type="date" value={dateRange.start} onChange={e => setDateRange(f => ({...f, start: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 rounded-md dark:text-slate-200"/>
                    <span>-</span>
                    <input type="date" value={dateRange.end} onChange={e => setDateRange(f => ({...f, end: e.target.value}))} className="p-1.5 text-sm bg-white dark:bg-slate-700 rounded-md dark:text-slate-200"/>
                </div>
                 <div className="relative">
                    <button onClick={() => setIsCategoryFilterOpen(p => !p)} className="flex items-center space-x-2 p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md dark:text-slate-200">
                        <TagIcon className="w-5 h-5 text-slate-500 dark:text-slate-400"/>
                        <span>Categories ({selectedCategoryIds.length || 'All'})</span>
                    </button>
                    {isCategoryFilterOpen && <div className="absolute top-full mt-2 w-60 bg-white dark:bg-slate-800 rounded-lg shadow-lg z-20 border dark:border-slate-700 p-2">
                        {availableCategories.map(cat => (
                            <label key={cat.id} className="flex items-center space-x-2 p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">
                                <input type="checkbox" checked={selectedCategoryIds.includes(cat.id)} onChange={() => handleCategoryFilterToggle(cat.id)} className="h-4 w-4 rounded text-sky-600 focus:ring-sky-500"/>
                                <CategoryBadge category={cat}/>
                            </label>
                        ))}
                    </div>}
                </div>
                {mode === 'meeting' && isEditable && (
                    <button onClick={() => openModal(null)} className="ml-auto flex items-center px-3 py-1.5 text-sm font-semibold text-[--accent-600] hover:text-[--accent-700] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md">
                        <PlusCircleIcon className="w-4 h-4 mr-1.5" /> Add Milestone
                    </button>
                )}
            </div>
            
            {filteredAndSortedMilestones.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-lg"><p className="text-sm text-slate-500">No milestones match your filters.</p></div>
            ) : view === 'vertical' ? (
                <VerticalTimelineView milestones={filteredAndSortedMilestones} categories={availableCategories} statuses={milestoneStatuses} onGoToSource={handleGoToSource} onEdit={openModal} mode={mode} isEditable={isEditable} />
            ) : (
                 <HorizontalTimelineView milestones={filteredAndSortedMilestones} categories={availableCategories} statuses={milestoneStatuses} onGoToSource={handleGoToSource} onEdit={openModal} mode={mode} isEditable={isEditable} />
            )}
            
            <MilestoneEditorModal isOpen={modalState.isOpen} item={modalState.item} onClose={() => setModalState({ isOpen: false, item: null })} onSave={handleSaveMilestone} availableCategories={availableCategories} onAddCategory={handleAddCategory}/>
        </div>
    );
};
