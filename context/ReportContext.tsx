
import React, { createContext, useState, useEffect, ReactNode, useContext, useMemo, useCallback } from 'react';
import { Report, ReportContextType, ModuleInstance, ModuleType, AuditLogActionType } from '../types';
import { MOCK_REPORTS, AVAILABLE_MODULES } from '../constants';
import { SettingsContext } from './SettingsContext';
import { AuditLogContext } from './AuditLogContext';
import { AuthContext } from './AuthContext';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

export const ReportContext = createContext<ReportContextType | undefined>(undefined);

const LOCAL_KEY = 'vantage-reports';

export const ReportProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [reports, setReports] = useState<Report[]>([]);
    const settingsContext = useContext(SettingsContext);
    const auditLogContext = useContext(AuditLogContext);
    const authContext = useContext(AuthContext);

    useEffect(() => {
        if (!db) {
            const saved = localStorage.getItem(LOCAL_KEY);
            setReports(saved ? JSON.parse(saved) : MOCK_REPORTS);
            return;
        }
        const unsubscribe = onSnapshot(collection(db, 'reports'), (snap) => {
            const list: Report[] = [];
            snap.forEach(d => list.push({ id: d.id, ...d.data() } as Report));
            setReports(list);
        });
        return () => unsubscribe();
    }, [db, authContext?.user]);

    const persist = (newList: Report[]) => {
        setReports(newList);
        if (!db) localStorage.setItem(LOCAL_KEY, JSON.stringify(newList));
    };

    const addReport = useCallback(async (reportData: Omit<Report, 'id' | 'lastUpdated' | 'author' | 'modules' | 'snapshots'>, templateId: string) => {
        const id = `rep-${Date.now()}`;
        const newReport: Report = {
            id, ...reportData,
            author: authContext?.user?.name || 'Admin',
            lastUpdated: new Date().toISOString(),
            modules: [], snapshots: [], isArchived: false,
        };
        if (db) await setDoc(doc(db, 'reports', id), newReport);
        else persist([...reports, newReport]);
    }, [reports, authContext?.user]);

    const updateReport = useCallback(async (id: string, updates: Partial<Report>) => {
        if (db) await updateDoc(doc(db, 'reports', id), { ...updates, lastUpdated: new Date().toISOString() });
        else persist(reports.map(r => r.id === id ? { ...r, ...updates, lastUpdated: new Date().toISOString() } : r));
    }, [reports]);

    const deleteReport = useCallback(async (id: string) => {
        if (db) await deleteDoc(doc(db, 'reports', id));
        else persist(reports.filter(r => r.id !== id));
    }, [reports]);

    const value = useMemo(() => ({ reports, addReport, updateReport, deleteReport }), [reports, addReport, updateReport, deleteReport]);
    return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
};
