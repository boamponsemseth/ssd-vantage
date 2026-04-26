
import React, { createContext, useState, useEffect, ReactNode, useContext, useCallback } from 'react';
import { Notification, NotificationType, NotificationPreferences, NotificationContextType } from '../types';
import { AuthContext } from './AuthContext';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, query, where, deleteDoc, getDocs } from 'firebase/firestore';

export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const DEFAULT_PREFERENCES: NotificationPreferences = {
    [NotificationType.TASK_ASSIGNED]: true,
    [NotificationType.RISK_CRITICAL]: true,
    [NotificationType.REPORT_PUBLISHED]: true,
    [NotificationType.GENERAL]: true,
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useContext(AuthContext)!;
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);

    // 1. Sync User Preferences
    useEffect(() => {
        if (!db || !user) return;

        const unsubscribe = onSnapshot(doc(db, 'userPreferences', user.id), 
            (snapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.data();
                    if (data.notificationPrefs) {
                        setPreferences({ ...DEFAULT_PREFERENCES, ...data.notificationPrefs });
                    }
                } else {
                    setDoc(doc(db!, 'userPreferences', user.id), { notificationPrefs: DEFAULT_PREFERENCES });
                }
            },
            (error) => {
                console.warn("User prefs listener restricted:", error.message);
            }
        );

        return () => unsubscribe();
    }, [db, user]);

    // 2. Sync User Notifications
    useEffect(() => {
        if (!db || !user) {
            if (!user) setNotifications([]);
            return;
        }

        const q = query(collection(db, 'notifications'), where('userId', '==', user.id));
        const unsubscribe = onSnapshot(q, 
            (snapshot) => {
                const notifs: Notification[] = [];
                snapshot.forEach((fDoc) => notifs.push({ id: fDoc.id, ...fDoc.data() } as Notification));
                setNotifications(notifs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
            },
            (error) => {
                console.warn("Notifications listener restricted:", error.message);
            }
        );

        return () => unsubscribe();
    }, [db, user]);

    const addNotification = useCallback(async (data: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
        if (!db) return;

        const id = `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newNotification: Notification = {
            id,
            timestamp: new Date().toISOString(),
            read: false,
            ...data,
        };
        
        await setDoc(doc(db, 'notifications', id), newNotification);
    }, []);

    const markAsRead = useCallback(async (id: string) => {
        if (!db) return;
        await updateDoc(doc(db, 'notifications', id), { read: true });
    }, []);

    const markAllAsRead = useCallback(async () => {
        if (!db || !user) return;
        const unread = notifications.filter(n => !n.read);
        const promises = unread.map(n => updateDoc(doc(db!, 'notifications', n.id), { read: true }));
        await Promise.all(promises);
    }, [notifications, user]);

    const clearAll = useCallback(async () => {
        if (!db || !user) return;
        const promises = notifications.map(n => deleteDoc(doc(db!, 'notifications', n.id)));
        await Promise.all(promises);
    }, [notifications, user]);

    const updatePreferences = useCallback(async (prefs: Partial<NotificationPreferences>) => {
        if (!db || !user) return;
        const newPrefs = { ...preferences, ...prefs };
        await updateDoc(doc(db, 'userPreferences', user.id), { notificationPrefs: newPrefs });
    }, [preferences, user]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const value = {
        notifications,
        unreadCount,
        preferences,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearAll,
        updatePreferences,
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};
