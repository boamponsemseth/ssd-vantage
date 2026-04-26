
import React, { useState, useMemo, useEffect } from 'react';
import { useDocuments } from '../hooks/useDocuments';
import { useCompany } from '../hooks/useCompany';
import { useAuth } from '../hooks/useAuth';
import { usePermissions } from '../hooks/useSettings';
import { Document } from '../types';
import { 
    PlusCircleIcon, 
    MagnifyingGlassIcon, 
    TagIcon, 
    DocumentIcon, 
    TrashIcon, 
    FunnelIcon, 
    XMarkIcon,
    PencilIcon,
    FolderIcon,
    LockClosedIcon,
    EyeIcon,
    EyeSlashIcon,
    ArrowDownTrayIcon,
    ArrowsPointingOutIcon
} from './icons/IconComponents';

const UploadDocumentModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    companyId: string;
    onUpload: (doc: Omit<Document, 'id' | 'uploadedAt'>) => void;
    currentUser: any;
}> = ({ isOpen, onClose, companyId, onUpload, currentUser }) => {
    const [title, setTitle] = useState('');
    const [type, setType] = useState<'pdf' | 'doc' | 'image' | 'other'>('pdf');
    const [tags, setTags] = useState('');
    const [isClientFacing, setIsClientFacing] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    // Reset state when opening
    useEffect(() => {
        if (isOpen) {
            setTitle('');
            setType('pdf');
            setTags('');
            setIsClientFacing(false);
            setSelectedFile(null);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            // Auto-fill title if empty
            if (!title) {
                setTitle(file.name.split('.')[0]);
            }
            // Auto-detect type
            if (file.type.includes('pdf')) setType('pdf');
            else if (file.type.includes('image')) setType('image');
            else if (file.type.includes('word') || file.name.endsWith('.doc') || file.name.endsWith('.docx')) setType('doc');
            else setType('other');
        }
    };

    const handleUpload = () => {
        if (!title.trim()) return alert("Title is required");
        
        const tagList = tags.split(',').map(t => t.trim()).filter(Boolean);
        
        // Generate a blob URL for the selected file to simulate a real upload URL
        const mockUrl = selectedFile ? URL.createObjectURL(selectedFile) : '#';

        onUpload({
            title,
            type,
            companyId,
            uploadedBy: currentUser.id,
            url: mockUrl,
            tags: tagList,
            isClientFacing
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Upload Document</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"><XMarkIcon /></button>
                </header>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Select File</label>
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <PlusCircleIcon className="w-8 h-8 text-slate-400 mb-2" />
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    {selectedFile ? <span className="font-semibold text-[--accent-600]">{selectedFile.name}</span> : "Click to upload"}
                                </p>
                            </div>
                            <input type="file" className="hidden" onChange={handleFileChange} />
                        </label>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Title</label>
                        <input 
                            type="text" 
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                            placeholder="e.g., Q3 Financial Report"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Type</label>
                            <select 
                                value={type}
                                onChange={e => setType(e.target.value as any)}
                                className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100"
                            >
                                <option value="pdf">PDF</option>
                                <option value="doc">Word</option>
                                <option value="image">Image</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className="flex items-center pt-6">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    checked={isClientFacing} 
                                    onChange={(e) => setIsClientFacing(e.target.checked)}
                                    className="rounded text-[--accent-600] focus:ring-[--accent-500]"
                                />
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Client Facing</span>
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Tags (comma separated)</label>
                        <input 
                            type="text" 
                            value={tags}
                            onChange={e => setTags(e.target.value)}
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                            placeholder="finance, q3, report"
                        />
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">Cancel</button>
                    <button onClick={handleUpload} className="px-4 py-2 text-sm font-semibold bg-[--accent-600] text-white rounded-md hover:bg-[--accent-700]">Upload</button>
                </footer>
            </div>
        </div>
    );
};

const TagEditorModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    doc: Document | null;
    onSave: (id: string, tags: string[]) => void;
}> = ({ isOpen, onClose, doc, onSave }) => {
    const [tags, setTags] = useState('');

    React.useEffect(() => {
        if (doc) setTags(doc.tags.join(', '));
    }, [doc]);

    if (!isOpen || !doc) return null;

    const handleSave = () => {
        const tagList = tags.split(',').map(t => t.trim()).filter(Boolean);
        onSave(doc.id, tagList);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Edit Tags</h2>
                    <button onClick={onClose}><XMarkIcon /></button>
                </header>
                <div className="p-6">
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Tags (comma separated)</label>
                    <input 
                        type="text" 
                        value={tags}
                        onChange={e => setTags(e.target.value)}
                        className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                        autoFocus
                    />
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-[--accent-600] text-white rounded-md hover:bg-[--accent-700]">Save</button>
                </footer>
            </div>
        </div>
    );
};

const DocumentPreviewModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    doc: Document | null;
}> = ({ isOpen, onClose, doc }) => {
    if (!isOpen || !doc) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-[60] flex items-center justify-center p-4 animate-fadeIn" onClick={onClose}>
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                    <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${doc.type === 'pdf' ? 'bg-red-100 text-red-600' : doc.type === 'image' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                            <DocumentIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{doc.title}</h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(doc.uploadedAt).toLocaleDateString()} &bull; {doc.type.toUpperCase()}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        {doc.url !== '#' && (
                            <a 
                                href={doc.url} 
                                download={doc.title} 
                                className="flex items-center px-3 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                <ArrowDownTrayIcon className="w-4 h-4 mr-1.5" /> Download
                            </a>
                        )}
                        <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>
                </header>
                <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-4 flex items-center justify-center overflow-auto">
                    {doc.type === 'pdf' ? (
                        <iframe 
                            src={doc.url} 
                            className="w-full h-full rounded-lg shadow-lg border border-slate-200 dark:border-slate-800 bg-white" 
                            title="PDF Preview"
                        />
                    ) : doc.type === 'image' ? (
                        <img 
                            src={doc.url} 
                            alt={doc.title} 
                            className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                        />
                    ) : (
                        <div className="text-center p-12 bg-white dark:bg-slate-800 rounded-xl shadow border border-slate-200 dark:border-slate-700 max-w-lg">
                            <div className="mx-auto w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                                <DocumentIcon className="w-8 h-8 text-slate-400" />
                            </div>
                            <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">Preview not available</h3>
                            <p className="text-slate-500 dark:text-slate-400 mb-6">
                                This file type ({doc.type}) cannot be previewed directly in the browser. Please download the file to view it.
                            </p>
                            {doc.url !== '#' && (
                                <a 
                                    href={doc.url} 
                                    download={doc.title} 
                                    className="inline-flex items-center px-4 py-2 bg-[--accent-600] text-white font-semibold rounded-md hover:bg-[--accent-700] transition-colors"
                                >
                                    <ArrowDownTrayIcon className="w-5 h-5 mr-2" /> Download File
                                </a>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const DocumentsPage: React.FC = () => {
    const { documents, addDocument, deleteDocument, updateDocument } = useDocuments();
    const { companies, activeCompanyId, setActiveCompanyId, impersonatedUserId, companyUsers } = useCompany();
    const { user } = useAuth();
    const permissions = usePermissions();

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTag, setSelectedTag] = useState('');
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [tagEditDoc, setTagEditDoc] = useState<Document | null>(null);
    const [previewDoc, setPreviewDoc] = useState<Document | null>(null);

    // If user is SP (not impersonating), they can switch companies.
    // If impersonating or client, company is fixed.
    const isServiceProvider = !impersonatedUserId && user?.role === 'Service Provider';
    const isClientUser = !!impersonatedUserId || user?.role === 'Client';
    
    // Use activeCompanyId if set, otherwise first company if SP, or user's company if Client
    const currentCompanyId = isServiceProvider ? (activeCompanyId || companies[0]?.id) : (user?.companyId || '');

    // Ensure activeCompanyId is synced if needed
    React.useEffect(() => {
        if (isServiceProvider && !activeCompanyId && companies.length > 0) {
            setActiveCompanyId(companies[0].id);
        }
    }, [isServiceProvider, activeCompanyId, companies, setActiveCompanyId]);

    const allTags = useMemo(() => {
        const tags = new Set<string>();
        documents.filter(d => d.companyId === currentCompanyId).forEach(d => d.tags.forEach(t => tags.add(t)));
        return Array.from(tags).sort();
    }, [documents, currentCompanyId]);

    const filteredDocuments = useMemo(() => {
        return documents.filter(doc => {
            if (doc.companyId !== currentCompanyId) return false;
            
            // Visibility Check
            if (isClientUser && !doc.isClientFacing) return false;

            if (searchTerm && !doc.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
            if (selectedTag && !doc.tags.includes(selectedTag)) return false;
            return true;
        }).sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    }, [documents, currentCompanyId, searchTerm, selectedTag, isClientUser]);

    const handleUpdateTags = (id: string, tags: string[]) => {
        updateDocument(id, { tags });
    };

    const handleToggleVisibility = (doc: Document) => {
        updateDocument(doc.id, { isClientFacing: !doc.isClientFacing });
    };

    const getUserName = (userId: string) => {
        const u = companyUsers.find(cu => cu.id === userId);
        if (u) return u.name;
        if (userId === user?.id) return user.name;
        return 'Unknown User';
    }

    return (
        <div className="p-8 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Documents</h1>
                <div className="flex items-center space-x-4">
                    {isServiceProvider && (
                        <div className="flex items-center space-x-2">
                            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Client:</label>
                            <select
                                value={currentCompanyId || ''}
                                onChange={e => setActiveCompanyId(e.target.value)}
                                className="p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                            >
                                {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                    )}
                    {permissions.canManageDocuments && (
                        <button onClick={() => setIsUploadModalOpen(true)} className="flex items-center px-4 py-2 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700] shadow-sm transition-colors">
                            <PlusCircleIcon className="w-5 h-5 mr-2" /> Upload Document
                        </button>
                    )}
                </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-4 p-4 bg-slate-100 dark:bg-slate-800/50 rounded-lg mb-6">
                <div className="relative flex-1 min-w-[200px]">
                    <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                        type="text" 
                        placeholder="Search documents..." 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[--accent-500] dark:text-slate-100"
                    />
                </div>
                <div className="relative min-w-[200px]">
                    <FunnelIcon className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select 
                        value={selectedTag}
                        onChange={e => setSelectedTag(e.target.value)}
                        className="w-full pl-10 p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[--accent-500] dark:text-slate-100 appearance-none"
                    >
                        <option value="">All Tags</option>
                        {allTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
                    </select>
                </div>
            </div>

            {/* Document Grid */}
            <div className="flex-1 overflow-y-auto">
                {filteredDocuments.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredDocuments.map(doc => (
                            <div key={doc.id} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 p-4 flex flex-col hover:shadow-md transition-shadow group">
                                <div className="flex items-start justify-between mb-3">
                                    <div 
                                        className={`p-3 rounded-lg cursor-pointer transition-transform hover:scale-105 relative ${doc.type === 'pdf' ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' : doc.type === 'doc' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' : doc.type === 'image' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'}`}
                                        onClick={() => setPreviewDoc(doc)}
                                        title="Click to Preview"
                                    >
                                        <DocumentIcon className="w-6 h-6" />
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/10 dark:bg-white/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ArrowsPointingOutIcon className="w-4 h-4 text-slate-800 dark:text-white" />
                                        </div>
                                    </div>
                                    <div className="flex space-x-1">
                                        {isServiceProvider && (
                                            <button 
                                                onClick={() => handleToggleVisibility(doc)} 
                                                className={`p-1.5 rounded-md ${doc.isClientFacing ? 'text-green-600 hover:text-green-700 dark:text-green-400' : 'text-slate-400 hover:text-slate-600'}`}
                                                title={doc.isClientFacing ? "Visible to Client (Click to hide)" : "Internal Only (Click to share)"}
                                            >
                                                {doc.isClientFacing ? <EyeIcon className="w-4 h-4" /> : <EyeSlashIcon className="w-4 h-4" />}
                                            </button>
                                        )}
                                        {permissions.canManageDocuments && (
                                            <>
                                                <button onClick={() => setTagEditDoc(doc)} className="p-1.5 text-slate-400 hover:text-[--accent-600] rounded-md" title="Edit Tags"><PencilIcon className="w-4 h-4" /></button>
                                                <button onClick={() => { if(window.confirm('Delete document?')) deleteDocument(doc.id) }} className="p-1.5 text-slate-400 hover:text-red-600 rounded-md" title="Delete"><TrashIcon className="w-4 h-4" /></button>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h3 
                                            className="font-bold text-slate-800 dark:text-slate-100 truncate flex-1 cursor-pointer hover:text-[--accent-600] transition-colors" 
                                            title="Click to Preview"
                                            onClick={() => setPreviewDoc(doc)}
                                        >
                                            {doc.title}
                                        </h3>
                                        {!isClientUser && (
                                            <span className={`ml-2 px-1.5 py-0.5 text-[10px] font-bold uppercase rounded-sm ${doc.isClientFacing ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'}`}>
                                                {doc.isClientFacing ? 'Client' : 'Private'}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Uploaded by {getUserName(doc.uploadedBy)}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(doc.uploadedAt).toLocaleDateString()}</p>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-1">
                                    {doc.tags.length > 0 ? doc.tags.map(tag => (
                                        <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                                            <TagIcon className="w-3 h-3 mr-1 opacity-50" />
                                            {tag}
                                        </span>
                                    )) : (
                                        <span className="text-xs text-slate-400 italic">No tags</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                        <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-400 mb-3">
                            <FolderIcon className="w-8 h-8" />
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 font-medium">No documents found.</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload a document or adjust your filters.</p>
                    </div>
                )}
            </div>

            <UploadDocumentModal 
                isOpen={isUploadModalOpen} 
                onClose={() => setIsUploadModalOpen(false)} 
                companyId={currentCompanyId} 
                onUpload={addDocument}
                currentUser={user}
            />

            <TagEditorModal 
                isOpen={!!tagEditDoc}
                onClose={() => setTagEditDoc(null)}
                doc={tagEditDoc}
                onSave={handleUpdateTags}
            />

            <DocumentPreviewModal
                isOpen={!!previewDoc}
                onClose={() => setPreviewDoc(null)}
                doc={previewDoc}
            />
        </div>
    );
};
