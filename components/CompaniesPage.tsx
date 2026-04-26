
import React, { useState, useMemo, useEffect } from 'react';
import { useCompany } from '../hooks/useCompany';
import { Company, CompanyUser, Page, PermissionMatrix, AuthMethod, PasswordPolicy } from '../types';
// FIX: Added missing MagnifyingGlassIcon and BuildingOfficeIcon imports
import { PlusCircleIcon, ChevronRightIcon, PencilIcon, TrashIcon, UserPlusIcon, EyeIcon, LockClosedIcon, XMarkIcon, EyeSlashIcon, PhotoIcon, CloudArrowUpIcon, ArchiveBoxIcon, ArrowUturnLeftIcon, ShieldExclamationIcon, CheckCircleIcon, TagIcon, FlagIcon, LightBulbIcon, InformationCircleIcon, MagnifyingGlassIcon, BuildingOfficeIcon } from './icons/IconComponents';
import { useSettings, usePermissions } from '../hooks/useSettings';

// --- HELPER: Password Validator ---
const validatePassword = (password: string, policy: PasswordPolicy): string | null => {
    if (password.length < policy.minLength) {
        return `Password must be at least ${policy.minLength} characters long.`;
    }
    if (!policy.allowSpaces && /\s/.test(password)) {
        return `Password cannot contain spaces.`;
    }
    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
        return `Password must contain at least one uppercase letter.`;
    }
    if (policy.requireNumbers && !/[0-9]/.test(password)) {
        return `Password must contain at least one number.`;
    }
    if (policy.requireSpecialChars && !/[^A-Za-z0-9\s]/.test(password)) {
        return `Password must contain at least one special character.`;
    }
    return null;
};

// --- HELPER: Company Option Editor ---
const CompanyOptionList: React.FC<{
    title: string;
    items: any[];
    onAdd: (name: string, color?: string) => void;
    onDelete: (id: string) => void;
    hasColor?: boolean;
}> = ({ title, items, onAdd, onDelete, hasColor }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newName, setNewName] = useState('');
    const [newColor, setNewColor] = useState('#3b82f6');

    const handleAdd = () => {
        if (newName.trim()) {
            onAdd(newName, hasColor ? newColor : undefined);
            setNewName('');
            setIsAdding(false);
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
                <button onClick={() => setIsAdding(true)} className="text-[--accent-600] hover:text-[--accent-700] dark:text-[--accent-400]">
                    <PlusCircleIcon className="w-5 h-5" />
                </button>
            </div>
            {isAdding && (
                <div className="mb-3 p-2 bg-slate-50 dark:bg-slate-700/50 rounded-md border border-slate-200 dark:border-slate-600 flex items-center gap-2">
                    <input 
                        type="text" 
                        value={newName} 
                        onChange={e => setNewName(e.target.value)} 
                        placeholder="Name" 
                        className="flex-1 p-1 text-sm rounded border-gray-300 dark:bg-slate-700 dark:border-slate-500 text-slate-800 dark:text-slate-100"
                        autoFocus
                    />
                    {hasColor && <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} className="h-8 w-8 p-0 border-0 rounded cursor-pointer" />}
                    <button onClick={handleAdd} className="text-green-600 hover:text-green-700"><CheckCircleIcon className="w-5 h-5" /></button>
                    <button onClick={() => setIsAdding(false)} className="text-red-500 hover:text-red-600"><XMarkIcon className="w-5 h-5" /></button>
                </div>
            )}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {items.length === 0 && <p className="text-xs text-slate-400 italic">No custom {title.toLowerCase()} defined.</p>}
                {items.map(item => (
                    <div key={item.id} className="flex justify-between items-center p-2 bg-slate-50 dark:bg-slate-700/30 rounded text-sm group">
                        <div className="flex items-center space-x-2">
                            {hasColor && <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>}
                            <span className="text-slate-700 dark:text-slate-200">{item.name}</span>
                        </div>
                        <button onClick={() => onDelete(item.id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const CompanyEditor: React.FC<{
    company: Company | null;
    onSave: (data: Company | Omit<Company, 'id'>) => void;
    onCancel: () => void;
}> = ({ company, onSave, onCancel }) => {
    const { industries, currencies } = useSettings();
    const [name, setName] = useState(company?.name || '');
    const [industryId, setIndustryId] = useState(company?.industryId || '');
    const [logoUrl, setLogoUrl] = useState(company?.logoUrl || '');
    const [currencySymbol, setCurrencySymbol] = useState(company?.currencySymbol || '$');
    const [isTestCompany, setIsTestCompany] = useState(company?.isTestCompany || false);

    useEffect(() => {
        if (company) {
            setName(company.name);
            setIndustryId(company.industryId);
            setLogoUrl(company.logoUrl);
            setCurrencySymbol(company.currencySymbol);
            setIsTestCompany(company.isTestCompany || false);
        } else {
            setName('');
            setIndustryId(industries[0]?.id || '');
            setLogoUrl('');
            setCurrencySymbol(currencies[0]?.symbol || '$');
            setIsTestCompany(false);
        }
    }, [company, industries, currencies]);

    const handleSave = () => {
        if (!name.trim()) return alert('Company name is required.');
        onSave({ ...company, name, industryId, logoUrl, currencySymbol, isTestCompany });
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                 alert("File is too large. Please choose an image under 2MB.");
                 return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Company Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Company Name" className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-50 rounded-md focus:ring-2 focus:ring-[--accent-500] outline-none"/>
            </div>
             <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Industry</label>
                <select value={industryId} onChange={e => setIndustryId(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-50 rounded-md">
                    {industries.map(industry => (
                        <option key={industry.id} value={industry.id}>{industry.name}</option>
                    ))}
                </select>
            </div>
             
             <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Company Logo</label>
                <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                        {logoUrl ? (
                            <div className="relative group">
                                <div className="h-24 w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-white flex items-center justify-center overflow-hidden">
                                    <img src={logoUrl} alt="Company Logo" className="max-h-full max-w-full object-contain" />
                                </div>
                                <button onClick={() => setLogoUrl('')} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600">
                                    <XMarkIcon className="w-3 h-3" />
                                </button>
                            </div>
                        ) : (
                            <div className="h-24 w-24 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center bg-slate-50 dark:bg-slate-700/50 text-slate-400">
                                <PhotoIcon className="w-8 h-8" />
                            </div>
                        )}
                    </div>
                    <div className="flex-1 pt-2">
                        <label className="cursor-pointer inline-flex items-center px-4 py-2 border border-slate-300 dark:border-slate-600 shadow-sm text-sm font-medium rounded-md text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">
                            <CloudArrowUpIcon className="w-4 h-4 mr-2" />
                            Upload Logo
                            <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                        </label>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">PNG or JPG, max 2MB.</p>
                    </div>
                </div>
            </div>

            <div className="pt-2">
                <label className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input type="checkbox" checked={isTestCompany} onChange={(e) => setIsTestCompany(e.target.checked)} className="h-4 w-4 rounded text-[--accent-600] focus:ring-[--accent-500]" />
                    <span>Mark as Test Company (Exclude from Benchmarks)</span>
                </label>
            </div>

            <div className="flex justify-end space-x-2 pt-4 border-t dark:border-slate-700">
                <button onClick={onCancel} className="px-3 py-1.5 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold">Cancel</button>
                <button onClick={handleSave} className="px-3 py-1.5 rounded-md bg-[--accent-600] text-white hover:bg-[--accent-700] font-semibold shadow-sm">Save Company</button>
            </div>
        </div>
    );
};

const UserEditorModal: React.FC<{
    isOpen: boolean;
    user: CompanyUser | null;
    companyId: string;
    onSave: (data: CompanyUser | Omit<CompanyUser, 'id'>) => void;
    onCancel: () => void;
    onDelete?: (id: string) => void;
}> = ({ isOpen, user, companyId, onSave, onCancel, onDelete }) => {
    const { roles } = useSettings();
    const { unlockCompanyUser } = useCompany();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [department, setDepartment] = useState('');
    const [roleId, setRoleId] = useState('');
    const [authMethod, setAuthMethod] = useState<AuthMethod>('Local');
    const [isMfaEnabled, setIsMfaEnabled] = useState(true);

    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
            setDepartment(user.department || '');
            setRoleId(user.roleId);
            setAuthMethod(user.authMethod || 'Local');
            setIsMfaEnabled(user.isMfaEnabled !== false);
        } else {
            setName('');
            setEmail('');
            setDepartment('');
            setRoleId(roles.find(r => r.name === 'Viewer')?.id || '');
            setAuthMethod('Local');
            setIsMfaEnabled(true);
        }
    }, [user, roles, isOpen]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!name.trim() || !email.trim()) return alert('Name and email are required.');
        onSave({ 
            ...user, 
            name, 
            email, 
            department, 
            roleId, 
            companyId,
            authMethod,
            isMfaEnabled
        });
    };

    const isLocked = !!(user?.lockoutUntil && new Date(user.lockoutUntil) > new Date());

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[60] flex items-center justify-center p-4" onClick={onCancel}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 rounded-t-xl">
                    <div className="flex items-center space-x-2">
                        <div className="p-2 bg-[--accent-100] text-[--accent-600] rounded-lg">
                            <UserPlusIcon className="w-5 h-5" />
                        </div>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{user ? 'Edit Client User' : 'Add Client User'}</h2>
                    </div>
                    <button onClick={onCancel} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                </header>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* PRODUCTION SECURITY ALERT */}
                    {!user && (
                        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-4 rounded-lg flex items-start space-x-3">
                            <ShieldExclamationIcon className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200 uppercase tracking-tight">Security Provisioning Required</h4>
                                <p className="text-xs text-amber-800 dark:text-amber-300 mt-1 leading-relaxed">
                                    Creating this profile here adds the user to the <strong>Client Database</strong>. To enable them to log in:
                                </p>
                                <ol className="text-xs text-amber-800 dark:text-amber-300 mt-2 list-decimal list-inside space-y-1 ml-1 font-medium">
                                    <li>Go to your <strong>Firebase Console {'>'} Authentication</strong>.</li>
                                    <li>Click <strong>Add User</strong> and enter the email: <code className="bg-amber-100 dark:bg-amber-900/50 px-1 rounded">{email || '(Enter email below)'}</code>.</li>
                                    <li>Set a temporary password. The user will be linked automatically via their email address.</li>
                                </ol>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <section className="space-y-4">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Profile Details</h3>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[--accent-500] outline-none"/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Email Address</label>
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[--accent-500] outline-none"/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Department</label>
                                <input type="text" value={department} onChange={e => setDepartment(e.target.value)} placeholder="e.g. Finance, Operations" className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[--accent-500] outline-none"/>
                            </div>
                        </section>

                        <section className="space-y-4">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Access & Security</h3>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Assigned Role</label>
                                <select value={roleId} onChange={e => setRoleId(e.target.value)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[--accent-500] outline-none">
                                    {roles.filter(r => r.id.startsWith('role-') && !r.id.startsWith('role-sp-')).map(role => (
                                        <option key={role.id} value={role.id}>{role.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Authentication Method</label>
                                <select value={authMethod} onChange={e => setAuthMethod(e.target.value as AuthMethod)} className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100">
                                    <option value="Local">Local (Email/Password)</option>
                                    <option value="SSO">SSO (Google/Microsoft)</option>
                                </select>
                            </div>
                            <div className="pt-2">
                                <label className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
                                    <div className="flex items-center space-x-2">
                                        <LockClosedIcon className="w-4 h-4 text-slate-400" />
                                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Enforce MFA</span>
                                    </div>
                                    <input type="checkbox" checked={isMfaEnabled} onChange={e => setIsMfaEnabled(e.target.checked)} className="rounded text-[--accent-600] focus:ring-[--accent-500]" />
                                </label>
                            </div>
                            {isLocked && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center justify-between">
                                    <div className="flex items-center text-red-700 dark:text-red-400">
                                        <ShieldExclamationIcon className="w-5 h-5 mr-2" />
                                        <span className="text-xs font-bold uppercase tracking-tight">Account Locked</span>
                                    </div>
                                    <button onClick={() => unlockCompanyUser(user!.id)} className="px-3 py-1 bg-white dark:bg-slate-800 text-[10px] font-black uppercase rounded border border-red-200 dark:border-red-900/50 hover:bg-red-50">Unlock</button>
                                </div>
                            )}
                        </section>
                    </div>
                </div>

                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center border-t border-slate-200 dark:border-slate-700">
                    <div>
                        {user && onDelete && (
                            <button onClick={() => onDelete(user.id)} className="text-sm text-red-600 hover:text-red-800 font-bold flex items-center">
                                <TrashIcon className="w-4 h-4 mr-1.5" /> Delete Profile
                            </button>
                        )}
                    </div>
                    <div className="flex space-x-2">
                        <button onClick={onCancel} className="px-5 py-2 text-xs font-black uppercase text-slate-500 hover:text-slate-800">Cancel</button>
                        <button onClick={handleSave} className="px-8 py-2 bg-[--accent-600] text-white text-xs font-black uppercase rounded-lg shadow-lg shadow-[--accent-600]/20 hover:bg-[--accent-700]">Save User Profile</button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

interface CompaniesPageProps {
  setCurrentPage: (page: Page) => void;
}

export const CompaniesPage: React.FC<CompaniesPageProps> = ({ setCurrentPage }) => {
    const { companies, companyUsers, addCompany, updateCompany, deleteCompany, addCompanyUser, updateCompanyUser, deleteCompanyUser, setImpersonatedUserId } = useCompany();
    const settings = useSettings();
    const { industries, roles } = settings;
    const permissions = usePermissions();
    const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(companies[0]?.id || null);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'profile' | 'users' | 'config'>('profile');
    const [editingState, setEditingState] = useState<{ type: 'company' | 'user'; id: string | 'new' } | null>(null);
    const [showArchived, setShowArchived] = useState(false);

    const filteredCompanies = useMemo(() =>
        companies.filter(c => 
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (showArchived ? true : !c.isArchived)
        )
    , [companies, searchTerm, showArchived]);

    const selectedCompany = useMemo(() =>
        companies.find(c => c.id === selectedCompanyId)
    , [companies, selectedCompanyId]);

    const usersForSelectedCompany = useMemo(() =>
        companyUsers.filter(u => u.companyId === selectedCompanyId)
    , [companyUsers, selectedCompanyId]);
    
    const handleSaveCompany = (data: Company | Omit<Company, 'id'>) => {
        if ('id' in data) {
            updateCompany(data.id, data);
        } else {
            addCompany(data);
        }
        setEditingState(null);
    };

    const handleSaveUser = (data: CompanyUser | Omit<CompanyUser, 'id'>) => {
        if ('id' in data) {
            updateCompanyUser(data.id, data);
        } else {
            addCompanyUser(data);
        }
        setEditingState(null);
    }

    const handleDeleteUser = (id: string) => {
        deleteCompanyUser(id);
        setEditingState(null);
    }

    const handleViewAs = (user: CompanyUser) => {
        if(window.confirm(`Are you sure you want to view the application as ${user.name}?`)) {
            setImpersonatedUserId(user.id);
            setCurrentPage(Page.HOME);
        }
    };

    const handleArchiveCompany = (company: Company) => {
        const action = company.isArchived ? 'restore' : 'archive';
        if(window.confirm(`Are you sure you want to ${action} ${company.name}?`)) {
            updateCompany(company.id, { isArchived: !company.isArchived });
        }
    };

    const handleDeleteCompany = (company: Company) => {
        deleteCompany(company.id);
        if (selectedCompanyId === company.id) {
            setSelectedCompanyId(null);
        }
    };
    
    return (
        <div className="h-full flex">
            {/* Left Pane: Company List */}
            <aside className="w-80 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col">
                <div className="p-4 border-b border-slate-200 dark:border-slate-700">
                    <div className="relative">
                        <MagnifyingGlassIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input type="text" placeholder="Search companies..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-3 py-2 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-slate-50 rounded-md focus:outline-none text-sm"/>
                    </div>
                </div>
                <nav className="flex-1 overflow-y-auto">
                    {filteredCompanies.map(company => {
                        const industry = industries.find(i => i.id === company.industryId);
                        return (
                            <a key={company.id} href="#" onClick={e => { e.preventDefault(); setSelectedCompanyId(company.id); }}
                               className={`flex justify-between items-center p-4 border-l-4 transition-colors ${selectedCompanyId === company.id ? 'border-[--accent-500] bg-slate-50 dark:bg-slate-700/50' : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}>
                               <div className="flex items-center space-x-3 overflow-hidden">
                                   <div className="flex-shrink-0 relative">
                                       {company.logoUrl ? (
                                           <img src={company.logoUrl} alt="" className={`w-10 h-10 object-contain bg-white rounded border border-slate-200 dark:border-slate-600 ${company.isArchived ? 'opacity-50 grayscale' : ''}`} />
                                       ) : (
                                           <div className={`w-10 h-10 bg-slate-200 dark:bg-slate-600 rounded flex items-center justify-center text-slate-500 dark:text-slate-300 font-bold text-lg ${company.isArchived ? 'opacity-50' : ''}`}>
                                               {company.name.charAt(0).toUpperCase()}
                                           </div>
                                       )}
                                   </div>
                                   <div className="min-w-0 text-left">
                                       <div className="flex items-center space-x-2">
                                            <p className={`font-semibold truncate text-sm ${company.isArchived ? 'text-slate-500 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'}`}>{company.name}</p>
                                       </div>
                                       <p className="text-[10px] font-bold text-slate-400 dark:text-slate-50 truncate uppercase tracking-wider">{industry?.name || 'No Industry'}</p>
                                   </div>
                               </div>
                               {selectedCompanyId === company.id && <ChevronRightIcon className="w-5 h-5 text-[--accent-500] flex-shrink-0 ml-2" />}
                            </a>
                        )
                    })}
                </nav>
                 {permissions.canManageCompanies && (
                    <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
                        <label className="flex items-center space-x-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest cursor-pointer">
                            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="rounded text-[--accent-600] focus:ring-[--accent-500]" />
                            <span>Show Archived</span>
                        </label>
                        <button onClick={() => { setSelectedCompanyId(null); setEditingState({ type: 'company', id: 'new' }); }} className="w-full flex items-center justify-center py-2 bg-slate-800 dark:bg-slate-700 text-white text-xs font-black uppercase tracking-widest rounded-lg hover:bg-slate-700 dark:hover:bg-slate-600 shadow-md">
                            <PlusCircleIcon className="w-4 h-4 mr-2"/> Add Company
                        </button>
                    </div>
                )}
            </aside>
            
            {/* Right Pane: Company Details */}
            <main className="flex-1 p-10 overflow-y-auto bg-slate-50 dark:bg-slate-950">
                {selectedCompany ? (
                    <div className="max-w-6xl mx-auto">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center space-x-6">
                                 <div className={`h-20 w-20 bg-white rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden ${selectedCompany.isArchived ? 'opacity-50 grayscale' : ''}`}>
                                    {selectedCompany.logoUrl ? (
                                        <img src={selectedCompany.logoUrl} alt={selectedCompany.name} className="max-h-full max-w-full object-contain" />
                                    ) : (
                                        <BuildingOfficeIcon className="w-10 h-10 text-slate-300" />
                                    )}
                                </div>
                                <div>
                                    <h1 className={`text-4xl font-black tracking-tight ${selectedCompany.isArchived ? 'text-slate-500 dark:text-slate-500 line-through' : 'text-slate-900 dark:text-white'}`}>{selectedCompany.name}</h1>
                                    <div className="flex items-center space-x-3 mt-2">
                                        {selectedCompany.isTestCompany && <span className="px-2.5 py-0.5 text-[10px] font-black uppercase rounded bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200 border border-purple-200 dark:border-purple-800">Test Company</span>}
                                        {selectedCompany.isArchived && <span className="px-2.5 py-0.5 text-[10px] font-black uppercase rounded bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200 border border-amber-200 dark:border-amber-800">Archived</span>}
                                        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">{industries.find(i => i.id === selectedCompany.industryId)?.name}</span>
                                    </div>
                                </div>
                            </div>
                            {permissions.canManageCompanies && (
                                <div className="flex items-center space-x-4">
                                    <button onClick={() => setEditingState({ type: 'company', id: selectedCompany.id })} className="p-2 text-slate-400 hover:text-[--accent-600] transition-colors"><PencilIcon className="w-6 h-6"/></button>
                                    <button onClick={() => handleArchiveCompany(selectedCompany)} className="p-2 text-slate-400 hover:text-amber-600 transition-colors">
                                        {selectedCompany.isArchived ? <ArrowUturnLeftIcon className="w-6 h-6"/> : <ArchiveBoxIcon className="w-6 h-6"/>}
                                    </button>
                                    <button onClick={() => handleDeleteCompany(selectedCompany)} className="p-2 text-slate-400 hover:text-red-600 transition-colors"><TrashIcon className="w-6 h-6"/></button>
                                </div>
                            )}
                        </div>
                        
                        {/* TABS */}
                        <div className="border-b border-slate-200 dark:border-slate-800 mb-8">
                            <nav className="flex space-x-8">
                                {['profile', 'users', 'config'].map((tab) => (
                                    <button 
                                        key={tab}
                                        onClick={() => setActiveTab(tab as any)} 
                                        className={`pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all border-b-2 ${activeTab === tab ? 'border-[--accent-600] text-[--accent-600]' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        {/* CONTENT */}
                        <div className="animate-fadeIn">
                            {activeTab === 'profile' && (
                                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                                    {editingState?.type === 'company' && editingState.id === selectedCompany.id ? (
                                        <CompanyEditor company={selectedCompany} onSave={handleSaveCompany} onCancel={() => setEditingState(null)} />
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                            <section className="space-y-6">
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Industry Context</p>
                                                    <p className="text-xl font-bold text-slate-800 dark:text-slate-100">{industries.find(i => i.id === selectedCompany.industryId)?.name || 'General Business'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Financial Localization</p>
                                                    <p className="text-xl font-bold text-slate-800 dark:text-slate-100 font-mono">{selectedCompany.currencySymbol} (Local Currency)</p>
                                                </div>
                                            </section>
                                            <section className="space-y-6">
                                                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
                                                    <div className="flex items-center space-x-3 mb-2">
                                                        <InformationCircleIcon className="w-5 h-5 text-[--accent-600]" />
                                                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">System Information</p>
                                                    </div>
                                                    <p className="text-xs text-slate-500 leading-relaxed">
                                                        Created on {new Date(parseInt(selectedCompany.id.split('-')[1])).toLocaleDateString() || 'N/A'}.<br/>
                                                        Active users: {usersForSelectedCompany.length}
                                                    </p>
                                                </div>
                                            </section>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'users' && (
                                <div className="space-y-6">
                                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
                                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                            <h2 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-widest">Authorized Client Users</h2>
                                            {permissions.canManageCompanyUsers && (
                                                <button onClick={() => setEditingState({ type: 'user', id: 'new' })} className="flex items-center space-x-2 text-[--accent-600] font-black text-[10px] uppercase tracking-widest hover:text-[--accent-700]">
                                                    <PlusCircleIcon className="w-4 h-4"/>
                                                    <span>Add User</span>
                                                </button>
                                            )}
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-50 dark:bg-slate-900/50 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                                    <tr>
                                                        <th className="px-6 py-4">User</th>
                                                        <th className="px-6 py-4">Profile Status</th>
                                                        <th className="px-6 py-4 text-right">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                                    {usersForSelectedCompany.map(user => {
                                                        const role = roles.find(r => r.id === user.roleId);
                                                        const isLocked = !!(user.lockoutUntil && new Date(user.lockoutUntil) > new Date());
                                                        
                                                        return (
                                                            <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 group transition-colors">
                                                                <td className="px-6 py-4">
                                                                    <div className="flex items-center space-x-3">
                                                                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-black text-slate-500">
                                                                            {user.name.charAt(0)}
                                                                        </div>
                                                                        <div>
                                                                            <p className="font-bold text-slate-800 dark:text-slate-100">{user.name}</p>
                                                                            <p className="text-xs text-slate-500">{user.email}</p>
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4">
                                                                    <div className="flex flex-col space-y-1">
                                                                        <div className="flex items-center space-x-2">
                                                                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">{role?.name || 'User'}</span>
                                                                            <span className="text-slate-300">•</span>
                                                                            <span className={`text-[10px] font-black uppercase ${user.authMethod === 'SSO' ? 'text-blue-600' : 'text-slate-500'}`}>{user.authMethod || 'Local'}</span>
                                                                        </div>
                                                                        {isLocked ? (
                                                                            <span className="inline-flex items-center text-[10px] font-black text-red-600 uppercase tracking-tighter">
                                                                                <LockClosedIcon className="w-3 h-3 mr-1" /> Locked Out
                                                                            </span>
                                                                        ) : (
                                                                            <span className="text-[10px] font-black text-green-600 uppercase tracking-tighter">Profile Active</span>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 text-right">
                                                                    <div className="flex justify-end space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        {permissions.canImpersonateUsers && <button onClick={() => handleViewAs(user)} className="p-1.5 text-slate-400 hover:text-[--accent-600]" title="View As"><EyeIcon className="w-5 h-5"/></button>}
                                                                        <button onClick={() => setEditingState({ type: 'user', id: user.id })} className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white" title="Edit"><PencilIcon className="w-5 h-5"/></button>
                                                                        <button onClick={() => deleteCompanyUser(user.id)} className="p-1.5 text-slate-400 hover:text-red-500" title="Delete"><TrashIcon className="w-5 h-5"/></button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'config' && (
                                <div className="space-y-8">
                                    <SectionHeader 
                                        title="Local Dictionary" 
                                        description="Customize drop-down options for this specific client. These local overrides are merged with platform defaults." 
                                    />
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        <CompanyOptionList 
                                            title="Local Report Tags"
                                            items={settings.reportTags.filter(t => t.companyId === selectedCompanyId)}
                                            onAdd={(name, color) => settings.addReportTag({ name, color: color || '#3b82f6' }, selectedCompanyId)}
                                            onDelete={settings.deleteReportTag}
                                            hasColor
                                        />
                                        <CompanyOptionList 
                                            title="Milestone Categories"
                                            items={settings.milestoneCategories.filter(c => c.companyId === selectedCompanyId)}
                                            onAdd={(name, color) => settings.addMilestoneCategory({ name, color: color || '#3b82f6' }, selectedCompanyId)}
                                            onDelete={settings.deleteMilestoneCategory}
                                            hasColor
                                        />
                                        <CompanyOptionList 
                                            title="Risk Categories"
                                            items={settings.riskCategories.filter(c => c.companyId === selectedCompanyId)}
                                            onAdd={(name) => settings.addRiskCategory({ name }, selectedCompanyId)}
                                            onDelete={settings.deleteRiskCategory}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal for User Editing */}
                        {editingState?.type === 'user' && (
                            <UserEditorModal
                                isOpen={true}
                                companyId={selectedCompany.id}
                                user={editingState.id === 'new' ? null : usersForSelectedCompany.find(u => u.id === editingState.id) || null}
                                onSave={handleSaveUser}
                                onCancel={() => setEditingState(null)}
                                onDelete={handleDeleteUser}
                            />
                        )}

                    </div>
                ) : editingState?.type === 'company' && editingState.id === 'new' ? (
                     <div className="max-w-2xl mx-auto bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                        <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-6 uppercase tracking-tight">Provision New Company</h2>
                        <CompanyEditor company={null} onSave={handleSaveCompany} onCancel={() => setEditingState(null)} />
                     </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <BuildingOfficeIcon className="w-16 h-16 mb-4 opacity-20" />
                        <p className="font-bold text-sm uppercase tracking-widest">Select a company from the list</p>
                    </div>
                )}
            </main>
        </div>
    );
};

const SectionHeader: React.FC<{ title: string; description: string }> = ({ title, description }) => (
    <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 uppercase tracking-tight">{title}</h2>
        <p className="text-sm text-slate-500 mt-1">{description}</p>
    </div>
);
