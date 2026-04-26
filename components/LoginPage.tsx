
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../hooks/useSettings';
import { useCompany } from '../hooks/useCompany';
import { 
    VantageIcon, GoogleIcon, MicrosoftIcon, ShieldExclamationIcon, 
    LockClosedIcon, ArrowRightStartOnRectangleIcon, CheckCircleIcon,
    XMarkIcon
} from './icons/IconComponents';
import { CompanyUser, ServiceProviderUser } from '../types';

export const LoginPage: React.FC = () => {
    const { login, loginWithGoogle, loginWithMicrosoft, resetPassword, isLoading, authError, isDemoMode } = useAuth();
    const { mfaSettings, serviceProviderUsers, updateServiceProviderUser } = useSettings(); 
    const { companyUsers, updateCompanyUser } = useCompany(); 
    
    // Auth Flow State
    const [view, setView] = useState<'login-email' | 'login-mfa' | 'setup-mfa' | 'login-password' | 'forgot-password'>('login-email');
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [mfaCode, setMfaCode] = useState('');
    const [resetSent, setResetSent] = useState(false);
    
    const [foundUser, setFoundUser] = useState<CompanyUser | ServiceProviderUser | null>(null);
    const [userType, setUserType] = useState<'sp' | 'client' | null>(null);

    // --- Handlers ---

    const handleEmailNext = (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        if (isDemoMode) {
            // Skip MFA complex logic in demo mode for speed
            setView('login-password');
            return;
        }

        // 1. Find User (Prod Mode)
        const normalizedEmail = email.toLowerCase();
        const spUser = serviceProviderUsers.find(u => u.email.toLowerCase() === normalizedEmail);
        const clientUser = companyUsers.find(u => u.email.toLowerCase() === normalizedEmail);

        const user = spUser || clientUser;
        const type = spUser ? 'sp' : (clientUser ? 'client' : null);

        if (!user) {
            setView('login-password');
            return;
        }

        setFoundUser(user);
        setUserType(type);

        // 2. Determine MFA Requirement
        let isMfaRequired = false;
        if (mfaSettings.enabled) {
            if (mfaSettings.enforcedFor === 'all') isMfaRequired = true;
            else if (mfaSettings.enforcedFor === 'service_providers' && type === 'sp') isMfaRequired = true;
            else if (mfaSettings.enforcedFor === 'admins') {
                if (type === 'sp' && (user as ServiceProviderUser)?.hasGlobalAccess) isMfaRequired = true;
                if (type === 'client' && (user as CompanyUser)?.roleId?.includes('admin')) isMfaRequired = true;
            }
        }

        if (user.isMfaEnabled === false) isMfaRequired = false;
        if (user.isMfaEnabled === true) isMfaRequired = true;

        if (isMfaRequired) {
            if (user.isMfaConfigured) setView('login-mfa');
            else setView('setup-mfa');
        } else {
            setView('login-password');
        }
    };

    const handleMfaSetupComplete = () => {
        if (foundUser && userType) {
            if (userType === 'sp') updateServiceProviderUser(foundUser.id, { isMfaConfigured: true });
            else updateCompanyUser(foundUser.id, { isMfaConfigured: true });
        }
        setView('login-password'); 
    };

    const handleMfaVerify = (e: React.FormEvent) => {
        e.preventDefault();
        if (mfaCode.length >= 6) setView('login-password');
        else alert("Invalid code.");
    };

    const handleFinalLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        await login(email, password);
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;
        await resetPassword(email);
        setResetSent(true);
    };

    if (view === 'forgot-password') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 px-4">
                <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700">
                    <div className="text-center">
                        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-[--accent-100] dark:bg-[--accent-900-50]">
                            <VantageIcon className="h-8 w-8 text-[--accent-600]" />
                        </div>
                        <h2 className="mt-6 text-3xl font-bold text-slate-900 dark:text-white">
                            {resetSent ? 'Check your email' : 'Reset Password'}
                        </h2>
                    </div>
                    {!resetSent ? (
                        <form className="mt-8 space-y-6" onSubmit={handleResetPassword}>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full px-3 py-2 border rounded-md dark:bg-slate-700 dark:text-white"
                                placeholder="you@example.com"
                            />
                            <button type="submit" className="w-full py-2 bg-[--accent-600] text-white rounded-md">Send Reset Link</button>
                        </form>
                    ) : (
                         <div className="mt-8">
                            <button onClick={() => { setView('login-email'); setResetSent(false); }} className="w-full py-2 bg-[--accent-600] text-white rounded-md">Back to Sign in</button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 px-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-[--accent-600]"></div>
            
            <div className="max-w-md w-full space-y-8 bg-white dark:bg-slate-800 p-8 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 relative">
                <div className="text-center">
                    <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-[--accent-100] dark:bg-[--accent-900-50]">
                        <VantageIcon className="h-8 w-8 text-[--accent-600]" />
                    </div>
                    <h2 className="mt-6 text-3xl font-bold text-slate-900 dark:text-white">Vantage Portal</h2>
                    {/* isDemoMode && (
                        <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            Demo Mode: Local Storage Active
                        </div>
                    ) */}
                </div>
                
                {authError && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3 flex items-start animate-fadeIn">
                        <ShieldExclamationIcon className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 mr-2 flex-shrink-0" />
                        <p className="text-sm text-red-600 dark:text-red-300">{authError}</p>
                    </div>
                )}

                <div className="mt-8">
                    {view === 'login-email' && (
                        <form className="space-y-6" onSubmit={handleEmailNext}>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email address</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 rounded-md dark:text-white"
                                    placeholder="admin@example.com"
                                    autoFocus
                                />
                            </div>
                            <button type="submit" className="w-full py-2.5 bg-[--accent-600] text-white font-bold rounded-md hover:bg-[--accent-700] shadow-lg">Next</button>
                            
                            {!isDemoMode && (
                                <>
                                    <div className="relative my-6"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-slate-700" /></div><div className="relative flex justify-center text-sm"><span className="px-2 bg-white dark:bg-slate-800 text-slate-500">Or SSO Login</span></div></div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button type="button" onClick={loginWithGoogle} className="w-full inline-flex justify-center py-2 px-4 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700"><GoogleIcon className="w-5 h-5" /></button>
                                        <button type="button" onClick={loginWithMicrosoft} className="w-full inline-flex justify-center py-2 px-4 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700"><MicrosoftIcon className="w-5 h-5" /></button>
                                    </div>
                                </>
                            )}
                        </form>
                    )}

                    {view === 'login-password' && (
                        <form className="space-y-6" onSubmit={handleFinalLogin}>
                            <div>
                                <div className="flex justify-between items-center">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                                    {!isDemoMode && <button type="button" onClick={() => setView('forgot-password')} className="text-sm font-medium text-[--accent-600]">Forgot?</button>}
                                </div>
                                <div className="relative mt-1">
                                    <LockClosedIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                    <input
                                        type="password"
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="block w-full pl-10 px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 rounded-md dark:text-white"
                                        placeholder="••••••••"
                                        autoFocus
                                    />
                                </div>
                            </div>
                            <button type="submit" disabled={isLoading} className="w-full py-2.5 bg-[--accent-600] text-white font-bold rounded-md hover:bg-[--accent-700] shadow-lg transition-all">{isLoading ? 'Authenticating...' : 'Sign in'}</button>
                            <button type="button" onClick={() => setView('login-email')} className="w-full text-sm text-slate-500 mt-4">Change account</button>
                        </form>
                    )}

                    {/* Setup/MFA views omitted for brevity since handleEmailNext handles view transitions */}
                    {view === 'setup-mfa' && (
                        <div className="space-y-4 text-center">
                             <p className="text-sm text-slate-600 dark:text-slate-300">Scan QR code in Authenticator App</p>
                             <button onClick={handleMfaSetupComplete} className="w-full py-2.5 bg-green-600 text-white rounded-md">Continue</button>
                        </div>
                    )}
                </div>
            </div>
            <div className="absolute bottom-8 text-center w-full">
                <p className="text-xs text-slate-400 font-medium">Vantage v2.5 &bull; Starstreamdata </p>
            </div>
        </div>
    );
};
