
import React, { useState } from 'react';
import { VantageMode } from '../types';
import { PencilSquareIcon, CheckCircleIcon } from '../components/icons/IconComponents';
import { useModulePermissions } from '../hooks/useModulePermissions';

interface CompanyDetailsProps {
  mode: VantageMode;
  data: {
    internalCulture?: string;
    externalPerception?: string;
    clientEngagement?: string;
    revenueGeneration?: string;
  };
  onDataChange: (data: any) => void;
}

export const CompanyDetails: React.FC<CompanyDetailsProps> = ({ mode, data, onDataChange }) => {
  const { internalCulture = '', externalPerception = '', clientEngagement = '', revenueGeneration = '' } = data;
  const [isEditing, setIsEditing] = useState(false);
  const { canEditModuleData } = useModulePermissions();

  const handleDataChange = (field: string, value: string) => {
    onDataChange({ ...data, [field]: value });
  };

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
          <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Internal Culture</h4>
          <textarea
            value={internalCulture}
            onChange={(e) => handleDataChange('internalCulture', e.target.value)}
            rows={3}
            className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
            placeholder="Describe the internal culture..."
          />
        </div>
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">External Perception</h4>
          <textarea
            value={externalPerception}
            onChange={(e) => handleDataChange('externalPerception', e.target.value)}
            rows={3}
            className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
            placeholder="Describe external perception..."
          />
        </div>
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Client Engagement</h4>
          <textarea
            value={clientEngagement}
            onChange={(e) => handleDataChange('clientEngagement', e.target.value)}
            rows={3}
            className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
            placeholder="Describe client engagement..."
          />
        </div>
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Revenue Generation</h4>
          <textarea
            value={revenueGeneration}
            onChange={(e) => handleDataChange('revenueGeneration', e.target.value)}
            rows={3}
            className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
            placeholder="Describe revenue generation..."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-6 relative group">
        {mode === 'meeting' && canEditModuleData && (
            <button
                onClick={() => setIsEditing(true)}
                className="absolute top-0 right-0 text-slate-400 hover:text-[--accent-600] opacity-0 group-hover:opacity-100 transition-opacity"
                title="Edit"
            >
                <PencilSquareIcon className="w-5 h-5" />
            </button>
        )}
      <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Internal Culture</h4>
        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
          {internalCulture || <span className="italic text-slate-400">No information provided.</span>}
        </p>
      </div>
      <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">External Perception</h4>
        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
          {externalPerception || <span className="italic text-slate-400">No information provided.</span>}
        </p>
      </div>
      <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Client Engagement</h4>
        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
          {clientEngagement || <span className="italic text-slate-400">No information provided.</span>}
        </p>
      </div>
      <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
        <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">Revenue Generation</h4>
        <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
          {revenueGeneration || <span className="italic text-slate-400">No information provided.</span>}
        </p>
      </div>
    </div>
  );
};
