
import React, { createContext, useState, useEffect, ReactNode, useCallback, useContext, useMemo } from 'react';
import { LogContextType, LogItem, AuditLogActionType } from '../types';
import { MOCK_LOG_ITEMS } from '../constants';
import { AuditLogContext } from './AuditLogContext';
import { AuthContext } from './AuthContext';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

export const LogContext = createContext<LogContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'vantage-log';

export const LogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [logItems, setLogItems] = useState<LogItem[]>(MOCK_LOG_ITEMS);
    const auditLogContext = useContext(AuditLogContext);
    const authContext = useContext(AuthContext);
    const user = authContext?.user;

    // Sync from Firestore
    useEffect(() => {
        const firestore = db;
        if (!firestore || !user) {
            if (!user) {
                const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
                if (stored) {
                    try {
                        setLogItems(JSON.parse(stored));
                    } catch (e) {
                        setLogItems(MOCK_LOG_ITEMS);
                    }
                }
            }
            return;
        }

        const unsubscribe = onSnapshot(collection(firestore, 'logItems'), 
            (snapshot) => {
                const itemsList: LogItem[] = [];
                snapshot.forEach((doc) => itemsList.push({ id: doc.id, ...doc.data() } as LogItem));
                
                if (itemsList.length === 0 && MOCK_LOG_ITEMS.length > 0) {
                    MOCK_LOG_ITEMS.forEach(async (item) => {
                        await setDoc(doc(firestore, 'logItems', item.id), item);
                    });
                } else {
                    setLogItems(itemsList);
                }
            },
            (error) => {
                console.warn("LogItems listener restricted:", error.message);
            }
        );
        return () => unsubscribe();
    }, [db, user]);

    // Local Storage Backup
    useEffect(() => {
        if (!db) {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(logItems));
        }
    }, [logItems]);

    const addLogItem = useCallback(async (itemData: Omit<LogItem, 'id'>) => {
        const id = `log-${Date.now()}`;
        const newItem: LogItem = { id, ...itemData };
        
        if (db) {
            await setDoc(doc(db, 'logItems', id), newItem);
        } else {
            setLogItems(prev => [newItem, ...prev]);
        }

        if (auditLogContext && authContext?.user) {
            auditLogContext.addLogEntry({
                actionType: AuditLogActionType.LOG_ITEM_CREATE,
                userId: authContext.user.id,
                companyId: authContext.user.companyId || 'sp-global', 
                details: `Created ${newItem.type}: "${newItem.content.substring(0, 50)}${newItem.content.length > 50 ? '...' : ''}"`,
            });
        }
    }, [auditLogContext, authContext?.user]);

    const updateLogItem = useCallback(async (id: string, updates: Partial<LogItem>) => {
        if (db) {
            await updateDoc(doc(db, 'logItems', id), updates);
        } else {
            setLogItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
        }
        
        if (auditLogContext && authContext?.user && Object.keys(updates).length > 0) {
             auditLogContext.addLogEntry({
                actionType: AuditLogActionType.LOG_ITEM_UPDATE,
                userId: authContext.user.id,
                companyId: authContext.user.companyId || 'sp-global',
                details: `Updated Log Item (ID: ${id})`,
            });
        }
    }, [auditLogContext, authContext?.user]);

    const deleteLogItem = useCallback(async (id: string) => {
        const itemToDelete = logItems.find(i => i.id === id);
        
        if (db) {
            await deleteDoc(doc(db, 'logItems', id));
        } else {
            setLogItems(prev => prev.filter(item => item.id !== id));
        }

        if (auditLogContext && authContext?.user && itemToDelete) {
            auditLogContext.addLogEntry({
                actionType: AuditLogActionType.LOG_ITEM_DELETE,
                userId: authContext.user.id,
                companyId: authContext.user.companyId || 'sp-global',
                details: `Deleted ${itemToDelete.type}: "${itemToDelete.content.substring(0, 50)}..."`,
            });
        }
    }, [logItems, auditLogContext, authContext?.user]);

    const value = useMemo(() => ({
        logItems,
        addLogItem,
        updateLogItem,
        deleteLogItem,
    }), [logItems, addLogItem, updateLogItem, deleteLogItem]);

    return (
        <LogContext.Provider value={value}>
            {children}
        </LogContext.Provider>
    );
};
