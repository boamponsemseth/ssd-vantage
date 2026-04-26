
import React, { useState, useMemo, useEffect } from 'react';
import { AssessmentInstance, AssessmentStatus, AssessmentTag } from '../types';
import { useCompany } from '../hooks/useCompany';
import { useSettings, usePermissions } from '../hooks/useSettings';
import { useAssessments } from '../hooks/useAssessments';
import { PlusCircleIcon, XMarkIcon, FunnelIcon, ClipboardDocumentListIcon, TagIcon, ArchiveBoxIcon, ArrowUturnLeftIcon } from './icons/IconComponents';

interface AssessmentsPageProps {
    onSelectAssessment: (assessmentId: string) => void;
}

const CreateAssessmentModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    companyId: string;
}> = ({ isOpen, onClose, companyId }) => {
    const { addAssessment } = useAssessments();
    const { assessmentTemplates } = useSettings();
    const activeTemplates = useMemo(() => assessmentTemplates.filter(t => !t.isArchived), [assessmentTemplates]);
    const [title, setTitle] = useState('');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>(activeTemplates[0]?.id || '');

    useEffect(() => {
        if (activeTemplates.length > 0 && !selectedTemplateId) {
            setSelectedTemplateId(activeTemplates[0].id);
        }
    }, [activeTemplates, selectedTemplateId]);

    if (!isOpen) return null;

    const handleCreate = () => {
        if (!title.trim() || !selectedTemplateId) {
            alert("Title and template are required.");
            return;
        }
        addAssessment(title, companyId, selectedTemplateId);
        onClose();
        setTitle('');
        setSelectedTemplateId(activeTemplates[0]?.id || '');
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Start New Assessment</h2>
                    <button onClick={onClose}><XMarkIcon /></button>
                </header>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Assessment Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g., Q3 2024 Security Audit"
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Assessment Template</label>
                        <select
                            value={selectedTemplateId}
                            onChange={e => setSelectedTemplateId(e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"
                        >
                            {activeTemplates.length > 0 ? (
                                activeTemplates.map(template => (
                                <option key={template.id} value={template.id}>{template.name} (v{template.version})</option>
                            ))
                            ) : (
                                <option value="" disabled>No templates available</option>
                            )}
                        </select>
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md">Cancel</button>
                    <button onClick={handleCreate} disabled={activeTemplates.length === 0} className="px-4 py-2 text-sm bg-[--accent-600] text-white font-semibold rounded-md disabled:opacity-50">Start Assessment</button>
                </footer>
            </div>
        </div>
    );
};

const statusConfig: Record<AssessmentStatus, { color: string; text: string }> = {
    'Not Started': { color: 'bg-slate-400', text: 'text-slate-800' },
    'In Progress': { color: 'bg-amber-400', text: 'text-amber-800' },
    'Completed': { color: 'bg-green-400', text: 'text-green-800' },
};

const AssessmentTagBadge: React.FC<{ tag?: AssessmentTag, isClickable?: boolean }> = ({ tag, isClickable }) => {
    if (!tag) return (
        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 ${isClickable ? 'cursor-pointer hover:ring-2 hover:ring-slate-300 dark:hover:ring-slate-500' : ''}`}>
            No Tag
        </span>
    );
    return (
        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${isClickable ? 'cursor-pointer hover:ring-2' : ''}`} style={{ backgroundColor: `${tag.color}20`, color: tag.color, ['--tw-ring-color' as any]: tag.color }}>
            {tag.name}
        </span>
    );
};

const AssessmentCard: React.FC<{ 
    assessment: AssessmentInstance; 
    onSelect: () => void;
    canManageAssessments: boolean;
}> = ({ assessment, onSelect, canManageAssessments }) => {
    const { updateAssessment } = useAssessments();
    const { assessmentTemplates, assessmentTags, addAssessmentTag } = useSettings();
    const [isEditingTag, setIsEditingTag] = useState(false);

    const template = assessmentTemplates.find(t => t.id === assessment.templateId);
    const status = statusConfig[assessment.status];
    const tag = assessmentTags.find(t => t.id === assessment.tagId);

    const availableTags = useMemo(() => assessmentTags.filter(t => !t.companyId || t.companyId === assessment.companyId), [assessmentTags, assessment.companyId]);

    const handleTagChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val === 'NEW') {
            const name = prompt("Enter new assessment tag name:");
            if (name) {
                if (assessment.companyId) {
                    addAssessmentTag({ name, color: '#3b82f6' }, assessment.companyId);
                }
            }
            setIsEditingTag(false);
        } else {
            const newTagId = val === 'none' ? undefined : val;
            updateAssessment(assessment.id, { tagId: newTagId });
            setIsEditingTag(false);
        }
    };

    const handleArchive = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (window.confirm(assessment.isArchived ? "Unarchive this assessment?" : "Archive this assessment?")) {
            updateAssessment(assessment.id, { isArchived: !assessment.isArchived });
        }
    };

    const handleReopen = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (window.confirm("Reopen this assessment? Status will be set to 'In Progress'.")) {
            updateAssessment(assessment.id, { status: 'In Progress' });
        }
    };

    return (
        <div onClick={onSelect} className={`relative w-full text-left bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 flex flex-col justify-between hover:shadow-xl transition-shadow border border-slate-200 dark:border-slate-700 cursor-pointer ${assessment.isArchived ? 'opacity-60' : ''}`}>
            <div>
                <div className="flex justify-between items-start pr-8">
                    <h3 className={`font-bold text-slate-800 dark:text-slate-100 ${assessment.isArchived ? 'line-through' : ''}`}>{assessment.title}</h3>
                    {assessment.isArchived && <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full dark:bg-amber-900/50 dark:text-amber-200 font-bold uppercase">Archived</span>}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{template?.name} (v{assessment.templateVersion})</p>
                <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${status.color}`}></div>
                        <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{assessment.status}</span>
                    </div>
                    {assessment.status === 'Completed' && typeof assessment.score === 'number' && (
                        <div className="text-right">
                             <span className="text-2xl font-bold text-[--accent-600]">{assessment.score}</span>
                             <span className="text-sm text-slate-500">/100</span>
                        </div>
                    )}
                </div>
                <div className="mt-3">
                     {isEditingTag ? (
                        <select
                            value={assessment.tagId || 'none'}
                            onChange={handleTagChange}
                            onBlur={() => setIsEditingTag(false)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                            className="p-1 text-xs bg-white dark:bg-slate-700 rounded-md border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-1 focus:ring-[--accent-500]"
                        >
                            <option value="none">No Tag</option>
                            {availableTags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            <option value="NEW" className="font-semibold text-[--accent-600] bg-slate-100 dark:bg-slate-800">+ New Tag</option>
                        </select>
                    ) : (
                        <div onClick={(e) => { e.stopPropagation(); setIsEditingTag(true); }}>
                            <AssessmentTagBadge tag={tag} isClickable={true} />
                        </div>
                    )}
                </div>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
                <div>
                    <p>Created: {new Date(assessment.createdAt).toLocaleDateString()}</p>
                    {assessment.completedAt && <p>Completed: {new Date(assessment.completedAt).toLocaleDateString()}</p>}
                </div>
                {canManageAssessments && (
                    <div className="flex space-x-2">
                        {assessment.status === 'Completed' && !assessment.isArchived && (
                            <button onClick={handleReopen} className="p-1 hover:text-green-600 dark:hover:text-green-400" title="Reopen Assessment">
                                <ArrowUturnLeftIcon className="w-4 h-4"/>
                            </button>
                        )}
                        <button onClick={handleArchive} className="p-1 hover:text-amber-600 dark:hover:text-amber-400" title={assessment.isArchived ? "Unarchive" : "Archive"}>
                            <ArchiveBoxIcon className="w-4 h-4"/>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};


export const AssessmentsPage: React.FC<AssessmentsPageProps> = ({ onSelectAssessment }) => {
    const { companies, activeCompanyId, setActiveCompanyId, impersonatedUserId } = useCompany();
    const { assessments } = useAssessments();
    const { assessmentTemplates, assessmentTags } = useSettings();
    const permissions = usePermissions();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [filters, setFilters] = useState({ search: '', status: '', templateId: '', tagId: '' });
    const [showArchived, setShowArchived] = useState(false);


    const companyUsers = useCompany().companyUsers;
    const selectedCompanyId = impersonatedUserId 
        ? companyUsers.find(u => u.id === impersonatedUserId)?.companyId || ''
        : activeCompanyId || '';
    
    const activeTemplates = useMemo(() => assessmentTemplates.filter(t => !t.isArchived), [assessmentTemplates]);
    const availableTags = useMemo(() => assessmentTags.filter(t => !t.companyId || t.companyId === selectedCompanyId), [assessmentTags, selectedCompanyId]);

    // Check if user has permission to manage assessments (for archiving/reopening)
    // Using 'canDeleteAssessments' as a proxy for admin-like management, or checking if they are Service Provider
    const canManageAssessments = permissions.canDeleteAssessments || (!impersonatedUserId);

    const filteredAssessments = useMemo(() => {
        return assessments
            .filter(a => {
                if (a.companyId !== selectedCompanyId) return false;
                
                // Archived Filter
                if (showArchived) {
                    // Show all (maybe limit to only archived? Usually show archived implies showing hidden ones)
                    // Let's make it additive: if showArchived is true, include archived. if false, exclude.
                    // Actually, typical UX is "Show Archived" toggles whether archived items are VISIBLE.
                    // But usually you want to see active items too. 
                    // Let's strictly follow: if showArchived is FALSE, filter out archived.
                    // If TRUE, show everything (or maybe just archived? Let's show everything).
                } else {
                    if (a.isArchived) return false;
                }

                if (filters.search && !a.title.toLowerCase().includes(filters.search.toLowerCase())) {
                    return false;
                }

                if (filters.status && a.status !== filters.status) {
                    return false;
                }
                
                if (filters.templateId && a.templateId !== filters.templateId) {
                    return false;
                }
                
                if (filters.tagId && a.tagId !== filters.tagId) {
                    return false;
                }

                return true;
            })
            .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }, [assessments, selectedCompanyId, filters, showArchived]);

    return (
        <div className="p-8 h-full flex flex-col">
            <CreateAssessmentModal 
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                companyId={selectedCompanyId}
            />

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Assessments</h1>
                <div className="flex items-center space-x-4">
                    {!impersonatedUserId && (
                        <div className="flex items-center space-x-2">
                            <label htmlFor="company-switcher" className="text-sm font-medium text-slate-600 dark:text-slate-300">Client:</label>
                            <select
                                id="company-switcher"
                                value={selectedCompanyId}
                                onChange={e => setActiveCompanyId(e.target.value)}
                                className="p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm font-semibold text-slate-800 dark:text-slate-100"
                            >
                                {companies.map(company => (
                                    <option key={company.id} value={company.id}>{company.name}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    {permissions.canCreateAssessments && (
                        <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center justify-center p-2 bg-[--accent-600] text-white font-semibold rounded-md">
                            <PlusCircleIcon className="w-5 h-5 mr-2"/> Start New Assessment
                        </button>
                    )}
                </div>
            </div>
            
             {/* Filter Bar */}
            <div className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg space-y-3 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <input 
                        type="text" 
                        placeholder="Search by title..." 
                        value={filters.search} 
                        onChange={e => setFilters(f => ({...f, search: e.target.value}))} 
                        className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-200"
                    />
                    <div className="relative">
                        <FunnelIcon className="w-5 h-5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select 
                            value={filters.status} 
                            onChange={e => setFilters(f => ({...f, status: e.target.value as AssessmentStatus | ''}))} 
                            className="w-full p-2 pl-9 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm appearance-none text-slate-800 dark:text-slate-200"
                        >
                            <option value="">All Statuses</option>
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                    <div className="relative">
                        <ClipboardDocumentListIcon className="w-5 h-5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select 
                            value={filters.templateId} 
                            onChange={e => setFilters(f => ({...f, templateId: e.target.value}))} 
                            className="w-full p-2 pl-9 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm appearance-none text-slate-800 dark:text-slate-200"
                        >
                            <option value="">All Templates</option>
                            {activeTemplates.map(t => <option key={t.id} value={t.id}>{t.name} (v{t.version})</option>)}
                        </select>
                    </div>
                    <div className="relative">
                        <TagIcon className="w-5 h-5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select 
                            value={filters.tagId} 
                            onChange={e => setFilters(f => ({...f, tagId: e.target.value}))} 
                            className="w-full p-2 pl-9 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm appearance-none text-slate-800 dark:text-slate-200"
                        >
                            <option value="">All Tags</option>
                            {availableTags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                </div>
                <div className="flex justify-end">
                    <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="rounded text-[--accent-600] focus:ring-[--accent-500]" />
                        <span>Show Archived Assessments</span>
                    </label>
                </div>
            </div>

            <div className="flex-1">
                {filteredAssessments.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredAssessments.map(assessment => (
                            <AssessmentCard 
                                key={assessment.id} 
                                assessment={assessment} 
                                onSelect={() => onSelectAssessment(assessment.id)} 
                                canManageAssessments={canManageAssessments}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full bg-slate-50 dark:bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                        <div className="text-center">
                            <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-300">No assessments match your filters.</h3>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Try adjusting your filters or create a new assessment.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
