
import React, { createContext, useState, useEffect, ReactNode, useCallback, useMemo, useContext } from 'react';
import { AuditLogContextType, AuditLogEntry } from '../types';
import { MOCK_AUDIT_LOG_ENTRIES } from '../constants';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, query, orderBy, limit } from 'firebase/firestore';
import { AuthContext } from './AuthContext';

export const AuditLogContext = createContext<AuditLogContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'vantage-audit-log';

export const AuditLogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [logEntries, setLogEntries] = useState<AuditLogEntry[]>([]);
    const authContext = useContext(AuthContext);
    const user = authContext?.user;

    // Sync from Firestore (Limit to 500 for performance)
    useEffect(() => {
        const firestore = db;
        if (!firestore || !user) {
            if (!user) {
                const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
                if (stored) {
                    try {
                        setLogEntries(JSON.parse(stored));
                    } catch (e) {
                        setLogEntries(MOCK_AUDIT_LOG_ENTRIES);
                    }
                }
            }
            return;
        }

        const q = query(collection(firestore, 'auditLogs'), orderBy('timestamp', 'desc'), limit(500));
        const unsubscribe = onSnapshot(q, 
            (snapshot) => {
                const entries: AuditLogEntry[] = [];
                snapshot.forEach((doc) => entries.push({ id: doc.id, ...doc.data() } as AuditLogEntry));
                setLogEntries(entries);
            },
            (error) => {
                console.warn("AuditLog listener restricted:", error.message);
            }
        );
        return () => unsubscribe();
    }, [db, user]);

    const addLogEntry = useCallback(async (entryData: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
        const id = `al-${Date.now()}`;
        const newEntry: AuditLogEntry = {
            id,
            timestamp: new Date().toISOString(),
            ...entryData,
        };
        
        if (db) {
            await setDoc(doc(db, 'auditLogs', id), newEntry).catch(e => console.error("Audit log failed:", e));
        } else {
            setLogEntries(prev => [newEntry, ...prev]);
            const currentLocal = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([newEntry, ...currentLocal].slice(0, 500)));
        }
    }, []);

    const value = useMemo(() => ({
        logEntries,
        addLogEntry,
    }), [logEntries, addLogEntry]);

    return (
        <AuditLogContext.Provider value={value}>
            {children}
        </AuditLogContext.Provider>
    );
};
