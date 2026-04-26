
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useCompany } from '../hooks/useCompany';
import { useReports } from '../hooks/useReports';
import { useSettings } from '../hooks/useSettings';
import { Report, ReportStatusOption, ReportTagOption } from '../types';
import { PlusCircleIcon, XMarkIcon, EllipsisVerticalIcon, CalendarDaysIcon, TagIcon, VantageIcon } from './icons/IconComponents';

interface ReportsPageProps {
    onSelectReport: (reportId: string) => void;
}

const CreateReportModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    companyId: string;
}> = ({ isOpen, onClose, companyId }) => {
    const { addReport } = useReports();
    const { reportTemplates } = useSettings();
    const [title, setTitle] = useState('');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('blank');

    if (!isOpen) return null;

    const handleCreate = () => {
        if (!title.trim()) {
            alert("Report title cannot be empty.");
            return;
        }
        if (!companyId) {
            alert("Please select a client company before creating a report.");
            return;
        }
        // If no company is selected, we should ideally warn the user, though we technically allow it.
        // This can happen if no companies exist yet.
        addReport({ title, companyId }, selectedTemplateId);
        onClose();
        setTitle('');
        setSelectedTemplateId('blank');
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Create New Report</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                </header>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Report Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g., Q3 2024 Performance Review"
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                            autoFocus
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Start with a Template</label>
                        <select
                            value={selectedTemplateId}
                            onChange={e => setSelectedTemplateId(e.target.value)}
                            className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                        >
                            <option value="blank">Blank Report</option>
                            {reportTemplates.filter(t => !t.isArchived).map(template => (
                                <option key={template.id} value={template.id}>{template.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700">Cancel</button>
                    <button onClick={handleCreate} className="px-4 py-2 text-sm bg-[--accent-600] text-white font-semibold rounded-md hover:bg-[--accent-700]">Create Report</button>
                </footer>
            </div>
        </div>
    );
};

const ReportBadge: React.FC<{ option?: ReportStatusOption | ReportTagOption, isClickable?: boolean }> = ({ option, isClickable }) => {
    if (!option) return (
        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 ${isClickable ? 'hover:ring-2 hover:ring-slate-300 dark:hover:ring-slate-500' : ''}`}>
            None
        </span>
    );
    return (
        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${isClickable ? 'hover:ring-2' : ''}`} style={{ backgroundColor: `${option.color}20`, color: option.color, ['--tw-ring-color' as any]: option.color }}>
            {option.name}
        </span>
    );
};

const ReportCard: React.FC<{ report: Report; onSelect: () => void }> = ({ report, onSelect }) => {
    const { updateReport, deleteReport } = useReports();
    const { reportStatuses, reportTags, addReportTag } = useSettings();
    const [isRenaming, setIsRenaming] = useState(false);
    const [title, setTitle] = useState(report.title);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditingStatus, setIsEditingStatus] = useState(false);
    const [isEditingTag, setIsEditingTag] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const status = reportStatuses.find(s => s.id === report.statusId);
    const tag = reportTags.find(t => t.id === report.tagId);

    const availableTags = useMemo(() => reportTags.filter(t => !t.companyId || t.companyId === report.companyId), [reportTags, report.companyId]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleRename = () => {
        if (title.trim() && title !== report.title) {
            updateReport(report.id, { title });
        }
        setIsRenaming(false);
    };

    const handleArchive = () => {
        const archivedStatus = reportStatuses.find(s => s.name.toLowerCase() === 'archived');
        updateReport(report.id, { isArchived: !report.isArchived, statusId: archivedStatus?.id || report.statusId });
        setIsMenuOpen(false);
    }
    
    const handleSetVantage = () => {
        updateReport(report.id, { isVantageReport: true });
        setIsMenuOpen(false);
    };

    const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        updateReport(report.id, { statusId: e.target.value });
        setIsEditingStatus(false);
    };

    const handleTagChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        if (val === 'NEW') {
            const name = prompt("Enter new report tag name:");
            if (name) {
                if (report.companyId) {
                    addReportTag({ name, color: '#3b82f6' }, report.companyId);
                }
            }
            setIsEditingTag(false);
        } else {
            const newTagId = val === 'none' ? undefined : val;
            updateReport(report.id, { tagId: newTagId });
            setIsEditingTag(false);
        }
    };

    return (
        <div className="relative w-full text-left bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 flex flex-col justify-between hover:shadow-xl transition-shadow border border-slate-200 dark:border-slate-700">
             <div className="absolute top-2 right-2" ref={menuRef}>
                <button onClick={() => setIsMenuOpen(p => !p)} className="p-1.5 text-slate-500 dark:text-slate-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700">
                    <EllipsisVerticalIcon className="w-5 h-5" />
                </button>
                {isMenuOpen && (
                    <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-slate-900 rounded-md shadow-lg z-10 border dark:border-slate-700">
                        <button onClick={() => { setIsRenaming(true); setIsMenuOpen(false); }} className="block w-full text-left px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">Rename</button>
                        {!report.isVantageReport && (
                             <button onClick={handleSetVantage} className="block w-full text-left px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">Set as Vantage</button>
                        )}
                        <button onClick={handleArchive} className="block w-full text-left px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">{report.isArchived ? 'Unarchive' : 'Archive'}</button>
                        <button onClick={() => deleteReport(report.id)} className="block w-full text-left px-3 py-1.5 text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800">Delete</button>
                    </div>
                )}
            </div>
            <div>
                <div onClick={onSelect} className="cursor-pointer">
                    <div className="flex-1">
                        {isRenaming ? (
                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                onBlur={handleRename}
                                onKeyDown={e => e.key === 'Enter' && handleRename()}
                                autoFocus
                                className="font-bold text-slate-800 dark:text-slate-100 bg-transparent w-full border-b-2 border-[--accent-500] focus:outline-none"
                            />
                        ) : (
                            <h3 className="font-bold text-slate-800 dark:text-slate-100 pr-8">{report.title}</h3>
                        )}
                    </div>
                </div>
                 <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-2">
                        {isEditingStatus ? (
                            <select
                                value={report.statusId || ''}
                                onChange={handleStatusChange}
                                onBlur={() => setIsEditingStatus(false)}
                                autoFocus
                                className="p-0.5 text-xs bg-white dark:bg-slate-700 rounded-md border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-1 focus:ring-[--accent-500] text-slate-800 dark:text-slate-200"
                            >
                                {reportStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        ) : (
                            <div onClick={() => setIsEditingStatus(true)} className="cursor-pointer">
                                <ReportBadge option={status} isClickable={true} />
                            </div>
                        )}
                        {isEditingTag ? (
                            <select
                                value={report.tagId || 'none'}
                                onChange={handleTagChange}
                                onBlur={() => setIsEditingTag(false)}
                                autoFocus
                                className="p-0.5 text-xs bg-white dark:bg-slate-700 rounded-md border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-1 focus:ring-[--accent-500] text-slate-800 dark:text-slate-200"
                            >
                                <option value="none">No Tag</option>
                                {availableTags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                <option value="NEW" className="font-semibold text-[--accent-600] bg-slate-100 dark:bg-slate-800">+ New Tag</option>
                            </select>
                        ) : (
                             <div onClick={() => setIsEditingTag(true)} className="cursor-pointer">
                                <ReportBadge option={tag} isClickable={true} />
                            </div>
                        )}
                    </div>
                    {report.isVantageReport && (
                        <div title="Vantage Report" className="text-[--accent-600] dark:text-[--accent-400]">
                            <VantageIcon className="w-5 h-5" />
                        </div>
                    )}
                </div>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                <p>By {report.author}</p>
                <p>Last updated: {new Date(report.lastUpdated).toLocaleDateString()}</p>
            </div>
        </div>
    );
};

export const ReportsPage: React.FC<ReportsPageProps> = ({ onSelectReport }) => {
    const { companies, activeCompanyId, setActiveCompanyId, impersonatedUserId, companyUsers } = useCompany();
    const { reports } = useReports();
    const { reportStatuses, reportTags } = useSettings();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [filters, setFilters] = useState({ search: '', statusId: '', tagId: '', startDate: '', endDate: '' });
    const [showArchived, setShowArchived] = useState(false);

    // Ensure activeCompanyId is set if companies exist but none is selected (prevents orphaned reports)
    useEffect(() => {
        if (!impersonatedUserId && !activeCompanyId && companies.length > 0) {
            setActiveCompanyId(companies[0].id);
        }
    }, [activeCompanyId, companies, impersonatedUserId, setActiveCompanyId]);

    const selectedCompanyId = impersonatedUserId 
        ? companyUsers.find(u => u.id === impersonatedUserId)?.companyId || ''
        : activeCompanyId || (companies.length > 0 ? companies[0].id : '');

    const filteredReports = useMemo(() => {
        return reports.filter(r => {
            const reportDate = new Date(r.lastUpdated);
            const startDate = filters.startDate ? new Date(filters.startDate) : null;
            if(startDate) startDate.setHours(0,0,0,0);
            const endDate = filters.endDate ? new Date(filters.endDate) : null;
            if(endDate) endDate.setHours(23,59,59,999);
            
            return r.companyId === selectedCompanyId &&
                (showArchived || !r.isArchived) &&
                (!filters.search || r.title.toLowerCase().includes(filters.search.toLowerCase())) &&
                (!filters.statusId || r.statusId === filters.statusId) &&
                (!filters.tagId || r.tagId === filters.tagId) &&
                (!startDate || reportDate >= startDate) &&
                (!endDate || reportDate <= endDate)
        }).sort((a,b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
    }, [reports, selectedCompanyId, filters, showArchived]);

    const availableTags = useMemo(() => reportTags.filter(t => !t.companyId || t.companyId === selectedCompanyId), [reportTags, selectedCompanyId]);

    return (
        <div className="p-8 h-full flex flex-col">
            <CreateReportModal 
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                companyId={selectedCompanyId}
            />

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Reports</h1>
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
                    <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center justify-center p-2 bg-[--accent-600] text-white font-semibold rounded-md">
                        <PlusCircleIcon className="w-5 h-5 mr-2"/> Create Report
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg space-y-3 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input type="text" placeholder="Search by name..." value={filters.search} onChange={e => setFilters(f => ({...f, search: e.target.value}))} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"/>
                    <select value={filters.statusId} onChange={e => setFilters(f => ({...f, statusId: e.target.value}))} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[--accent-500]">
                        <option value="">All Statuses</option>
                        {reportStatuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <select value={filters.tagId} onChange={e => setFilters(f => ({...f, tagId: e.target.value}))} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[--accent-500]">
                        <option value="">All Tags</option>
                        {availableTags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                     <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                        <CalendarDaysIcon className="w-5 h-5 flex-shrink-0" />
                        <input type="date" value={filters.startDate} onChange={e => setFilters(f => ({...f, startDate: e.target.value}))} className="w-full p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 dark:[color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-[--accent-500]"/>
                        <span>-</span>
                        <input type="date" value={filters.endDate} onChange={e => setFilters(f => ({...f, endDate: e.target.value}))} className="w-full p-1.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 dark:[color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-[--accent-500]"/>
                    </div>
                </div>
                 <div className="flex items-center justify-end">
                    <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} className="h-4 w-4 rounded text-[--accent-600] focus:ring-[--accent-500]"/>
                        <span>Show Archived</span>
                    </label>
                </div>
            </div>

            <div className="flex-1">
                {filteredReports.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredReports.map(report => (
                            <ReportCard key={report.id} report={report} onSelect={() => onSelectReport(report.id)} />
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full bg-slate-50 dark:bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                        <div className="text-center">
                            <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-300">No reports match your filters.</h3>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Try adjusting your search or filter criteria.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
