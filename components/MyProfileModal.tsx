
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../hooks/useSettings';
import { useCompany } from '../hooks/useCompany';
import { XMarkIcon, UserIcon, LockClosedIcon, ShieldExclamationIcon, CheckCircleIcon, ArrowUturnLeftIcon } from './icons/IconComponents';
import { PasswordPolicy } from '../types';

interface MyProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const validatePassword = (password: string, policy: PasswordPolicy): string | null => {
    if (password.length < policy.minLength) return `Password must be at least ${policy.minLength} characters.`;
    if (!policy.allowSpaces && /\s/.test(password)) return `Password cannot contain spaces.`;
    if (policy.requireUppercase && !/[A-Z]/.test(password)) return `Password must contain an uppercase letter.`;
    if (policy.requireNumbers && !/[0-9]/.test(password)) return `Password must contain a number.`;
    if (policy.requireSpecialChars && !/[^A-Za-z0-9\s]/.test(password)) return `Password must contain a special character.`;
    return null;
};

export const MyProfileModal: React.FC<MyProfileModalProps> = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const { serviceProviderUsers, updateServiceProviderUser, passwordPolicy } = useSettings();
    const { companyUsers, updateCompanyUser } = useCompany();
    
    const [activeTab, setActiveTab] = useState<'general' | 'security'>('general');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showMfaSetup, setShowMfaSetup] = useState(false);
    const [mfaCode, setMfaCode] = useState('');

    // Determine the actual user object from state based on the auth user
    const currentUserData = user?.role === 'Service Provider' 
        ? serviceProviderUsers.find(u => u.id === user.id)
        : companyUsers.find(u => u.id === user.id);

    const isMfaConfigured = currentUserData?.isMfaConfigured || false;

    // Reset state on open
    useEffect(() => {
        if (isOpen) {
            setActiveTab('general');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setShowMfaSetup(false);
            setMfaCode('');
        }
    }, [isOpen]);

    if (!isOpen || !user || !currentUserData) return null;

    const handleChangePassword = () => {
        if (!currentPassword) return alert("Please enter your current password.");
        if (newPassword !== confirmPassword) return alert("New passwords do not match.");
        
        const error = validatePassword(newPassword, passwordPolicy);
        if (error) return alert(error);

        // In a real app, we'd validate currentPassword against backend
        console.log(`Password changed for user ${user.email}`);
        alert("Password updated successfully.");
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    };

    const handleCompleteMfaSetup = () => {
        if (mfaCode.length < 6) return alert("Please enter a valid 6-digit code.");
        
        // Update user record
        if (user.role === 'Service Provider') {
            updateServiceProviderUser(user.id, { isMfaConfigured: true });
        } else {
            updateCompanyUser(user.id, { isMfaConfigured: true });
        }
        setShowMfaSetup(false);
        setMfaCode('');
        alert("MFA Setup Complete!");
    };

    const handleRemoveMfa = () => {
        if (window.confirm("Are you sure you want to remove MFA? Your account will be less secure.")) {
            if (user.role === 'Service Provider') {
                updateServiceProviderUser(user.id, { isMfaConfigured: false });
            } else {
                updateCompanyUser(user.id, { isMfaConfigured: false });
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-[--accent-100] dark:bg-[--accent-900-50] flex items-center justify-center text-[--accent-600] dark:text-[--accent-400]">
                            <UserIcon className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">My Profile</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{user.name}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </header>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar Tabs */}
                    <aside className="w-48 bg-slate-50 dark:bg-slate-800/50 border-r border-slate-200 dark:border-slate-700 p-4 space-y-2">
                        <button 
                            onClick={() => setActiveTab('general')}
                            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'general' ? 'bg-white dark:bg-slate-700 text-[--accent-600] dark:text-[--accent-400] shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                        >
                            <UserIcon className="w-4 h-4" />
                            <span>General</span>
                        </button>
                        <button 
                            onClick={() => setActiveTab('security')}
                            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'security' ? 'bg-white dark:bg-slate-700 text-[--accent-600] dark:text-[--accent-400] shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                        >
                            <LockClosedIcon className="w-4 h-4" />
                            <span>Security</span>
                        </button>
                    </aside>

                    {/* Content Area */}
                    <main className="flex-1 p-8 overflow-y-auto">
                        {activeTab === 'general' && (
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Full Name</label>
                                    <input 
                                        type="text" 
                                        value={currentUserData.name} 
                                        readOnly 
                                        className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-500 dark:text-slate-400 cursor-not-allowed"
                                    />
                                    <p className="text-xs text-slate-400 mt-1">Contact your admin to change your name.</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Email Address</label>
                                    <input 
                                        type="email" 
                                        value={currentUserData.email} 
                                        readOnly 
                                        className="w-full p-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-500 dark:text-slate-400 cursor-not-allowed"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Role</label>
                                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm">
                                        {user.role}
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="space-y-8">
                                {/* Change Password */}
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">Change Password</h3>
                                    <div className="space-y-4 max-w-md">
                                        <input 
                                            type="password" 
                                            value={currentPassword}
                                            onChange={e => setCurrentPassword(e.target.value)}
                                            placeholder="Current Password"
                                            className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                                        />
                                        <input 
                                            type="password" 
                                            value={newPassword}
                                            onChange={e => setNewPassword(e.target.value)}
                                            placeholder="New Password"
                                            className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                                        />
                                        <input 
                                            type="password" 
                                            value={confirmPassword}
                                            onChange={e => setConfirmPassword(e.target.value)}
                                            placeholder="Confirm New Password"
                                            className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                                        />
                                        <div className="flex justify-end">
                                            <button 
                                                onClick={handleChangePassword}
                                                className="px-4 py-2 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700] transition-colors"
                                            >
                                                Update Password
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <hr className="border-slate-200 dark:border-slate-700" />

                                {/* MFA Settings */}
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4 flex items-center">
                                        <ShieldExclamationIcon className="w-5 h-5 mr-2 text-slate-500" />
                                        Multi-Factor Authentication
                                    </h3>
                                    
                                    {!showMfaSetup ? (
                                        <div className="bg-slate-50 dark:bg-slate-700/30 p-4 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                                            <div>
                                                <div className="flex items-center space-x-2 mb-1">
                                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Status:</span>
                                                    {isMfaConfigured ? (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-300">
                                                            Inactive
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    {isMfaConfigured ? 'Your account is secured with MFA.' : 'Add an extra layer of security to your account.'}
                                                </p>
                                            </div>
                                            <div>
                                                {isMfaConfigured ? (
                                                    <button 
                                                        onClick={handleRemoveMfa}
                                                        className="px-3 py-1.5 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-semibold rounded-md hover:bg-red-50 dark:hover:bg-red-900/20"
                                                    >
                                                        Remove MFA
                                                    </button>
                                                ) : (
                                                    <button 
                                                        onClick={() => setShowMfaSetup(true)}
                                                        className="px-3 py-1.5 bg-[--accent-600] text-white text-xs font-semibold rounded-md hover:bg-[--accent-700]"
                                                    >
                                                        Setup MFA
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="bg-white dark:bg-slate-700 p-4 rounded-lg border border-slate-300 dark:border-slate-600 animate-fadeIn">
                                            <div className="flex justify-between items-start mb-4">
                                                <h4 className="font-bold text-slate-800 dark:text-slate-100">Setup MFA</h4>
                                                <button onClick={() => setShowMfaSetup(false)} className="text-slate-400 hover:text-slate-600">
                                                    <XMarkIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="flex flex-col md:flex-row gap-6 items-center">
                                                <div className="w-32 h-32 bg-white p-2 rounded-md border border-slate-200">
                                                    {/* Mock QR */}
                                                    <div className="w-full h-full bg-slate-800 pattern-dots pattern-slate-400 pattern-bg-white pattern-size-2 pattern-opacity-20" style={{backgroundImage: 'radial-gradient(#334155 2px, transparent 2px)', backgroundSize: '12px 12px'}}></div>
                                                </div>
                                                <div className="flex-1 space-y-4">
                                                    <p className="text-sm text-slate-600 dark:text-slate-300">
                                                        Scan the QR code with your authenticator app, then enter the 6-digit code below.
                                                    </p>
                                                    <div className="flex items-center space-x-2">
                                                        <input 
                                                            type="text" 
                                                            placeholder="123456"
                                                            value={mfaCode}
                                                            onChange={e => setMfaCode(e.target.value)}
                                                            className="w-32 p-2 text-center tracking-widest font-mono bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-500 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                                                        />
                                                        <button 
                                                            onClick={handleCompleteMfaSetup}
                                                            className="px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-md hover:bg-green-700 flex items-center"
                                                        >
                                                            <CheckCircleIcon className="w-4 h-4 mr-1.5" /> Verify & Enable
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};
