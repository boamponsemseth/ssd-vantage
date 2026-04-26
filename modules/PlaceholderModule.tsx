import React from 'react';
import { ModuleType } from '../types';

interface PlaceholderModuleProps {
    moduleType: ModuleType;
}

export const PlaceholderModule: React.FC<PlaceholderModuleProps> = ({ moduleType }) => {
  return (
    <div className="text-center p-8 bg-slate-50 dark:bg-slate-700/50 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600">
      <h3 className="text-lg font-semibold text-slate-600 dark:text-slate-300">Module Under Construction</h3>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">The component for <code className="bg-slate-200 text-slate-800 px-1 py-0.5 rounded text-xs dark:bg-slate-600 dark:text-slate-200">{moduleType}</code> has not been implemented yet.</p>
    </div>
  );
};