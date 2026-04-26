import React, { createContext, useState, useEffect, ReactNode, useContext, useCallback } from 'react';
import { AssessmentContextType, AssessmentInstance, AuditLogActionType } from '../types';
import { MOCK_ASSESSMENT_INSTANCES } from '../constants';
import { SettingsContext } from './SettingsContext';
import { AuditLogContext } from './AuditLogContext';
import { AuthContext } from './AuthContext';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

export const AssessmentContext = createContext<AssessmentContextType | undefined>(undefined);

export const AssessmentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [assessments, setAssessments] = useState<AssessmentInstance[]>(MOCK_ASSESSMENT_INSTANCES);
    const settingsContext = useContext(SettingsContext);
    const auditLogContext = useContext(AuditLogContext);
    const authContext = useContext(AuthContext);

    const user = authContext?.user;

    // Sync Assessments from Firestore
    useEffect(() => {
        const firestore = db;
        if (!firestore || !user) {
            if (!user) setAssessments(MOCK_ASSESSMENT_INSTANCES);
            return;
        }

        const unsubscribe = onSnapshot(collection(firestore, 'assessments'), 
            (snapshot) => {
                const assessmentList: AssessmentInstance[] = [];
                snapshot.forEach((doc) => assessmentList.push({ id: doc.id, ...doc.data() } as AssessmentInstance));
                
                if (assessmentList.length === 0 && MOCK_ASSESSMENT_INSTANCES.length > 0) {
                    MOCK_ASSESSMENT_INSTANCES.forEach(async (a) => {
                        await setDoc(doc(firestore, 'assessments', a.id), a);
                    });
                } else {
                    setAssessments(assessmentList);
                }
            },
            (error) => {
                console.warn("Assessments listener restricted:", error.message);
            }
        );
        return () => unsubscribe();
    }, [db, user]);

    const addAssessment = useCallback(async (title: string, companyId: string, templateId: string) => {
        const template = settingsContext?.assessmentTemplates.find(t => t.id === templateId);
        if (!template) {
            alert("Selected template not found.");
            return;
        }

        const id = `asm-${Date.now()}`;
        const newAssessment: AssessmentInstance = {
            id,
            templateId,
            templateVersion: template.version,
            companyId,
            title,
            status: 'Not Started',
            createdAt: new Date().toISOString(),
            answers: [],
            hiddenItemIds: [],
        };
        
        if (db) {
            await setDoc(doc(db, 'assessments', id), newAssessment);
        } else {
            setAssessments(prev => [...prev, newAssessment]);
        }

        if (auditLogContext && authContext?.user) {
            auditLogContext.addLogEntry({
                actionType: AuditLogActionType.ASSESSMENT_CREATE,
                userId: authContext.user.id,
                companyId: companyId,
                details: `Created assessment "${title}" using template "${template.name}"`,
            });
        }
    }, [settingsContext?.assessmentTemplates, auditLogContext, authContext?.user]);

    const updateAssessment = useCallback(async (id: string, updates: Partial<AssessmentInstance>) => {
        if (db) {
            await updateDoc(doc(db, 'assessments', id), updates);
        } else {
            setAssessments(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
        }

        const assessment = assessments.find(a => a.id === id);
        if (auditLogContext && authContext?.user && assessment) {
            if (updates.status === 'Completed') {
                auditLogContext.addLogEntry({
                    actionType: AuditLogActionType.ASSESSMENT_UPDATE,
                    userId: authContext.user.id,
                    companyId: assessment.companyId,
                    details: `Completed assessment "${assessment.title}" with score ${updates.score}`,
                });
            }
        }
    }, [assessments, auditLogContext, authContext?.user]);

    const deleteAssessment = useCallback(async (id: string) => {
        if (window.confirm("Are you sure you want to delete this assessment? This action cannot be undone.")) {
            const assessmentToDelete = assessments.find(a => a.id === id);
            
            if (db) {
                await deleteDoc(doc(db, 'assessments', id));
            } else {
                setAssessments(prev => prev.filter(a => a.id !== id));
            }

            if (auditLogContext && authContext?.user && assessmentToDelete) {
                auditLogContext.addLogEntry({
                    actionType: AuditLogActionType.ASSESSMENT_DELETE,
                    userId: authContext.user.id,
                    companyId: assessmentToDelete.companyId,
                    details: `Deleted assessment "${assessmentToDelete.title}"`,
                });
            }
        }
    }, [assessments, auditLogContext, authContext?.user]);

    const value = {
        assessments,
        addAssessment,
        updateAssessment,
        deleteAssessment,
    };

    return (
        <AssessmentContext.Provider value={value}>
            {children}
        </AssessmentContext.Provider>
    );
};