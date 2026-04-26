
import React, { useState, useMemo } from 'react';
import { VantageMode, RecommendationItem, RecommendationStatusOption, ModuleType, RoadmapItem, LogItemType, LogItem } from '../types';
import { useSettings } from '../hooks/useSettings';
import { useLog } from '../hooks/useLog';
import { useStoryboard } from '../hooks/useStoryboard';
import { useModulePermissions } from '../hooks/useModulePermissions';
import { useCompany } from '../hooks/useCompany';
import { useAuth } from '../hooks/useAuth';
import { 
    PlusCircleIcon, 
    TrashIcon, 
    PencilSquareIcon, 
    CheckCircleIcon, 
    XCircleIcon, 
    ArrowRightStartOnRectangleIcon, 
    ArchiveBoxIcon, 
    ArrowUturnLeftIcon, 
    MagnifyingGlassIcon, 
    FunnelIcon, 
    LightBulbIcon,
    XMarkIcon,
    MapIcon,
    ChatBubbleBottomCenterTextIcon,
    LinkIcon,
    ClipboardDocumentCheckIcon
} from '../components/icons/IconComponents';
import { useAssessments } from '../hooks/useAssessments';
import { SourceReferenceTooltip } from '../components/SourceReferenceTooltip';

interface RecommendationsProps {
  mode: VantageMode;
  data: { recommendations?: RecommendationItem[] };
  onDataChange: (data: { recommendations: RecommendationItem[] }) => void;
  moduleId: string;
}

// --- COMPONENTS ---

const StatusBadge: React.FC<{ statusId: string }> = ({ statusId }) => {
    const { recommendationStatuses } = useSettings();
    const status = recommendationStatuses.find(s => s.id === statusId);
    if (!status) return null;
    return (
        <span className="px-2 py-0.5 text-xs font-bold rounded-full" style={{ backgroundColor: `${status.color}20`, color: status.color }}>
            {status.name}
        </span>
    );
};

const RecommendationEditorModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    item: Partial<RecommendationItem> | null;
    onSave: (item: Partial<RecommendationItem>) => void;
    onDelete?: (id: string) => void;
}> = ({ isOpen, onClose, item, onSave, onDelete }) => {
    const { recommendationCategories, recommendationStatuses, addRecommendationCategory } = useSettings();
    const { activeCompanyId } = useCompany();
    const [editedItem, setEditedItem] = useState<Partial<RecommendationItem>>(item || {});

    const availableCategories = useMemo(() => recommendationCategories.filter(c => !c.companyId || c.companyId === activeCompanyId), [recommendationCategories, activeCompanyId]);

    React.useEffect(() => { 
        setEditedItem(item || {});
    }, [item]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!editedItem.headline?.trim()) return alert("Headline is required");
        onSave(editedItem);
        onClose();
    };

    const handleDelete = () => {
        if (editedItem.id && onDelete && window.confirm("Delete this recommendation?")) {
            onDelete(editedItem.id);
            onClose();
        }
    };

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val === 'NEW') {
            const name = prompt("Enter new category name:");
            if (name) {
                if (activeCompanyId) {
                    addRecommendationCategory({ name }, activeCompanyId);
                } else {
                    alert("Please select a company context first.");
                }
            }
        } else {
            setEditedItem({...editedItem, categoryId: val});
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{editedItem.id ? 'Edit Recommendation' : 'New Recommendation'}</h2>
                    <div className="flex items-center space-x-2">
                        {editedItem.id && (
                            <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer mr-2">
                                <input
                                    type="checkbox"
                                    checked={!!editedItem.isArchived}
                                    onChange={e => setEditedItem({...editedItem, isArchived: e.target.checked})}
                                    className="rounded text-[--accent-600] focus:ring-[--accent-500]"
                                />
                                <span>Archived</span>
                            </label>
                        )}
                        <button onClick={onClose} className="text-slate-500 hover:text-slate-700"><XMarkIcon /></button>
                    </div>
                </header>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Headline</label>
                        <input 
                            type="text" 
                            value={editedItem.headline || ''} 
                            onChange={e => setEditedItem({...editedItem, headline: e.target.value})}
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[--accent-500] outline-none"
                            placeholder="e.g., Migrate Legacy Server"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Category</label>
                            <select 
                                value={editedItem.categoryId || ''} 
                                onChange={handleCategoryChange}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100"
                            >
                                <option value="">Select Category...</option>
                                {availableCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                <option value="NEW" className="font-semibold text-[--accent-600] bg-slate-100 dark:bg-slate-800">+ Create New Category...</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Status</label>
                            <select 
                                value={editedItem.statusId || ''} 
                                onChange={e => setEditedItem({...editedItem, statusId: e.target.value})}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100"
                            >
                                {recommendationStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Details / Context</label>
                        <textarea 
                            value={editedItem.details || ''} 
                            onChange={e => setEditedItem({...editedItem, details: e.target.value})}
                            rows={3}
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100"
                            placeholder="Why are we recommending this?"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Implementation Steps</label>
                        <textarea 
                            value={editedItem.implementationSteps || ''} 
                            onChange={e => setEditedItem({...editedItem, implementationSteps: e.target.value})}
                            rows={3}
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100"
                            placeholder="High level steps to achieve this..."
                        />
                    </div>
                    <div className="flex items-center space-x-2 pt-2">
                        <input 
                            type="checkbox" 
                            id="highlightDashboard"
                            checked={editedItem.highlightOnDashboard || false}
                            onChange={e => setEditedItem({...editedItem, highlightOnDashboard: e.target.checked})}
                            className="rounded text-[--accent-600] focus:ring-[--accent-500]"
                        />
                        <label htmlFor="highlightDashboard" className="text-sm text-slate-700 dark:text-slate-300">Highlight on Dashboard</label>
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <div>
                        {editedItem.id && onDelete && (
                            <button onClick={handleDelete} className="text-sm text-red-600 hover:text-red-800 font-semibold flex items-center">
                                <TrashIcon className="w-4 h-4 mr-1"/> Delete
                            </button>
                        )}
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-[--accent-600] text-white rounded-md hover:bg-[--accent-700]">Save</button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export const Recommendations: React.FC<RecommendationsProps> = ({ mode, data, onDataChange, moduleId }) => {
    const { recommendationCategories, recommendationStatuses, roadmapStatuses } = useSettings();
    const { logItems, addLogItem } = useLog();
    const { modules, updateModule } = useStoryboard();
    const { canEditModuleData } = useModulePermissions();
    const { user } = useAuth();
    const { assessments } = useAssessments();

    const [filterCategory, setFilterCategory] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Partial<RecommendationItem> | null>(null);
    const [showArchived, setShowArchived] = useState(false);

    const recommendations = data.recommendations || [];

    const handleUpdate = (newRecs: RecommendationItem[]) => {
        onDataChange({ recommendations: newRecs });
    };

    const handleSaveItem = (itemData: Partial<RecommendationItem>) => {
        if (itemData.id) {
            handleUpdate(recommendations.map(r => r.id === itemData.id ? { ...r, ...itemData } as RecommendationItem : r));
        } else {
            const newItem: RecommendationItem = {
                id: `rec-${Date.now()}`,
                headline: '',
                details: '',
                categoryId: '',
                implementationSteps: '',
                highlightOnDashboard: false,
                isArchived: false,
                statusId: recommendationStatuses[0]?.id || '',
                ...itemData
            } as RecommendationItem;
            handleUpdate([...recommendations, newItem]);
        }
    };

    const handleDeleteItem = (id: string) => {
        handleUpdate(recommendations.filter(r => r.id !== id));
    };

    const handlePushToRoadmap = (rec: RecommendationItem) => {
        const roadmapModule = modules.find(m => m.type === ModuleType.ROAD_MAP);
        if (!roadmapModule) {
            alert("No Road Map module found in this report. Please add one to push recommendations.");
            return;
        }

        const defaultStatus = roadmapStatuses[0]?.id || '';
        const newItem: RoadmapItem = {
            id: `rm-${Date.now()}`,
            title: rec.headline,
            description: rec.details,
            ownerId: '',
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString(), // +30 days
            statusId: defaultStatus,
            isMilestone: false,
            sourceAssessmentId: rec.sourceAssessmentId,
            sourceQuestionId: rec.sourceQuestionId
        };

        const currentItems = (roadmapModule.data.items || []) as RoadmapItem[];
        updateModule(roadmapModule.id, { 
            data: { ...roadmapModule.data, items: [...currentItems, newItem] } 
        });

        alert("Recommendation added to Road Map!");
    };

    const handleCreateDecision = (rec: RecommendationItem) => {
        const decision: Omit<LogItem, 'id'> = {
            type: LogItemType.DECISION,
            content: `Decision on Recommendation: ${rec.headline}`,
            details: rec.details,
            createdAt: new Date().toISOString(),
            createdBy: user?.id || 'unknown',
            moduleId: moduleId,
            linkedItemId: rec.id,
        };
        addLogItem(decision);
        alert("Decision created in log.");
    };

    const filteredRecommendations = useMemo(() => {
        return recommendations.filter(rec => {
            if (showArchived ? !rec.isArchived : rec.isArchived) return false;
            if (filterCategory && rec.categoryId !== filterCategory) return false;
            if (filterStatus && rec.statusId !== filterStatus) return false;
            if (searchTerm && !rec.headline.toLowerCase().includes(searchTerm.toLowerCase())) return false;
            return true;
        });
    }, [recommendations, filterCategory, filterStatus, searchTerm, showArchived]);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4 p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                <div className="relative flex-1 min-w-[200px]">
                    <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                        type="text" 
                        placeholder="Search..." 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[--accent-500] dark:text-slate-100"
                    />
                </div>
                <div className="relative min-w-[150px]">
                    <FunnelIcon className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select 
                        value={filterCategory} 
                        onChange={e => setFilterCategory(e.target.value)}
                        className="w-full pl-10 p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[--accent-500] dark:text-slate-100 appearance-none"
                    >
                        <option value="">All Categories</option>
                        {recommendationCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div className="relative min-w-[150px]">
                    <select 
                        value={filterStatus} 
                        onChange={e => setFilterStatus(e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[--accent-500] dark:text-slate-100"
                    >
                        <option value="">All Statuses</option>
                        {recommendationStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                <div className="flex items-center space-x-2">
                    <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} className="rounded text-[--accent-600] focus:ring-[--accent-500]" />
                        <span>Archived</span>
                    </label>
                </div>
                {canEditModuleData && (
                    <button onClick={() => { setEditingItem(null); setModalOpen(true); }} className="flex items-center px-4 py-2 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700] shadow-sm transition-colors">
                        <PlusCircleIcon className="w-5 h-5 mr-2" /> Add Recommendation
                    </button>
                )}
            </div>

            <div className="space-y-4">
                {filteredRecommendations.map(rec => {
                    const category = recommendationCategories.find(c => c.id === rec.categoryId);
                    const sourceAssessment = assessments.find(a => a.id === rec.sourceAssessmentId);

                    return (
                        <div key={rec.id} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-4 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start">
                                <div className="flex-1 pr-4">
                                    <div className="flex items-center space-x-2 mb-1">
                                        {category && <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{category.name}</span>}
                                        {rec.highlightOnDashboard && <span className="text-[10px] bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wide dark:bg-yellow-900/50 dark:text-yellow-200 flex items-center"><LightBulbIcon className="w-3 h-3 mr-1"/>Highlight</span>}
                                        {sourceAssessment && (
                                            <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 font-medium ml-2">
                                                <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 mr-1 text-[--accent-600]" />
                                                <span className="truncate max-w-[200px]">From: {sourceAssessment.title}</span>
                                            </div>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center">
                                        {rec.headline}
                                        {rec.sourceAssessmentId && rec.sourceQuestionId && (
                                            <SourceReferenceTooltip assessmentId={rec.sourceAssessmentId} questionId={rec.sourceQuestionId} />
                                        )}
                                    </h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 whitespace-pre-wrap">{rec.details}</p>
                                    
                                    {rec.implementationSteps && (
                                        <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-700/30 rounded-md border border-slate-100 dark:border-slate-700/50">
                                            <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Implementation Steps</h4>
                                            <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{rec.implementationSteps}</p>
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col items-end space-y-2">
                                    <StatusBadge statusId={rec.statusId} />
                                    {canEditModuleData && (
                                        <div className="flex items-center space-x-1 mt-2">
                                            <button onClick={() => handlePushToRoadmap(rec)} className="p-1.5 text-slate-400 hover:text-blue-600 rounded-md" title="Push to Roadmap"><MapIcon className="w-4 h-4" /></button>
                                            <button onClick={() => handleCreateDecision(rec)} className="p-1.5 text-slate-400 hover:text-purple-600 rounded-md" title="Create Decision"><ChatBubbleBottomCenterTextIcon className="w-4 h-4" /></button>
                                            <button onClick={() => { setEditingItem(rec); setModalOpen(true); }} className="p-1.5 text-slate-400 hover:text-[--accent-600] rounded-md" title="Edit"><PencilSquareIcon className="w-4 h-4" /></button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
                {filteredRecommendations.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        <p className="text-sm text-slate-500 dark:text-slate-400">No recommendations found.</p>
                        {canEditModuleData && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Click "Add Recommendation" to get started.</p>}
                    </div>
                )}
            </div>

            <RecommendationEditorModal 
                isOpen={modalOpen} 
                onClose={() => setModalOpen(false)} 
                item={editingItem} 
                onSave={handleSaveItem} 
                onDelete={handleDeleteItem} 
            />
        </div>
    );
};
