
import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { auth, db, isFirebaseEnabled } from '../lib/firebase';
import { 
    signInWithEmailAndPassword, 
    onAuthStateChanged, 
    signOut, 
    sendPasswordResetEmail,
    GoogleAuthProvider,
    signInWithPopup,
    OAuthProvider,
    User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { INITIAL_SERVICE_PROVIDER_USERS } from '../constants';

interface AuthContextType {
    isAuthenticated: boolean;
    user: {
        id: string;
        name: string;
        email: string;
        role: 'Service Provider' | 'Client';
        companyId?: string;
    } | null;
    login: (email: string, password?: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    loginWithMicrosoft: () => Promise<void>;
    resetPassword: (email: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
    authError: string | null;
    clearAuthError: () => void;
    isDemoMode: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthContextType['user']>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [authError, setAuthError] = useState<string | null>(null);
    const [isDemoMode, setIsDemoMode] = useState(!isFirebaseEnabled);

    // 1. Initial State Resolution
    useEffect(() => {
        if (!isFirebaseEnabled || !auth || !db) {
            // Check for local session
            const saved = localStorage.getItem('vantage-demo-session');
            if (saved) {
                try {
                    setUser(JSON.parse(saved));
                } catch (e) {
                    setUser(null);
                }
            }
            setIsLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setIsLoading(true);
            if (firebaseUser) {
                try {
                    const email = firebaseUser.email?.toLowerCase();
                    const settingsSnap = await getDoc(doc(db!, 'settings', 'global'));
                    const spList = settingsSnap.exists() ? (settingsSnap.data().serviceProviderUsers || []) : [];
                    const spData = spList.find((u: any) => u.email.toLowerCase() === email);

                    if (spData) {
                        setUser({
                            id: spData.id,
                            name: spData.name,
                            email: spData.email,
                            role: 'Service Provider'
                        });
                    } else {
                        const q = query(collection(db!, 'companyUsers'), where('email', '==', firebaseUser.email));
                        const cuSnap = await getDocs(q);
                        if (!cuSnap.empty) {
                            const cuData = cuSnap.docs[0].data();
                            setUser({
                                id: cuSnap.docs[0].id,
                                name: cuData.name,
                                email: cuData.email,
                                role: 'Client',
                                companyId: cuData.companyId
                            });
                        } else {
                            setAuthError("No user profile found in Firestore. Check your team list.");
                            await signOut(auth!);
                        }
                    }
                } catch (e: any) {
                    setAuthError("Firestore access denied. Check Security Rules.");
                    await signOut(auth!);
                }
            } else {
                setUser(null);
            }
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = useCallback(async (email: string, password?: string) => {
        setIsLoading(true);
        setAuthError(null);

        if (!isFirebaseEnabled || !auth) {
            // DEMO LOGIN LOGIC
            const spUser = INITIAL_SERVICE_PROVIDER_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (spUser) {
                const sessionUser = {
                    id: spUser.id,
                    name: spUser.name,
                    email: spUser.email,
                    role: 'Service Provider' as const
                };
                setUser(sessionUser);
                localStorage.setItem('vantage-demo-session', JSON.stringify(sessionUser));
                setIsLoading(false);
                return;
            } else {
                // Try checking localStorage for custom users created in demo mode
                const localUsers = JSON.parse(localStorage.getItem('vantage-company-users') || '[]');
                const foundLocal = localUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
                if (foundLocal) {
                    const sessionUser = {
                        id: foundLocal.id,
                        name: foundLocal.name,
                        email: foundLocal.email,
                        role: 'Client' as const,
                        companyId: foundLocal.companyId
                    };
                    setUser(sessionUser);
                    localStorage.setItem('vantage-demo-session', JSON.stringify(sessionUser));
                    setIsLoading(false);
                    return;
                }
                setAuthError("Demo Mode: User not found. Use admin@example.com for initial access.");
                setIsLoading(false);
                return;
            }
        }

        try {
            await signInWithEmailAndPassword(auth, email, password || '');
        } catch (error: any) {
            setAuthError(error.message);
            setIsLoading(false);
        }
    }, []);

    const loginWithGoogle = useCallback(async () => {
        if (!isFirebaseEnabled || !auth) return alert("SSO unavailable in Demo Mode.");
        setIsLoading(true);
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
        } catch (e: any) {
            setAuthError("Google Sign-In failed.");
            setIsLoading(false);
        }
    }, []);

    const loginWithMicrosoft = useCallback(async () => {
        if (!isFirebaseEnabled || !auth) return alert("SSO unavailable in Demo Mode.");
        setIsLoading(true);
        try {
            const provider = new OAuthProvider('microsoft.com');
            await signInWithPopup(auth, provider);
        } catch (e: any) {
            setAuthError("Microsoft Sign-In failed.");
            setIsLoading(false);
        }
    }, []);

    const resetPassword = useCallback(async (email: string) => {
        if (!isFirebaseEnabled || !auth) return alert("Password reset unavailable in Demo Mode.");
        await sendPasswordResetEmail(auth, email);
    }, []);

    const logout = useCallback(async () => {
        if (isFirebaseEnabled && auth) {
            await signOut(auth);
        }
        setUser(null);
        localStorage.removeItem('vantage-demo-session');
        localStorage.removeItem('vantage-impersonation');
    }, []);

    // FIX: Defined clearAuthError function to resolve shorthand property error.
    const clearAuthError = useCallback(() => {
        setAuthError(null);
    }, []);

    return (
        <AuthContext.Provider value={{ 
            isAuthenticated: !!user, user, login, logout, isLoading, authError, clearAuthError,
            loginWithGoogle, loginWithMicrosoft, resetPassword, isDemoMode
        }}>
            {children}
        </AuthContext.Provider>
    );
};
