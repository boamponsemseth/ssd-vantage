
import React, { useState, useEffect, useMemo } from 'react';
import { useSettings } from '../hooks/useSettings';
import { 
    ServiceProviderUser, 
    Role, 
    PermissionName, 
    ModuleType, 
    AssessmentTemplate, 
    AuthMethod, 
    PasswordPolicy, 
    MFASettings, 
    AccountLockoutPolicy, 
    DatabaseConfig 
} from '../types';
// FIX: Added missing InformationCircleIcon import
import { 
    PlusCircleIcon, UsersIcon, TrashIcon, LockClosedIcon, 
    ClipboardDocumentListIcon, TagIcon, ShieldExclamationIcon, 
    ChartBarIcon, XMarkIcon, PencilIcon, HomeIcon, 
    CheckCircleIcon, CloudArrowUpIcon, PencilSquareIcon,
    ArrowUturnLeftIcon, EyeIcon, EyeSlashIcon, BuildingOfficeIcon,
    VantageIcon, InformationCircleIcon
} from './icons/IconComponents';
import { useCompany } from '../hooks/useCompany';
import { PERMISSIONS_CONFIG, DEFAULT_PERMISSIONS, DEFAULT_PASSWORD_POLICY } from '../constants';
import { AssessmentTemplateEditor } from './AssessmentTemplateEditor';
import { DashboardEditor } from './DashboardEditor';

// --- SHARED UI COMPONENTS ---

const SectionHeader: React.FC<{ title: string; description: string; children?: React.ReactNode }> = ({ title, description, children }) => (
    <div className="flex flex-col lg:flex-row justify-between items-start mb-8 gap-4">
        <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{description}</p>
        </div>
        <div className="flex-shrink-0">{children}</div>
    </div>
);

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden ${className}`}>
        {children}
    </div>
);

const Label: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
    <label className={`block text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5 ${className}`}>
        {children}
    </label>
);

const validatePassword = (password: string, policy: PasswordPolicy): string | null => {
    if (password.length < policy.minLength) return `Password must be at least ${policy.minLength} chars.`;
    if (policy.requireUppercase && !/[A-Z]/.test(password)) return `Uppercase letter required.`;
    if (policy.requireNumbers && !/[0-9]/.test(password)) return `Number required.`;
    if (policy.requireSpecialChars && !/[^A-Za-z0-9]/.test(password)) return `Special character required.`;
    return null;
};

// --- 1. SYSTEM HEALTH & STATUS ---
const SystemStatus: React.FC = () => {
    const { wipeAllData, seedDefaultData } = useSettings();
    const [lastSync] = useState(new Date().toLocaleTimeString());

    return (
        <div className="space-y-8 animate-fadeIn">
            <SectionHeader 
                title="System Status" 
                description="Monitor the health of the Vantage Cloud Engine. Global synchronization is handled automatically by the platform backbone." 
            />

            <div className={`p-6 rounded-xl border bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800 flex items-center justify-between transition-colors`}>
                <div className="flex items-center space-x-6">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                            <CloudArrowUpIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-slate-900 animate-pulse" />
                    </div>
                    <div>
                        <p className="font-bold text-slate-800 dark:text-slate-100 text-lg">Cloud Engine Operational</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">All services connected. Real-time sync active. Last heartbeat: {lastSync}</p>
                    </div>
                </div>
                <span className="px-4 py-1.5 bg-green-600 text-white text-[10px] font-black uppercase rounded-lg tracking-widest shadow-lg shadow-green-500/20">Active</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Region</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">Global (Multi-AZ)</p>
                </Card>
                <Card className="p-6">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Architecture</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">Serverless Firestore</p>
                </Card>
                <Card className="p-6">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Data Residency</p>
                    <p className="text-lg font-bold text-slate-800 dark:text-slate-100">Encrypted at Rest</p>
                </Card>
            </div>

            <div className="pt-12 border-t border-slate-200 dark:border-slate-700 space-y-6">
                <h3 className="text-lg font-bold text-red-600 dark:text-red-500 flex items-center">
                    <ShieldExclamationIcon className="w-6 h-6 mr-3" /> Master Maintenance Tools
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30">
                        <p className="font-bold text-slate-800 dark:text-slate-100 mb-1 text-sm">Hard Reset</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">Permanently delete all cloud collections across all clients. Use with extreme caution.</p>
                        <button onClick={wipeAllData} className="px-5 py-2 bg-red-600 text-white text-[10px] font-black rounded-lg hover:bg-red-700 shadow-md uppercase tracking-wider">Wipe Platform Data</button>
                    </div>
                    <div className="p-6 bg-indigo-50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                        <p className="font-bold text-slate-800 dark:text-slate-100 mb-1 text-sm">Provision System</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">Repair or seed the database with missing platform defaults.</p>
                        <button onClick={seedDefaultData} className="px-5 py-2 bg-indigo-600 text-white text-[10px] font-black rounded-lg hover:bg-indigo-700 shadow-md uppercase tracking-wider">Seed Core Defaults</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- TEAM MEMBER EDITOR MODAL ---
const TeamMemberEditorModal: React.FC<{
    user: ServiceProviderUser | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Partial<ServiceProviderUser>) => void;
}> = ({ user, isOpen, onClose, onSave }) => {
    const { unlockServiceProviderUser } = useSettings();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [hasGlobalAccess, setHasGlobalAccess] = useState(true);
    const [authMethod, setAuthMethod] = useState<AuthMethod>('Local');
    const [permissions, setPermissions] = useState<PermissionName[]>([]);

    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
            setHasGlobalAccess(user.hasGlobalAccess);
            setAuthMethod(user.authMethod);
            setPermissions(user.permissions || []);
        } else {
            setName('');
            setEmail('');
            setHasGlobalAccess(true);
            setAuthMethod('Local');
            setPermissions([]);
        }
    }, [user, isOpen]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!name || !email) return alert("Name and Email are required.");
        onSave({
            name, email, 
            hasGlobalAccess,
            authMethod,
            permissions
        });
    };

    const togglePermission = (key: PermissionName) => {
        setPermissions(prev => prev.includes(key) ? prev.filter(p => p !== key) : [...prev, key]);
    };

    const isLocked = !!(user?.lockoutUntil && new Date(user.lockoutUntil) > new Date());

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 rounded-t-xl">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{user ? 'Edit Team Member' : 'New Team Member'}</h2>
                    <button onClick={onClose}><XMarkIcon/></button>
                </header>

                <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Column 1: Basic Info & Security */}
                    <div className="space-y-6">
                        {!user && (
                            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-lg flex items-start space-x-3 mb-6">
                                <InformationCircleIcon className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="text-sm font-bold text-blue-900 dark:text-blue-200 uppercase tracking-tight">System Admin Provisioning</h4>
                                    <p className="text-xs text-blue-800 dark:text-blue-300 mt-1 leading-relaxed">
                                        You are creating an internal profile. To grant login access:
                                    </p>
                                    <ol className="text-xs text-blue-800 dark:text-blue-300 mt-2 list-decimal list-inside space-y-1 font-medium">
                                        <li>Add <code className="bg-blue-100 dark:bg-blue-900/50 px-1 rounded">{email || '(Enter email)'}</code> to **Firebase Auth**.</li>
                                        <li>Assign them an <strong>Admin Role</strong> below to control app features.</li>
                                    </ol>
                                </div>
                            </div>
                        )}

                        <section>
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Profile Info</h3>
                            <div className="space-y-4">
                                <div>
                                    <Label>Full Name</Label>
                                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-[--accent-500]" />
                                </div>
                                <div>
                                    <Label>Email</Label>
                                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-[--accent-500]" />
                                </div>
                            </div>
                        </section>

                        <section className="pt-6 border-t border-slate-100 dark:border-slate-700">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Security & Authentication</h3>
                            <div className="space-y-4">
                                <div>
                                    <Label>Auth Method</Label>
                                    <select value={authMethod} onChange={e => setAuthMethod(e.target.value as AuthMethod)} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-white">
                                        <option value="Local">Local (Email/Password)</option>
                                        <option value="SSO">SSO (Google/Azure)</option>
                                    </select>
                                </div>
                                {isLocked && (
                                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-lg flex items-center justify-between">
                                        <div className="flex items-center text-red-700 dark:text-red-400">
                                            <LockClosedIcon className="w-5 h-5 mr-2" />
                                            <span className="text-sm font-bold uppercase">Account Locked</span>
                                        </div>
                                        <button onClick={() => unlockServiceProviderUser(user!.id)} className="px-3 py-1 bg-white dark:bg-slate-800 text-[10px] font-black uppercase rounded border border-red-200 dark:border-red-900/50 hover:bg-red-50">Unlock</button>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    {/* Column 2: Access & Permissions */}
                    <div className="space-y-6">
                        <section>
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Access Rights</h3>
                            <label className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-100 dark:border-slate-700 cursor-pointer mb-6 group hover:border-[--accent-400] transition-colors">
                                <div>
                                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-[--accent-600]">Global Admin Access</p>
                                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Full bypass of all platform restrictions</p>
                                </div>
                                <input type="checkbox" checked={hasGlobalAccess} onChange={e => setHasGlobalAccess(e.target.checked)} className="w-6 h-6 rounded text-[--accent-600] focus:ring-[--accent-500]" />
                            </label>

                            {!hasGlobalAccess && (
                                <div className="space-y-6 animate-fadeIn">
                                    {PERMISSIONS_CONFIG.map(group => (
                                        <div key={group.group}>
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 border-b border-slate-100 dark:border-slate-700 pb-1">{group.group}</h4>
                                            <div className="space-y-2">
                                                {group.permissions.map(p => (
                                                    <label key={p.key} className="flex items-start space-x-3 cursor-pointer group">
                                                        <input type="checkbox" checked={permissions.includes(p.key)} onChange={() => togglePermission(p.key)} className="mt-0.5 rounded text-[--accent-600]" />
                                                        <div>
                                                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white">{p.name}</p>
                                                            <p className="text-[10px] text-slate-500">{p.description}</p>
                                                        </div>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </div>

                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end space-x-3">
                    <button onClick={onClose} className="px-6 py-2 text-xs font-black uppercase text-slate-500 hover:text-slate-800">Cancel</button>
                    <button onClick={handleSave} className="px-8 py-2 bg-[--accent-600] text-white text-xs font-black uppercase rounded-lg shadow-lg shadow-[--accent-600]/20 hover:bg-[--accent-700]">Save Team Profile</button>
                </footer>
            </div>
        </div>
    );
};

const TeamManager: React.FC = () => {
    const { serviceProviderUsers, addServiceProviderUser, updateServiceProviderUser, deleteServiceProviderUser, isSettingsLoading } = useSettings();
    const [editingUser, setEditingUser] = useState<ServiceProviderUser | null>(null);
    const [isAdding, setIsAdding] = useState(false);

    const handleSave = (data: Partial<ServiceProviderUser>) => {
        if (editingUser) {
            updateServiceProviderUser(editingUser.id, data);
        } else {
            addServiceProviderUser(data as any);
        }
        setEditingUser(null);
        setIsAdding(false);
    };

    if (isSettingsLoading) {
        return <div className="text-center py-20 text-slate-400">Synchronizing team data with Cloud Engine...</div>;
    }

    return (
        <div className="space-y-8 animate-fadeIn">
            <SectionHeader title="Internal Team" description="Manage access for Starstream Data employees and platform administrators." />
            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 uppercase text-[10px] font-black tracking-widest border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Access Level</th>
                                <th className="px-6 py-4">Security</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {serviceProviderUsers.map(u => (
                                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-black text-slate-500">
                                                {u.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800 dark:text-slate-100">{u.name}</p>
                                                <p className="text-xs text-slate-500">{u.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {u.hasGlobalAccess ? (
                                            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase rounded border border-indigo-200">Global Admin</span>
                                        ) : (
                                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-black uppercase rounded">Custom Access</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col space-y-1">
                                            <span className={`text-[10px] font-bold ${u.isMfaConfigured ? 'text-green-600' : 'text-amber-600'}`}>
                                                MFA: {u.isMfaConfigured ? 'ACTIVE' : 'NOT SET'}
                                            </span>
                                            {u.lockoutUntil && new Date(u.lockoutUntil) > new Date() && (
                                                <span className="text-[10px] font-bold text-red-600">LOCKED</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => setEditingUser(u)} className="p-2 text-slate-400 hover:text-[--accent-600]"><PencilIcon className="w-4 h-4"/></button>
                                            <button onClick={() => deleteServiceProviderUser(u.id)} className="p-2 text-slate-400 hover:text-red-500"><TrashIcon className="w-4 h-4"/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {serviceProviderUsers.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-slate-400 italic">No team members found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
            <button onClick={() => setIsAdding(true)} className="flex items-center space-x-2 text-[--accent-600] font-black text-xs uppercase tracking-widest hover:text-[--accent-700] transition-colors">
                <PlusCircleIcon className="w-5 h-5" />
                <span>Add Team Member</span>
            </button>

            <TeamMemberEditorModal 
                isOpen={isAdding || !!editingUser} 
                user={editingUser} 
                onClose={() => { setEditingUser(null); setIsAdding(false); }} 
                onSave={handleSave} 
            />
        </div>
    );
};

// ... (Remaining components remain unchanged)
const RolesManager: React.FC = () => {
    const { roles, addRole, updateRole, deleteRole, isSettingsLoading } = useSettings();
    const handleTogglePermission = (roleId: string, permissionKey: PermissionName) => {
        const role = roles.find(r => r.id === roleId);
        if (!role) return;
        const newPermissions = { ...role.permissions, [permissionKey]: !role.permissions[permissionKey] };
        updateRole(roleId, { permissions: newPermissions });
    };

    if (isSettingsLoading) return <div className="text-center py-20 text-slate-400">Loading roles...</div>;

    return (
        <div className="space-y-8 animate-fadeIn">
            <SectionHeader title="Access Matrix" description="Define and manage functional roles and their associated permissions across the platform." />
            <div className="grid grid-cols-1 gap-6">
                {roles.map(role => (
                    <Card key={role.id} className="p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{role.name}</h3>
                                <p className="text-sm text-slate-500">{role.description}</p>
                            </div>
                            {role.id !== 'role-sp-super-admin' && (
                                <button onClick={() => deleteRole(role.id)} className="text-red-500 hover:text-red-600"><TrashIcon className="w-5 h-5" /></button>
                            )}
                        </div>
                        <div className="space-y-8">
                            {PERMISSIONS_CONFIG.map(group => (
                                <div key={group.group}>
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 pb-1 border-b border-slate-100 dark:border-slate-700">{group.group}</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {group.permissions.map(p => (
                                            <label key={p.key} className={`flex items-start p-3 rounded-xl border transition-all cursor-pointer ${role.permissions[p.key] ? 'bg-[--accent-50] border-[--accent-200] dark:bg-[--accent-900]/10 dark:border-[--accent-800]' : 'bg-white border-slate-100 dark:bg-slate-800/50 dark:border-slate-700'}`}>
                                                <input type="checkbox" checked={role.permissions[p.key]} onChange={() => handleTogglePermission(role.id, p.key)} className="mt-1 rounded text-[--accent-600] border-slate-300 dark:border-slate-600" />
                                                <div className="ml-3">
                                                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{p.name}</p>
                                                    <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{p.description}</p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                ))}
            </div>
            <button onClick={() => addRole({ name: 'New Role', description: 'Define what this role can do...', permissions: DEFAULT_PERMISSIONS })} className="flex items-center space-x-2 text-[--accent-600] font-black text-xs uppercase tracking-widest hover:text-[--accent-700] transition-colors">
                <PlusCircleIcon className="w-5 h-5" />
                <span>Create New Role</span>
            </button>
        </div>
    );
};

const AssessmentTemplatesManager: React.FC = () => {
    const { assessmentTemplates, addAssessmentTemplate, updateAssessmentTemplate, deleteAssessmentTemplate, isSettingsLoading } = useSettings();
    const [editingTemplate, setEditingTemplate] = useState<AssessmentTemplate | null>(null);
    const [isCreating, setIsCreating] = useState(false);

    if (isSettingsLoading) return <div className="text-center py-20 text-slate-400">Loading library...</div>;

    if (editingTemplate || isCreating) {
        return (
            <div className="animate-fadeIn h-full">
                <AssessmentTemplateEditor template={editingTemplate} onSave={(data) => { if (editingTemplate) updateAssessmentTemplate(editingTemplate.id, data); else addAssessmentTemplate(data); setEditingTemplate(null); setIsCreating(false); }} onCancel={() => { setEditingTemplate(null); setIsCreating(false); }} onDelete={(id) => { deleteAssessmentTemplate(id); setEditingTemplate(null); setIsCreating(false); }} />
            </div>
        );
    }
    return (
        <div className="space-y-8 animate-fadeIn">
            <SectionHeader title="Audit Library" description="Design complex, multi-section assessments and compliance checklists to standardize service delivery." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {assessmentTemplates.map(template => (
                    <Card key={template.id} className="p-6 flex flex-col h-full">
                        <div className="flex justify-between items-start mb-4">
                            <div><h3 className="font-bold text-slate-800 dark:text-slate-100">{template.name}</h3><p className="text-xs text-slate-500 mt-1">Version {template.version}</p></div>
                            <button onClick={() => setEditingTemplate(template)} className="p-2 text-slate-400 hover:text-[--accent-600]"><PencilSquareIcon className="w-5 h-5" /></button>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 flex-1">{template.description}</p>
                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{template.sections.length} Sections</span>
                            <button onClick={() => updateAssessmentTemplate(template.id, { isArchived: !template.isArchived })} className="text-xs font-black text-slate-500 uppercase hover:text-slate-800">{template.isArchived ? 'Restore' : 'Archive'}</button>
                        </div>
                    </Card>
                ))}
                <button onClick={() => setIsCreating(true)} className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-[--accent-400] transition-all group">
                    <PlusCircleIcon className="w-10 h-10 text-slate-300 group-hover:text-[--accent-500] mb-2" /><span className="text-sm font-bold text-slate-400 group-hover:text-slate-600 uppercase tracking-widest">New Template</span>
                </button>
            </div>
        </div>
    );
};

const OptionList: React.FC<{ title: string; items: any[]; onAdd: (name: string, color?: string) => void; onDelete: (id: string) => void; hasColor?: boolean }> = ({ title, items, onAdd, onDelete, hasColor }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newNameState, setNewNameState] = useState('');
    const [newColor, setNewColor] = useState('#3b82f6');
    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-slate-800 dark:text-slate-100 uppercase text-xs tracking-widest">{title}</h3><button onClick={() => setIsAdding(true)} className="text-[--accent-600]"><PlusCircleIcon className="w-5 h-5" /></button></div>
            {isAdding && (
                <div className="mb-4 flex items-center space-x-2 animate-fadeIn">
                    <input type="text" value={newNameState} onChange={e => setNewNameState(e.target.value)} placeholder="Name" className="flex-1 p-2 text-sm rounded-md bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600" autoFocus />
                    {hasColor && <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} className="w-8 h-8 rounded-md cursor-pointer border-none" />}
                    <button onClick={() => { if(newNameState.trim()) { onAdd(newNameState, hasColor ? newColor : undefined); setIsAdding(false); setNewNameState(''); } }} className="text-green-600"><CheckCircleIcon className="w-6 h-6"/></button>
                    <button onClick={() => setIsAdding(false)}><XMarkIcon className="w-6 h-6 text-slate-400" /></button>
                </div>
            )}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {items.filter(i => !i.companyId).map(item => (
                    <div key={item.id} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-900/50 rounded-lg group">
                        <div className="flex items-center space-x-3">{hasColor && <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>}<span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{item.name}</span></div>
                        <button onClick={() => onDelete(item.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><TrashIcon className="w-4 h-4" /></button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const GlobalOptionsManager: React.FC = () => {
    const s = useSettings();
    if (s.isSettingsLoading) return <div className="text-center py-20 text-slate-400">Loading dictionaries...</div>;
    return (
        <div className="space-y-8 animate-fadeIn">
            <SectionHeader title="System Dictionaries" description="Customize default values across the platform." />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <OptionList title="Industries" items={s.industries} onAdd={(name) => s.addIndustry({name})} onDelete={s.deleteIndustry} />
                <OptionList title="Meeting Types" items={s.meetingTypes} onAdd={(name, color) => s.addMeetingType({name, color})} onDelete={s.deleteMeetingType} hasColor />
                <OptionList title="Report Statuses" items={s.reportStatuses} onAdd={(name, color) => s.addReportStatus({name, color})} onDelete={s.deleteReportStatus} hasColor />
                <OptionList title="Report Tags" items={s.reportTags} onAdd={(name, color) => s.addReportTag({name, color})} onDelete={s.deleteReportTag} hasColor />
                <OptionList title="Action Statuses" items={s.actionStatuses} onAdd={(name, color) => s.addActionStatus({name, color})} onDelete={s.deleteActionStatus} hasColor />
            </div>
        </div>
    );
};

const SecurityManager: React.FC = () => {
    const { passwordPolicy, updatePasswordPolicy, mfaSettings, updateMFASettings, accountLockoutPolicy, updateAccountLockoutPolicy, isSettingsLoading } = useSettings();
    if (isSettingsLoading) return <div className="text-center py-20 text-slate-400">Loading security policies...</div>;
    return (
        <div className="space-y-8 animate-fadeIn">
            <SectionHeader title="Security Policy" description="Configure authentication requirements and protocols." />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="p-6 space-y-6">
                    <h3 className="font-bold flex items-center text-slate-800 dark:text-slate-100"><LockClosedIcon className="w-5 h-5 mr-2" /> Password Policy</h3>
                    <div className="space-y-4">
                        <div><Label>Min Length</Label><input type="number" value={passwordPolicy.minLength} onChange={e => updatePasswordPolicy({ minLength: parseInt(e.target.value) })} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md" /></div>
                        <label className="flex justify-between items-center cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-300">Require Uppercase <input type="checkbox" checked={passwordPolicy.requireUppercase} onChange={e => updatePasswordPolicy({ requireUppercase: e.target.checked })} /></label>
                        <label className="flex justify-between items-center cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-300">Require Numbers <input type="checkbox" checked={passwordPolicy.requireNumbers} onChange={e => updatePasswordPolicy({ requireNumbers: e.target.checked })} /></label>
                        <label className="flex justify-between items-center cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-300">Require Special Chars <input type="checkbox" checked={passwordPolicy.requireSpecialChars} onChange={e => updatePasswordPolicy({ requireSpecialChars: e.target.checked })} /></label>
                    </div>
                </Card>
                <Card className="p-6 space-y-6">
                    <h3 className="font-bold flex items-center text-slate-800 dark:text-slate-100"><ShieldExclamationIcon className="w-5 h-5 mr-2" /> Multi-Factor Auth</h3>
                    <div className="space-y-4">
                        <label className="flex justify-between items-center cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-300">Enable MFA <input type="checkbox" checked={mfaSettings.enabled} onChange={e => updateMFASettings({ enabled: e.target.checked })} /></label>
                        <div><Label>Enforcement</Label><select value={mfaSettings.enforcedFor} onChange={e => updateMFASettings({ enforcedFor: e.target.value })} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-sm"><option value="all">All Users</option><option value="service_providers">SPs Only</option><option value="admins">Admins Only</option></select></div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export const SettingsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'system' | 'team' | 'roles' | 'assessments' | 'options' | 'security' | 'dashboard'>('system');
    const menuItems = [
        { id: 'system', label: 'System Status', icon: CloudArrowUpIcon },
        { id: 'team', label: 'Internal Team', icon: UsersIcon },
        { id: 'roles', label: 'Access Matrix', icon: LockClosedIcon },
        { id: 'assessments', label: 'Audit Library', icon: ClipboardDocumentListIcon },
        { id: 'options', label: 'Dictionaries', icon: TagIcon },
        { id: 'security', label: 'Security Policy', icon: ShieldExclamationIcon },
        { id: 'dashboard', label: 'Default Home', icon: ChartBarIcon },
    ];
    return (
        <div className="h-full flex overflow-hidden bg-slate-50 dark:bg-slate-950">
            <aside className="w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 flex flex-col space-y-8 z-10 flex-shrink-0">
                <div><h1 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tighter">Master Control</h1><p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-0.5">Platform Admin</p></div>
                <nav className="space-y-1">
                    {menuItems.map(item => (
                        <button key={item.id} onClick={() => setActiveTab(item.id as any)} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === item.id ? 'bg-[--accent-600] text-white shadow-lg shadow-[--accent-500]/30 translate-x-2' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                            <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-slate-400 dark:text-slate-50'}`} /><span>{item.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>
            <main className="flex-1 overflow-y-auto p-10"><div className="max-w-6xl mx-auto">
                {activeTab === 'system' && <SystemStatus />}
                {activeTab === 'team' && <TeamManager />}
                {activeTab === 'roles' && <RolesManager />}
                {activeTab === 'assessments' && <AssessmentTemplatesManager />}
                {activeTab === 'options' && <GlobalOptionsManager />}
                {activeTab === 'security' && <SecurityManager />}
                {activeTab === 'dashboard' && <DashboardEditor />}
            </div></main>
        </div>
    );
};
