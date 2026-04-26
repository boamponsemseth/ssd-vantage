
import React, { createContext, useState, useEffect, ReactNode, useCallback, useMemo, useContext } from 'react';
import { Company, CompanyUser, CompanyContextType, AuditLogActionType } from '../types';
import { MOCK_COMPANIES, MOCK_COMPANY_USERS } from '../constants';
import { AuditLogContext } from './AuditLogContext';
import { AuthContext } from './AuthContext';
import { SettingsContext } from './SettingsContext';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

export const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

const ACTIVE_COMPANY_KEY = 'vantage-active-company';
const IMPERSONATION_KEY = 'vantage-impersonation';
const LOCAL_COMPANIES_KEY = 'vantage-companies';
const LOCAL_USERS_KEY = 'vantage-company-users';

export const CompanyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [companyUsers, setCompanyUsers] = useState<CompanyUser[]>([]);
    const [activeCompanyId, setActiveCompanyId] = useState<string | null>(() => localStorage.getItem(ACTIVE_COMPANY_KEY));
    const [impersonatedUserId, setImpersonatedUserId] = useState<string | null>(() => localStorage.getItem(IMPERSONATION_KEY));

    const auditLogContext = useContext(AuditLogContext);
    const authContext = useContext(AuthContext);
    const user = authContext?.user;

    // 1. Sync Companies
    useEffect(() => {
        if (!db) {
            const saved = localStorage.getItem(LOCAL_COMPANIES_KEY);
            const list = saved ? JSON.parse(saved) : MOCK_COMPANIES;
            setCompanies(list);
            if (list.length > 0 && !activeCompanyId) handleSetActiveCompanyId(list[0].id);
            return;
        }
        const unsubscribe = onSnapshot(collection(db, 'companies'), (snapshot) => {
            const list: Company[] = [];
            snapshot.forEach(d => list.push({ id: d.id, ...d.data() } as Company));
            setCompanies(list);
            if (list.length > 0 && !activeCompanyId) handleSetActiveCompanyId(list[0].id);
        });
        return () => unsubscribe();
    }, [db, user]);

    // 2. Sync Users
    useEffect(() => {
        if (!db) {
            const saved = localStorage.getItem(LOCAL_USERS_KEY);
            setCompanyUsers(saved ? JSON.parse(saved) : MOCK_COMPANY_USERS);
            return;
        }
        const unsubscribe = onSnapshot(collection(db, 'companyUsers'), (snapshot) => {
            const list: CompanyUser[] = [];
            snapshot.forEach(d => list.push({ id: d.id, ...d.data() } as CompanyUser));
            setCompanyUsers(list);
        });
        return () => unsubscribe();
    }, [db, user]);

    const handleSetActiveCompanyId = useCallback((id: string | null) => {
        setActiveCompanyId(id);
        if (id) localStorage.setItem(ACTIVE_COMPANY_KEY, id);
        else localStorage.removeItem(ACTIVE_COMPANY_KEY);
    }, []);

    const handleSetImpersonatedUserId = useCallback((id: string | null) => {
        setImpersonatedUserId(id);
        if (id) localStorage.setItem(IMPERSONATION_KEY, id);
        else localStorage.removeItem(IMPERSONATION_KEY);
    }, []);

    const addCompany = useCallback(async (cData: Omit<Company, 'id'>) => {
        const id = `comp-${Date.now()}`;
        const newCompany = { id, ...cData };
        if (db) await setDoc(doc(db, 'companies', id), newCompany);
        else {
            const newList = [...companies, newCompany];
            setCompanies(newList);
            localStorage.setItem(LOCAL_COMPANIES_KEY, JSON.stringify(newList));
        }
    }, [companies]);

    const updateCompany = useCallback(async (id: string, updates: Partial<Company>) => {
        if (db) await updateDoc(doc(db, 'companies', id), updates);
        else {
            const newList = companies.map(c => c.id === id ? { ...c, ...updates } : c);
            setCompanies(newList);
            localStorage.setItem(LOCAL_COMPANIES_KEY, JSON.stringify(newList));
        }
    }, [companies]);

    const deleteCompany = useCallback(async (id: string) => {
        if (db) await deleteDoc(doc(db, 'companies', id));
        else {
            const newList = companies.filter(c => c.id !== id);
            setCompanies(newList);
            localStorage.setItem(LOCAL_COMPANIES_KEY, JSON.stringify(newList));
        }
    }, [companies]);

    const addCompanyUser = useCallback(async (uData: Omit<CompanyUser, 'id'>) => {
        const id = `user-${Date.now()}`;
        const newUser = { id, ...uData };
        if (db) await setDoc(doc(db, 'companyUsers', id), newUser);
        else {
            const newList = [...companyUsers, newUser];
            setCompanyUsers(newList);
            localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(newList));
        }
    }, [companyUsers]);

    const updateCompanyUser = useCallback(async (id: string, updates: Partial<CompanyUser>) => {
        if (db) await updateDoc(doc(db, 'companyUsers', id), updates);
        else {
            const newList = companyUsers.map(u => u.id === id ? { ...u, ...updates } : u);
            setCompanyUsers(newList);
            localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(newList));
        }
    }, [companyUsers]);

    const deleteCompanyUser = useCallback(async (id: string) => {
        if (db) await deleteDoc(doc(db, 'companyUsers', id));
        else {
            const newList = companyUsers.filter(u => u.id !== id);
            setCompanyUsers(newList);
            localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(newList));
        }
    }, [companyUsers]);

    const value = useMemo(() => ({
        companies, companyUsers, activeCompanyId, setActiveCompanyId: handleSetActiveCompanyId,
        impersonatedUserId, setImpersonatedUserId: handleSetImpersonatedUserId,
        addCompany, updateCompany, deleteCompany, addCompanyUser, updateCompanyUser, deleteCompanyUser,
        unlockCompanyUser: async (id: string) => {
            if (db) await updateDoc(doc(db, 'companyUsers', id), { failedLoginAttempts: 0, lockoutUntil: null });
        }
    }), [companies, companyUsers, activeCompanyId, impersonatedUserId, addCompany, updateCompany, deleteCompany, addCompanyUser, updateCompanyUser, deleteCompanyUser]);

    return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
};
