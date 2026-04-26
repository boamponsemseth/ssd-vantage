
import React, { useState, useRef, useEffect } from 'react';
import { VantageMode, RiskItem, RiskColor, LogItemType, LogItem, RiskStatusOption } from '../types';
import { useSettings } from '../hooks/useSettings';
import { useLog } from '../hooks/useLog';
import { useCompany } from '../hooks/useCompany';
import { useAuth } from '../hooks/useAuth';
import { ChevronDownIcon, PlusCircleIcon, ArchiveBoxIcon, ArrowUturnLeftIcon, LinkIcon, XMarkIcon, PencilSquareIcon, ChatBubbleBottomCenterTextIcon, ChatBubbleLeftRightIcon, ShieldExclamationIcon, ClipboardDocumentCheckIcon } from '../components/icons/IconComponents';
import { useStoryboard } from '../hooks/useStoryboard';
import { useAssignableUsers } from '../hooks/useAssignableUsers';
import { useModulePermissions } from '../hooks/useModulePermissions';
import { SourceReferenceTooltip } from '../components/SourceReferenceTooltip';

// --- TYPE DEFINITIONS ---
interface RiskManagementProps {
  mode: VantageMode;
  data: { risks?: RiskItem[] };
  onDataChange: (data: { risks: RiskItem[] }) => void;
  moduleId: string;
}

const colorConfig: { [key in RiskColor]: { name: string; badge: string; tileBg: string; tileText: string; } } = {
    red: { name: 'Danger', badge: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300', tileBg: 'bg-red-50 dark:bg-red-600', tileText: 'text-white' },
    yellow: { name: 'Warning', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300', tileBg: 'bg-amber-400 dark:bg-amber-500', tileText: 'text-amber-900' },
    green: { name: 'Good', badge: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300', tileBg: 'bg-green-50 dark:bg-green-600', tileText: 'text-white' },
};

// --- GENERIC MODAL for ACTION/DECISION/NOTE CREATION ---
const CreateLogItemModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    prepopulatedData: Partial<LogItem>;
    onSave: (item: Omit<LogItem, 'id'>) => void;
    type: LogItemType;
}> = ({ isOpen, onClose, onSave, prepopulatedData, type }) => {
    const { actionStatuses } = useSettings();
    const assignableUsers = useAssignableUsers();
    const [item, setItem] = useState<Partial<LogItem>>(prepopulatedData);

    React.useEffect(() => { setItem(prepopulatedData) }, [prepopulatedData]);

    if (!isOpen) return null;

    const handleSave = () => { onSave(item as Omit<LogItem, 'id'>); onClose(); };
    const handleFieldChange = (field: keyof LogItem, value: any) => setItem(prev => ({ ...prev, [field]: value }));

    const isAction = type === LogItemType.ACTION;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
            <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Create New {type}</h2>
                <button onClick={onClose}><XMarkIcon /></button>
            </header>
            <div className="p-6 space-y-4">
                <textarea value={item.content || ''} onChange={e => handleFieldChange('content', e.target.value)} rows={2} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100" placeholder={`${type} content...`}/>
                <textarea value={item.details || ''} onChange={e => handleFieldChange('details', e.target.value)} rows={4} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100" placeholder={isAction ? "Details (pre-populated from potential solutions)..." : "Details (optional)..."}/>
                {isAction && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <select value={item.assignedTo || ''} onChange={e => handleFieldChange('assignedTo', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100">
                            <option value="">Unassigned</option>
                            {assignableUsers.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                        </select>
                        <select value={item.statusId || ''} onChange={e => handleFieldChange('statusId', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100">
                            {actionStatuses.map(status => <option key={status.id} value={status.id}>{status.name}</option>)}
                        </select>
                        <select value={item.priority || 'Medium'} onChange={e => handleFieldChange('priority', e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100">
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                        </select>
                    </div>
                )}
            </div>
            <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end space-x-2">
                <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">Cancel</button>
                <button onClick={handleSave} className="px-4 py-2 text-sm bg-[--accent-600] text-white font-semibold rounded-md">Save {type}</button>
            </footer>
        </div>
    </div>
    )
}

const AddNoteModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (noteContent: string) => void;
    users: {id: string, name: string}[];
}> = ({ isOpen, onClose, onSave, users }) => {
    const [content, setContent] = useState('');

    if (!isOpen) return null;

    const handleSave = () => {
        if (content.trim()) {
            onSave(content);
            setContent('');
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-xl" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Add a Note</h2>
                    <button onClick={onClose}><XMarkIcon /></button>
                </header>
                <div className="p-6">
                    <textarea
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        rows={4}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100"
                        placeholder="Add your note or update here..."
                        autoFocus
                    />
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 text-sm bg-[--accent-600] text-white font-semibold rounded-md">Save Note</button>
                </footer>
            </div>
        </div>
    );
};

const RiskStatusBadge: React.FC<{ status?: RiskStatusOption }> = ({ status }) => {
    if (!status) return null;
    return (
        <span
            className="px-2 py-0.5 text-xs font-semibold rounded-full"
            style={{ backgroundColor: `${status.color}20`, color: status.color }}
        >
            {status.name}
        </span>
    );
};

// --- MAIN MODULE COMPONENT ---
export const RiskManagement: React.FC<RiskManagementProps> = ({ mode, data, onDataChange, moduleId }) => {
    const { riskCategories, riskStatuses, actionStatuses, addRiskCategory } = useSettings();
    const { logItems, addLogItem } = useLog();
    const { highlightedItemId, setHighlightedItemId } = useStoryboard();
    const { user } = useAuth();
    const { activeCompanyId } = useCompany();
    const { canEditModuleData } = useModulePermissions(); // Use the new hook
    const assignableUsers = useAssignableUsers();
    
    const risks = data.risks || [];
    const [editingRisk, setEditingRisk] = useState<Partial<RiskItem> | null>(null);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [showArchived, setShowArchived] = useState(false);
    const [logModalState, setLogModalState] = useState<{isOpen: boolean, prepopulatedData: Partial<LogItem>, type: LogItemType}>({isOpen: false, prepopulatedData: {}, type: LogItemType.ACTION});
    const [noteModalState, setNoteModalState] = useState<{ isOpen: boolean; linkedItemId: string | null }>({ isOpen: false, linkedItemId: null });

    // State for dashboard drag-and-drop
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const dragOverId = useRef<string | null>(null);

    const availableRiskCategories = React.useMemo(() => riskCategories.filter(c => !c.companyId || c.companyId === activeCompanyId), [riskCategories, activeCompanyId]);

    useEffect(() => {
        if (highlightedItemId && risks.some(r => r.id === highlightedItemId)) {
            setExpandedId(highlightedItemId);
            // Clear highlight after a short delay to allow scroll to start
            setTimeout(() => {
                setHighlightedItemId(null);
            }, 500);
        }
    }, [highlightedItemId, risks, setHighlightedItemId]);

    const handleDataChange = (newRisks: RiskItem[]) => onDataChange({ risks: newRisks });

    const handleSaveRisk = () => {
        if (!editingRisk || !editingRisk.headline?.trim()) return;

        if (editingRisk.id) {
            handleDataChange(risks.map(r => r.id === editingRisk.id ? editingRisk as RiskItem : r));
        } else {
            const newRisk: RiskItem = {
                id: `risk-${Date.now()}`,
                headline: '',
                color: 'yellow',
                categoryId: availableRiskCategories[0]?.id || '',
                details: '',
                potentialSolutions: '',
                showOnDashboard: false,
                isArchived: false,
                statusId: riskStatuses[0]?.id || '',
                ...editingRisk,
            };
            handleDataChange([...risks, newRisk]);
        }
        setEditingRisk(null);
    };

    const handleArchiveToggle = (id: string, isArchived: boolean) => {
        handleDataChange(risks.map(r => r.id === id ? { ...r, isArchived } : r));
    };
    
    const handleCreateLogItem = (risk: RiskItem, type: LogItemType) => {
        const prepopulatedData: Partial<LogItem> = {
            type,
            content: type === LogItemType.ACTION ? `Risk Mitigation: ${risk.headline}` : `Decision on Risk: ${risk.headline}`,
            details: type === LogItemType.ACTION ? risk.potentialSolutions : '',
            createdAt: new Date().toISOString(),
            createdBy: user?.id || 'user-sp-1',
            moduleId: moduleId,
            linkedItemId: risk.id,
            priority: 'Medium',
        };
        if (type === LogItemType.ACTION) {
            prepopulatedData.statusId = actionStatuses[0]?.id;
        }
        setLogModalState({isOpen: true, prepopulatedData, type});
    }

    const handleSaveNote = (noteContent: string) => {
        if (noteModalState.linkedItemId) {
            addLogItem({
                type: LogItemType.NOTE,
                content: noteContent,
                createdAt: new Date().toISOString(),
                createdBy: user?.id || 'user-sp-1',
                moduleId,
                linkedItemId: noteModalState.linkedItemId,
            });
        }
    };

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val === 'NEW') {
            const name = prompt("Enter new risk category name:");
            if (name) {
                if (activeCompanyId) {
                    addRiskCategory({ name }, activeCompanyId);
                } else {
                    alert("Please select a company context first.");
                }
            }
        } else {
            setEditingRisk(p => ({...p, categoryId: val}));
        }
    };

    // --- Drag & Drop Handlers for Dashboard ---
    const handleDashboardDragStart = (id: string) => {
        if (mode !== 'editor') return; // Structure editing strictly for Editor Mode
        setDraggingId(id);
    };

    const handleDashboardDragEnter = (id: string) => {
        if (mode !== 'editor') return;
        dragOverId.current = id;
    };

    const handleDashboardDragEnd = () => {
        if (mode !== 'editor' || !draggingId || !dragOverId.current || draggingId === dragOverId.current) {
            setDraggingId(null);
            dragOverId.current = null;
            return;
        }

        const newRisks = [...risks];
        const dragItemIndex = newRisks.findIndex(r => r.id === draggingId);
        const hoverItemIndex = newRisks.findIndex(r => r.id === dragOverId.current);

        if (dragItemIndex === -1 || hoverItemIndex === -1) {
            setDraggingId(null);
            dragOverId.current = null;
            return;
        };

        const [draggedItem] = newRisks.splice(dragItemIndex, 1);
        newRisks.splice(hoverItemIndex, 0, draggedItem);
        
        handleDataChange(newRisks);

        setDraggingId(null);
        dragOverId.current = null;
    };

    const activeRisks = risks.filter(r => !r.isArchived);
    const archivedRisks = risks.filter(r => r.isArchived);
    const dashboardRisks = risks.filter(r => r.showOnDashboard && !r.isArchived);


    // --- RENDER FUNCTIONS ---
    const renderRiskItem = (risk: RiskItem, showControls: boolean) => {
        const category = riskCategories.find(c => c.id === risk.categoryId);
        const status = riskStatuses.find(s => s.id === risk.statusId);
        const config = colorConfig[risk.color];
        
        const historyNotes = logItems
            .filter(item => item.linkedItemId === risk.id && item.type === LogItemType.NOTE)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        const content = (
            <>
                <div className="flex justify-between items-start">
                    <div className="flex-1 pr-4">
                        <div className="flex items-center mb-1.5">
                            {risk.sourceAssessmentId && risk.sourceQuestionId && (
                                <SourceReferenceTooltip assessmentId={risk.sourceAssessmentId} questionId={risk.sourceQuestionId} />
                            )}
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{risk.details}</p>
                    </div>
                    <div className="flex-shrink-0 flex flex-col items-end space-y-2">
                         <div className="flex items-center space-x-2">
                            {category && <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200">{category.name}</span>}
                            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${config.badge}`}>{config.name}</span>
                        </div>
                        {status && <RiskStatusBadge status={status} />}
                    </div>
                </div>
                {risk.potentialSolutions && <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600/50">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">Potential Solutions</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{risk.potentialSolutions}</p>
                </div>}

                {historyNotes.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600/50">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">History & Notes</p>
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                            {historyNotes.map(note => {
                                const creator = assignableUsers.find(u => u.id === note.createdBy);
                                return (
                                    <div key={note.id} className="text-xs p-2 bg-slate-50 dark:bg-slate-700/50 rounded-md">
                                        <p className="text-slate-600 dark:text-slate-300">{note.content}</p>
                                        <div className="flex justify-between items-center text-slate-400 dark:text-slate-500 mt-1">
                                            <span className="font-semibold">{creator?.name || 'Unknown'}</span>
                                            <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}
                
                {showControls && (
                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-600/50 flex items-center justify-end space-x-2 flex-wrap gap-2">
                        <button onClick={() => setNoteModalState({ isOpen: true, linkedItemId: risk.id })} className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md text-xs font-semibold transition-colors">
                            <ChatBubbleLeftRightIcon className="w-3.5 h-3.5"/> <span>Add Note</span>
                        </button>
                        <button onClick={() => handleCreateLogItem(risk, LogItemType.DECISION)} className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md text-xs font-semibold transition-colors">
                            <ChatBubbleBottomCenterTextIcon className="w-3.5 h-3.5"/> <span>Create Decision</span>
                        </button>
                        <button onClick={() => handleCreateLogItem(risk, LogItemType.ACTION)} className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md text-xs font-semibold transition-colors">
                            <LinkIcon className="w-3.5 h-3.5"/> <span>Create Action</span>
                        </button>
                        <button onClick={() => setEditingRisk(risk)} className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md text-xs font-semibold transition-colors">
                            <PencilSquareIcon className="w-3.5 h-3.5"/> <span>Edit</span>
                        </button>
                        <button onClick={() => handleArchiveToggle(risk.id, true)} className="px-3 py-1.5 border border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/50 rounded-md text-xs font-semibold transition-colors">
                            Archive
                        </button>
                    </div>
                )}
            </>
        );

        return (
            <div key={risk.id} className="bg-white/50 dark:bg-black/20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600/50">
                <button onClick={() => setExpandedId(prev => prev === risk.id ? null : risk.id)} className="w-full flex justify-between items-center text-left p-3">
                    <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">{risk.headline}</span>
                        {risk.sourceAssessmentId && risk.sourceQuestionId && (
                            <SourceReferenceTooltip assessmentId={risk.sourceAssessmentId} questionId={risk.sourceQuestionId} />
                        )}
                    </div>
                    <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${expandedId === risk.id ? 'rotate-180' : ''}`} />
                </button>
                {expandedId === risk.id && <div className="p-3 border-t border-slate-200 dark:border-slate-600/50">{content}</div>}
            </div>
        );
    };

    const renderEditorForm = () => (
        <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg space-y-4 mb-6 border border-[--accent-400]">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Headline</label>
                    <input type="text" value={editingRisk?.headline || ''} onChange={e => setEditingRisk(p => ({...p, headline: e.target.value}))} placeholder="Risk Headline..." className="w-full p-2 font-semibold bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Category</label>
                        <select value={editingRisk?.categoryId || ''} onChange={handleCategoryChange} className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100">
                            {availableRiskCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            <option value="NEW" className="font-semibold text-[--accent-600] bg-slate-100 dark:bg-slate-800">+ Create New Category...</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Status</label>
                        <select value={editingRisk?.statusId || ''} onChange={e => setEditingRisk(p => ({...p, statusId: e.target.value}))} className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100">
                            {riskStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                </div>
                <div>
                     <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Risk Level</label>
                    <div className="flex items-center justify-around bg-white dark:bg-slate-700 p-1 rounded-md space-x-1">
                         {(Object.keys(colorConfig) as RiskColor[]).map(color => {
                            const config = colorConfig[color];
                            const isSelected = editingRisk?.color === color;
                            return (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setEditingRisk(p => ({ ...p, color }))}
                                    className={`w-full text-center px-2 py-1 text-sm font-semibold rounded-md transition-all ${config.tileBg} ${config.tileText} ${isSelected ? 'ring-2 ring-[--accent-500] ring-offset-2 dark:ring-offset-slate-700' : 'opacity-70 hover:opacity-100'}`}
                                >
                                    {config.name}
                                </button>
                            )
                        })}
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Details</label>
                    <textarea value={editingRisk?.details || ''} onChange={e => setEditingRisk(p => ({...p, details: e.target.value}))} rows={3} placeholder="Details about the risk..." className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100"/>
                </div>
                <div>
                     <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Potential Solutions</label>
                    <textarea value={editingRisk?.potentialSolutions || ''} onChange={e => setEditingRisk(p => ({...p, potentialSolutions: e.target.value}))} rows={3} placeholder="Potential solutions..." className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-sm text-slate-800 dark:text-slate-100"/>
                </div>
            </div>
            <div className="flex justify-between items-center pt-2">
                <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={editingRisk?.showOnDashboard || false} onChange={e => setEditingRisk(p => ({...p, showOnDashboard: e.target.checked}))} className="h-4 w-4 rounded text-[--accent-600] focus:ring-[--accent-500]" />
                    <span>Show on Dashboard</span>
                </label>
                <div className="flex items-center space-x-2">
                    <button onClick={() => setEditingRisk(null)} className="px-3 py-1.5 text-sm font-semibold rounded-md hover:bg-slate-100 dark:hover:bg-slate-700">Cancel</button>
                    <button onClick={handleSaveRisk} className="px-3 py-1.5 text-sm bg-[--accent-600] text-white font-semibold rounded-md">Save Risk</button>
                </div>
            </div>
        </div>
    );
    
    return (
        <div className="space-y-8">
            {/* Dashboard Section */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3">Risk Dashboard</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dashboardRisks.map(risk => {
                        const config = colorConfig[risk.color];
                        const category = riskCategories.find(c => c.id === risk.categoryId);
                        return (
                            <div 
                                key={risk.id} 
                                draggable={mode === 'editor'} // Layout editing is strictly restricted to Editor Mode
                                onDragStart={() => handleDashboardDragStart(risk.id)}
                                onDragEnter={() => handleDashboardDragEnter(risk.id)}
                                onDragEnd={handleDashboardDragEnd}
                                onDragOver={(e) => e.preventDefault()}
                                className={`p-4 rounded-lg shadow-md flex flex-col justify-between ${config.tileBg} ${config.tileText} transition-opacity ${mode === 'editor' ? 'cursor-grab' : ''} ${draggingId === risk.id ? 'opacity-50' : 'opacity-100'}`}
                            >
                                <div>
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold flex items-center">
                                            {risk.headline}
                                            {risk.sourceAssessmentId && risk.sourceQuestionId && (
                                                <SourceReferenceTooltip assessmentId={risk.sourceAssessmentId} questionId={risk.sourceQuestionId} />
                                            )}
                                        </h4>
                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${config.badge}`}>{config.name}</span>
                                    </div>
                                </div>
                                {category && <div className="mt-3 pt-2 border-t border-white/20">
                                    <span className="text-xs font-semibold uppercase opacity-80">{category.name}</span>
                                </div>}
                            </div>
                        )
                    })}
                </div>
                 {dashboardRisks.length === 0 && (
                    <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        <p className="text-sm text-slate-500 dark:text-slate-400">The dashboard is empty.</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Add risks and toggle "Show on Dashboard" to populate this view.</p>
                    </div>
                )}
            </div>

            {/* Details Section */}
            <div>
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Risk Details</h3>
                    {/* canEditModuleData ensures SPs can see this in Meeting Mode */}
                    {canEditModuleData && !editingRisk && <button onClick={() => setEditingRisk({ categoryId: availableRiskCategories[0]?.id || '' })} className="flex items-center text-sm font-semibold text-[--accent-600]"><PlusCircleIcon className="w-5 h-5 mr-1"/>Add Risk</button>}
                </div>

                {canEditModuleData && editingRisk && renderEditorForm()}

                <div className="space-y-2">{activeRisks.map(r => renderRiskItem(r, canEditModuleData))}</div>
                
                 {activeRisks.length === 0 && !editingRisk && (
                    <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        <p className="text-sm text-slate-500 dark:text-slate-400">No active risks.</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Click "Add Risk" to get started.</p>
                    </div>
                )}

                {archivedRisks.length > 0 && <div className="mt-6">
                    <button onClick={() => setShowArchived(!showArchived)} className="w-full text-sm font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-center p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md">
                        <ArchiveBoxIcon className="w-4 h-4 mr-2"/>
                        <span>{showArchived ? 'Hide' : 'Show'} Archived Risks ({archivedRisks.length})</span>
                        <ChevronDownIcon className={`w-4 h-4 ml-1 transition-transform ${showArchived ? 'rotate-180' : ''}`}/>
                    </button>
                    {showArchived && <div className="mt-3 space-y-2">
                        {archivedRisks.map(risk => {
                            const status = riskStatuses.find(s => s.id === risk.statusId);
                            return (
                             <div key={risk.id} className="p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg flex justify-between items-center">
                                <div className='flex items-center space-x-3'>
                                    <span className="text-sm text-slate-500 dark:text-slate-400 line-through">{risk.headline}</span>
                                    {status && <RiskStatusBadge status={status} />}
                                    {risk.sourceAssessmentId && risk.sourceQuestionId && (
                                        <SourceReferenceTooltip assessmentId={risk.sourceAssessmentId} questionId={risk.sourceQuestionId} />
                                    )}
                                </div>
                                {canEditModuleData && <button onClick={() => handleArchiveToggle(risk.id, false)} className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center"><ArrowUturnLeftIcon className="w-4 h-4 mr-1"/>Unarchive</button>}
                            </div>
                        )})}
                    </div>}
                </div>}
            </div>

            <CreateLogItemModal 
                isOpen={logModalState.isOpen}
                onClose={() => setLogModalState({isOpen: false, prepopulatedData: {}, type: LogItemType.ACTION})}
                prepopulatedData={logModalState.prepopulatedData}
                onSave={addLogItem}
                type={logModalState.type}
            />

            <AddNoteModal
                isOpen={noteModalState.isOpen}
                onClose={() => setNoteModalState({ isOpen: false, linkedItemId: null })}
                onSave={handleSaveNote}
                users={assignableUsers}
            />
        </div>
    );
};
