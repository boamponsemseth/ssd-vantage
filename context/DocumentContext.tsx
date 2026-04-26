
import React, { createContext, useState, useEffect, ReactNode, useContext, useCallback } from 'react';
import { DocumentContextType, Document, AuditLogActionType } from '../types';
import { MOCK_DOCUMENTS } from '../constants';
import { AuditLogContext } from './AuditLogContext';
import { AuthContext } from './AuthContext';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

export const DocumentContext = createContext<DocumentContextType | undefined>(undefined);

export const DocumentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [documents, setDocuments] = useState<Document[]>([]);
    const auditLogContext = useContext(AuditLogContext);
    const authContext = useContext(AuthContext);
    const user = authContext?.user;

    // Sync from Firestore
    useEffect(() => {
        if (!db || !user) {
            if (!user) setDocuments([]);
            return;
        }

        const unsubscribe = onSnapshot(collection(db, 'documents'), 
            (snapshot) => {
                const docList: Document[] = [];
                snapshot.forEach((fbDoc) => docList.push({ id: fbDoc.id, ...fbDoc.data() } as Document));
                
                if (docList.length === 0 && MOCK_DOCUMENTS.length > 0) {
                    MOCK_DOCUMENTS.forEach(async (d) => {
                        await setDoc(doc(db!, 'documents', d.id), d);
                    });
                } else {
                    setDocuments(docList);
                }
            },
            (error) => {
                console.warn("Documents listener restricted:", error.message);
            }
        );
        return () => unsubscribe();
    }, [db, user]);

    const addDocument = useCallback(async (docData: Omit<Document, 'id' | 'uploadedAt'>) => {
        const id = `doc-${Date.now()}`;
        const newDoc: Document = {
            id,
            uploadedAt: new Date().toISOString(),
            ...docData
        };
        
        if (db) {
            await setDoc(doc(db, 'documents', id), newDoc);
        } else {
            setDocuments(prev => [newDoc, ...prev]);
        }

        if (auditLogContext && authContext?.user) {
            auditLogContext.addLogEntry({
                actionType: AuditLogActionType.DOCUMENT_CREATE,
                userId: authContext.user.id,
                companyId: docData.companyId,
                details: `Uploaded document "${docData.title}"`,
            });
        }
    }, [auditLogContext, authContext?.user]);

    const deleteDocument = useCallback(async (id: string) => {
        const docToDelete = documents.find(d => d.id === id);
        
        if (db) {
            await deleteDoc(doc(db, 'documents', id));
        } else {
            setDocuments(prev => prev.filter(d => d.id !== id));
        }

        if (auditLogContext && authContext?.user && docToDelete) {
            auditLogContext.addLogEntry({
                actionType: AuditLogActionType.DOCUMENT_DELETE,
                userId: authContext.user.id,
                companyId: docToDelete.companyId,
                details: `Deleted document "${docToDelete.title}"`,
            });
        }
    }, [documents, auditLogContext, authContext?.user]);

    const updateDocument = useCallback(async (id: string, updates: Partial<Document>) => {
        if (db) {
            await updateDoc(doc(db, 'documents', id), updates);
        } else {
            setDocuments(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
        }
        
        const d = documents.find(doc => doc.id === id);
        if (auditLogContext && authContext?.user && d) {
             auditLogContext.addLogEntry({
                actionType: AuditLogActionType.DOCUMENT_UPDATE,
                userId: authContext.user.id,
                companyId: d.companyId,
                details: `Updated document "${d.title}"`,
            });
        }
    }, [documents, auditLogContext, authContext?.user]);

    const value = {
        documents,
        addDocument,
        deleteDocument,
        updateDocument
    };

    return (
        <DocumentContext.Provider value={value}>
            {children}
        </DocumentContext.Provider>
    );
};
