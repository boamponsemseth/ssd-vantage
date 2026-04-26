
import React, { useState, useRef, useEffect } from 'react';
import { useNotification } from '../hooks/useNotification';
import { BellIcon, BellSlashIcon, Cog6ToothIcon, CheckCircleIcon, XMarkIcon, ExclamationTriangleIcon, ClipboardDocumentCheckIcon, DocumentTextIcon } from './icons/IconComponents';
import { NotificationType } from '../types';

const NotificationItem: React.FC<{ notification: any; onRead: (id: string) => void }> = ({ notification, onRead }) => {
    const isUnread = !notification.read;
    
    let Icon = BellIcon;
    let colorClass = 'text-slate-500';
    let bgClass = 'bg-slate-100 dark:bg-slate-700';

    switch (notification.type) {
        case NotificationType.RISK_CRITICAL:
            Icon = ExclamationTriangleIcon;
            colorClass = 'text-red-500';
            bgClass = 'bg-red-50 dark:bg-red-900/20';
            break;
        case NotificationType.TASK_ASSIGNED:
            Icon = ClipboardDocumentCheckIcon;
            colorClass = 'text-blue-500';
            bgClass = 'bg-blue-50 dark:bg-blue-900/20';
            break;
        case NotificationType.REPORT_PUBLISHED:
            Icon = DocumentTextIcon;
            colorClass = 'text-green-500';
            bgClass = 'bg-green-50 dark:bg-green-900/20';
            break;
        default:
            Icon = BellIcon;
    }

    return (
        <div 
            onClick={() => onRead(notification.id)}
            className={`p-3 border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors ${isUnread ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
        >
            <div className="flex items-start gap-3">
                <div className={`p-2 rounded-full flex-shrink-0 ${bgClass} ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className={`text-sm ${isUnread ? 'font-semibold text-slate-800 dark:text-slate-100' : 'text-slate-600 dark:text-slate-300'}`}>
                        {notification.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {notification.message}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        {new Date(notification.timestamp).toLocaleString()}
                    </p>
                </div>
                {isUnread && <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>}
            </div>
        </div>
    );
};

export const NotificationCenter: React.FC = () => {
    const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll, preferences, updatePreferences } = useNotification();
    const [isOpen, setIsOpen] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setShowSettings(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleOpen = () => {
        setIsOpen(!isOpen);
        if (isOpen) setShowSettings(false);
    };

    return (
        <div className="relative" ref={menuRef}>
            <button 
                onClick={toggleOpen}
                className="relative p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors focus:outline-none"
            >
                <BellIcon className="w-6 h-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-white dark:border-slate-900"></span>
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl z-50 border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[500px]">
                    {/* Header */}
                    <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                        <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                            {showSettings ? 'Notification Settings' : 'Notifications'}
                        </h3>
                        <div className="flex items-center space-x-1">
                            {!showSettings && unreadCount > 0 && (
                                <button 
                                    onClick={markAllAsRead} 
                                    className="p-1.5 text-slate-500 hover:text-green-600 dark:text-slate-400 dark:hover:text-green-400 rounded-md transition-colors"
                                    title="Mark all as read"
                                >
                                    <CheckCircleIcon className="w-4 h-4" />
                                </button>
                            )}
                            <button 
                                onClick={() => setShowSettings(!showSettings)} 
                                className={`p-1.5 rounded-md transition-colors ${showSettings ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'}`}
                                title="Settings"
                            >
                                <Cog6ToothIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto">
                        {showSettings ? (
                            <div className="p-4 space-y-4">
                                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Manage which alerts you want to receive.</p>
                                <label className="flex items-center justify-between cursor-pointer">
                                    <span className="text-sm text-slate-700 dark:text-slate-200">Task Assignments</span>
                                    <input 
                                        type="checkbox" 
                                        checked={preferences[NotificationType.TASK_ASSIGNED]} 
                                        onChange={e => updatePreferences({ [NotificationType.TASK_ASSIGNED]: e.target.checked })} 
                                        className="toggle-checkbox h-5 w-5 rounded border-gray-300 text-[--accent-600] focus:ring-[--accent-500]"
                                    />
                                </label>
                                <label className="flex items-center justify-between cursor-pointer">
                                    <span className="text-sm text-slate-700 dark:text-slate-200">Risk Alerts (Critical)</span>
                                    <input 
                                        type="checkbox" 
                                        checked={preferences[NotificationType.RISK_CRITICAL]} 
                                        onChange={e => updatePreferences({ [NotificationType.RISK_CRITICAL]: e.target.checked })} 
                                        className="toggle-checkbox h-5 w-5 rounded border-gray-300 text-[--accent-600] focus:ring-[--accent-500]"
                                    />
                                </label>
                                <label className="flex items-center justify-between cursor-pointer">
                                    <span className="text-sm text-slate-700 dark:text-slate-200">Report Updates</span>
                                    <input 
                                        type="checkbox" 
                                        checked={preferences[NotificationType.REPORT_PUBLISHED]} 
                                        onChange={e => updatePreferences({ [NotificationType.REPORT_PUBLISHED]: e.target.checked })} 
                                        className="toggle-checkbox h-5 w-5 rounded border-gray-300 text-[--accent-600] focus:ring-[--accent-500]"
                                    />
                                </label>
                                <label className="flex items-center justify-between cursor-pointer">
                                    <span className="text-sm text-slate-700 dark:text-slate-200">General Updates</span>
                                    <input 
                                        type="checkbox" 
                                        checked={preferences[NotificationType.GENERAL]} 
                                        onChange={e => updatePreferences({ [NotificationType.GENERAL]: e.target.checked })} 
                                        className="toggle-checkbox h-5 w-5 rounded border-gray-300 text-[--accent-600] focus:ring-[--accent-500]"
                                    />
                                </label>
                            </div>
                        ) : (
                            notifications.length > 0 ? (
                                <div>
                                    {notifications.map(n => (
                                        <NotificationItem key={n.id} notification={n} onRead={markAsRead} />
                                    ))}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 text-slate-400 dark:text-slate-500">
                                    <BellSlashIcon className="w-12 h-12 mb-2 opacity-50" />
                                    <p className="text-sm">No notifications</p>
                                </div>
                            )
                        )}
                    </div>

                    {/* Footer */}
                    {!showSettings && notifications.length > 0 && (
                        <div className="p-2 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                            <button 
                                onClick={clearAll} 
                                className="w-full text-center text-xs text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 py-1 transition-colors"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
