import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { AccentColor, UserPreferencesContextType } from '../types';

// Define color palettes
const ACCENT_COLORS: Record<AccentColor, Record<string, string>> = {
    sky: {
      '--accent-100': '#e0f2fe',
      '--accent-400': '#7dd3fc',
      '--accent-500': '#38bdf8',
      '--accent-600': '#0284c7',
      '--accent-700': '#0369a1',
      '--accent-900': '#0c4a6e',
      '--accent-900-50': 'rgba(12, 74, 110, 0.5)',
    },
    rose: {
      '--accent-100': '#ffe4e6',
      '--accent-400': '#fb7185',
      '--accent-500': '#f43f5e',
      '--accent-600': '#e11d48',
      '--accent-700': '#be123c',
      '--accent-900': '#881337',
      '--accent-900-50': 'rgba(136, 19, 55, 0.5)',
    },
    emerald: {
      '--accent-100': '#d1fae5',
      '--accent-400': '#6ee7b7',
      '--accent-500': '#10b981',
      '--accent-600': '#059669',
      '--accent-700': '#047857',
      '--accent-900': '#064e3b',
      '--accent-900-50': 'rgba(6, 78, 59, 0.5)',
    },
    indigo: {
      '--accent-100': '#e0e7ff',
      '--accent-400': '#818cf8',
      '--accent-500': '#6366f1',
      '--accent-600': '#4f46e5',
      '--accent-700': '#4338ca',
      '--accent-900': '#312e81',
      '--accent-900-50': 'rgba(49, 46, 129, 0.5)',
    },
    amber: {
      '--accent-100': '#fef3c7',
      '--accent-400': '#fbbf24',
      '--accent-500': '#f59e0b',
      '--accent-600': '#d97706',
      '--accent-700': '#b45309',
      '--accent-900': '#78350f',
      '--accent-900-50': 'rgba(120, 53, 15, 0.5)',
    },
};

export const UserPreferencesContext = createContext<UserPreferencesContextType | undefined>(undefined);

export const UserPreferencesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [accentColor, setAccentColor] = useState<AccentColor>(() => {
        const storedColor = localStorage.getItem('accentColor');
        // FIX: Validate the value from localStorage before casting it to AccentColor.
        // This prevents runtime errors if the stored value is not a valid accent color.
        // The `in` operator acts as a type guard for the keys of an object.
        if (storedColor && storedColor in ACCENT_COLORS) {
            return storedColor as AccentColor;
        }
        return 'sky';
    });

    useEffect(() => {
        const root = document.documentElement;
        const palette = ACCENT_COLORS[accentColor];
        for (const [key, value] of Object.entries(palette)) {
            // FIX: Cast value to string to satisfy setProperty's type requirement.
            // This resolves a potential type inference issue where 'value' could be seen as 'unknown'.
            root.style.setProperty(key, value as string);
        }
        localStorage.setItem('accentColor', accentColor);
    }, [accentColor]);

    return (
        <UserPreferencesContext.Provider value={{ accentColor, setAccentColor }}>
            {children}
        </UserPreferencesContext.Provider>
    );
};