import React from 'react';

interface PlaceholderPageProps {
  title: string;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title }) => {
  return (
    <div className="flex items-center justify-center h-full w-full bg-slate-100 dark:bg-slate-900">
      <div className="text-center p-8 bg-white dark:bg-slate-800 rounded-lg shadow-xl">
        <h1 className="text-4xl font-bold text-slate-700 dark:text-slate-200">{title}</h1>
        <p className="mt-4 text-slate-500 dark:text-slate-400">This page is under construction.</p>
      </div>
    </div>
  );
};