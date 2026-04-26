import React from 'react';
import { useTheme } from '../hooks/useTheme';
import { useUserPreferences } from '../hooks/useUserPreferences';
import { Theme, AccentColor } from '../types';
import { XMarkIcon, MoonIcon, SunIcon } from './icons/IconComponents';

interface UserSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ACCENT_OPTIONS: { name: AccentColor, bgClass: string }[] = [
    { name: 'sky', bgClass: 'bg-sky-500' },
    { name: 'rose', bgClass: 'bg-rose-500' },
    { name: 'emerald', bgClass: 'bg-emerald-500' },
    { name: 'indigo', bgClass: 'bg-indigo-500' },
    { name: 'amber', bgClass: 'bg-amber-500' },
];

export const UserSettingsModal: React.FC<UserSettingsModalProps> = ({ isOpen, onClose }) => {
    const { theme, toggleTheme } = useTheme();
    const { accentColor, setAccentColor } = useUserPreferences();

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Appearance Settings</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
                        <XMarkIcon />
                    </button>
                </header>
                <div className="p-6 space-y-6">
                    {/* Theme Section */}
                    <div>
                        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Theme</h3>
                        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-700 rounded-lg">
                            <button onClick={() => theme === Theme.DARK && toggleTheme()} className={`flex items-center justify-center space-x-2 p-2 rounded-md text-sm font-semibold ${theme === Theme.LIGHT ? 'bg-white shadow text-[--accent-600]' : 'text-slate-600 dark:text-slate-300'}`}>
                                <SunIcon className="w-5 h-5"/>
                                <span>Light</span>
                            </button>
                            <button onClick={() => theme === Theme.LIGHT && toggleTheme()} className={`flex items-center justify-center space-x-2 p-2 rounded-md text-sm font-semibold ${theme === Theme.DARK ? 'bg-slate-600 shadow text-[--accent-400]' : 'text-slate-600 dark:text-slate-300'}`}>
                                <MoonIcon className="w-5 h-5"/>
                                <span>Dark</span>
                            </button>
                        </div>
                    </div>
                    {/* Accent Color Section */}
                    <div>
                        <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Accent Color</h3>
                        <div className="flex items-center space-x-3">
                            {ACCENT_OPTIONS.map(option => (
                                <button
                                    key={option.name}
                                    onClick={() => setAccentColor(option.name)}
                                    className={`w-8 h-8 rounded-full ${option.bgClass} transition-transform hover:scale-110 ${accentColor === option.name ? 'ring-2 ring-offset-2 ring-[--accent-500] dark:ring-offset-slate-800' : ''}`}
                                    aria-label={`Set accent color to ${option.name}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
