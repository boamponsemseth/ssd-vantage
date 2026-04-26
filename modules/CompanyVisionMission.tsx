

import React, { useState } from 'react';
import { VantageMode } from '../types';
import { PencilSquareIcon, CheckCircleIcon } from '../components/icons/IconComponents';
import { useModulePermissions } from '../hooks/useModulePermissions';

interface CompanyVisionMissionProps {
  mode: VantageMode;
  data: {
    vision?: string;
    mission?: string;
  };
  onDataChange: (data: any) => void;
}

export const CompanyVisionMission: React.FC<CompanyVisionMissionProps> = ({ mode, data, onDataChange }) => {
  const { vision = '', mission = '' } = data;
  const [isEditing, setIsEditing] = useState(false);
  const { canEditModuleData } = useModulePermissions();

  const handleDataChange = (field: 'vision' | 'mission', value: string) => {
    onDataChange({ ...data, [field]: value });
  };

  const isEditable = canEditModuleData;

  if (mode === 'editor' || isEditing) {
    return (
      <div className="space-y-6 relative">
        {mode === 'meeting' && (
            <button 
                onClick={() => setIsEditing(false)} 
                className="absolute top-0 right-0 text-green-600 hover:text-green-700 dark:text-green-400"
                title="Save Changes"
            >
                <CheckCircleIcon className="w-6 h-6" />
            </button>
        )}
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Company Vision</h4>
          <textarea
            value={vision}
            onChange={(e) => handleDataChange('vision', e.target.value)}
            rows={4}
            className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
            placeholder="Enter the company's vision statement..."
          />
        </div>
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Company Mission</h4>
          <textarea
            value={mission}
            onChange={(e) => handleDataChange('mission', e.target.value)}
            rows={4}
            className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
            placeholder="Enter the company's mission statement..."
          />
        </div>
      </div>
    );
  }

  // Meeting Mode
  return (
    <div className="grid md:grid-cols-2 gap-8 relative group">
        {mode === 'meeting' && isEditable && (
            <button 
                onClick={() => setIsEditing(true)} 
                className="absolute top-0 right-0 text-slate-400 hover:text-[--accent-600] opacity-0 group-hover:opacity-100 transition-opacity"
                title="Edit"
            >
                <PencilSquareIcon className="w-5 h-5" />
            </button>
        )}
      <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Company Vision</h4>
        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
          {vision || <span className="italic text-slate-400">No vision statement provided.</span>}
        </p>
      </div>
      <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Company Mission</h4>
        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
          {mission || <span className="italic text-slate-400">No mission statement provided.</span>}
        </p>
      </div>
    </div>
  );
};