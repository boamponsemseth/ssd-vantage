
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useStoryboard } from '../hooks/useStoryboard';
import { VantageMode, PermissionMatrix } from '../types';
import { CameraIcon, BuildingOfficeIcon, ArrowDownTrayIcon, PlayIcon, ArrowsRightLeftIcon } from './icons/IconComponents';
import { useReports } from '../hooks/useReports';
import { useCompany } from '../hooks/useCompany';
import { usePermissions } from '../hooks/useSettings';
import { useAuth } from '../hooks/useAuth';
import { ReportDiffModal } from './ReportDiffModal';

interface StoryboardHeaderProps {
    onBack?: () => void;
    isVantagePage?: boolean;
}

const SnapshotsMenu: React.FC = () => {
  const { snapshots, createSnapshot, viewSnapshot, activeSnapshotId } = useStoryboard();
  const [newSnapshotName, setNewSnapshotName] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCreateSnapshot = () => {
    createSnapshot(newSnapshotName);
    setNewSnapshotName('');
    setIsOpen(false);
  };
  
  const handleViewSnapshot = (id: string | null) => {
    viewSnapshot(id);
    setIsOpen(false);
  }

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center px-4 py-1.5 text-sm font-semibold rounded-md transition-all duration-200 bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
      >
        <CameraIcon className="w-4 h-4 mr-2" />
        Snapshots
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-lg shadow-xl z-20 border border-slate-200 dark:border-slate-700">
          <div className="p-3 border-b border-slate-200 dark:border-slate-700">
            <h4 className="font-semibold text-slate-700 dark:text-slate-200 text-sm mb-2">Create New Snapshot</h4>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Snapshot name..."
                value={newSnapshotName}
                onChange={(e) => setNewSnapshotName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateSnapshot()}
                className="w-full px-2 py-1.5 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[--accent-500] dark:bg-slate-700 dark:border-slate-600 dark:text-slate-100"
              />
              <button 
                onClick={handleCreateSnapshot}
                className="px-3 py-1.5 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700] disabled:opacity-50"
                disabled={!newSnapshotName.trim()}
              >
                Create
              </button>
            </div>
          </div>
          <div className="p-1 max-h-60 overflow-y-auto">
            <h4 className="font-semibold text-slate-700 dark:text-slate-300 text-xs px-2 py-1 uppercase">Versions</h4>
            <ul>
                <li 
                    className={`px-2 py-1.5 text-sm rounded-md cursor-pointer ${!activeSnapshotId ? 'bg-[--accent-100] text-[--accent-700] font-semibold dark:bg-[--accent-900-50] dark:text-[--accent-400]' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                    onClick={() => handleViewSnapshot(null)}
                >
                    Live Board
                </li>
              {snapshots.map(s => (
                <li 
                  key={s.id}
                  className={`px-2 py-1.5 text-sm rounded-md cursor-pointer ${activeSnapshotId === s.id ? 'bg-[--accent-100] text-[--accent-700] font-semibold dark:bg-[--accent-900-50] dark:text-[--accent-400]' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                  onClick={() => handleViewSnapshot(s.id)}
                >
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{new Date(s.createdAt).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

const EditableReportTitle: React.FC<{ reportId: string, title: string }> = ({ reportId, title }) => {
    const { updateReport } = useReports();
    const [currentTitle, setCurrentTitle] = useState(title);

    const handleBlur = () => {
        if (currentTitle.trim() && currentTitle !== title) {
            updateReport(reportId, { title: currentTitle });
        } else {
            setCurrentTitle(title);
        }
    };

    return (
        <input
            type="text"
            value={currentTitle}
            onChange={e => setCurrentTitle(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={e => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            className="text-2xl font-bold text-slate-800 dark:text-slate-50 w-full bg-transparent focus:outline-none focus:bg-slate-100 dark:focus:bg-slate-700 rounded-md p-1 -m-1"
        />
    );
};

export const StoryboardHeader: React.FC<StoryboardHeaderProps> = ({ onBack, isVantagePage }) => {
  const { reportId, mode, setMode, activeSnapshotId, viewSnapshot, snapshots, setIsPresentationMode, modules } = useStoryboard();
  const { reports } = useReports();
  const { impersonatedUserId, companies, activeCompanyId, setActiveCompanyId } = useCompany();
  const permissions = usePermissions();
  const { user } = useAuth();
  
  const [isDiffModalOpen, setIsDiffModalOpen] = useState(false);

  const isServiceProvider = !impersonatedUserId;

  const isReadOnly = !permissions.canEditStoryboard || !!activeSnapshotId;


  const handleModeChange = (newMode: VantageMode) => {
    if (isReadOnly) return;
    setMode(newMode);
  };
  
  const handleExportPdf = () => {
      window.print();
  };
  
  const report = reports.find(r => r.id === reportId);
  const activeSnapshot = snapshots.find(s => s.id === activeSnapshotId);
  const title = report ? report.title : "Storyboard";

  return (
    <header className="bg-white dark:bg-slate-900 p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center shadow-sm z-10 relative no-print">
      {activeSnapshotId && (
        <div className="absolute top-0 left-0 right-0 h-full bg-amber-100 dark:bg-amber-900/50 bg-opacity-50 flex items-center justify-center px-4">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
              Viewing Snapshot: <span className="font-bold">{activeSnapshot?.name}</span>
            </p>
            <button 
                onClick={() => viewSnapshot(null)}
                className="ml-4 px-3 py-1 bg-white text-amber-800 text-xs font-bold rounded-full border border-amber-300 hover:bg-amber-50 dark:bg-amber-800/50 dark:text-amber-100 dark:border-amber-700 dark:hover:bg-amber-800/80"
            >
                Return to Live Board
            </button>
        </div>
      )}

      <div className={`flex items-center space-x-4 flex-1 min-w-0 mr-4 ${activeSnapshotId ? 'opacity-25 pointer-events-none' : ''}`}>
        {onBack && !isVantagePage && (
            <button onClick={onBack} className="text-sm font-semibold text-[--accent-600] hover:underline">
                &larr; Back to Reports
            </button>
        )}
        <div className="flex-1 min-w-0">
          {mode === 'editor' && reportId && !isReadOnly ? (
            <EditableReportTitle reportId={reportId} title={title} />
          ) : (
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-50 truncate">{title}</h1>
          )}
        </div>
         {isServiceProvider && isVantagePage && (
            <div className="flex items-center space-x-2 flex-shrink-0">
                <label htmlFor="company-switcher-header" className="text-sm font-medium text-slate-600 dark:text-slate-300 hidden sm:block">Client:</label>
                <select
                    id="company-switcher-header"
                    value={activeCompanyId || ''}
                    onChange={(e) => setActiveCompanyId(e.target.value)}
                    className="p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                    aria-label="Switch company Vantage report"
                >
                    {companies.map(company => (
                        <option key={company.id} value={company.id}>{company.name}</option>
                    ))}
                </select>
            </div>
        )}
      </div>
      <div className="flex items-center space-x-4">
        {permissions.canExportReports && (
            <button
                onClick={handleExportPdf}
                className="flex items-center px-3 py-1.5 text-sm font-semibold bg-slate-100 text-slate-700 rounded-md hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
                title="Export to PDF"
            >
                <ArrowDownTrayIcon className="w-4 h-4 mr-1.5" />
                Export
            </button>
        )}
        {snapshots.length > 0 && (
            <button
                onClick={() => setIsDiffModalOpen(true)}
                className="flex items-center px-3 py-1.5 text-sm font-semibold bg-indigo-50 text-indigo-600 rounded-md hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50 transition-colors"
                title="Compare Versions"
            >
                <ArrowsRightLeftIcon className="w-4 h-4 mr-1.5" />
                Compare
            </button>
        )}
        <button
            onClick={() => setIsPresentationMode(true)}
            className="flex items-center px-3 py-1.5 text-sm font-semibold bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors shadow-sm"
            title="Start Presentation"
        >
            <PlayIcon className="w-4 h-4 mr-1.5" />
            Present
        </button>
        {!isReadOnly && permissions.canCreateSnapshots && <SnapshotsMenu />}
        {!isReadOnly && permissions.canEnterEditorMode && (
            <div className={`flex items-center space-x-2 bg-slate-200 dark:bg-slate-800 p-1 rounded-lg`}>
            <button
                onClick={() => handleModeChange('editor')}
                className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all duration-200 ${
                mode === 'editor' ? 'bg-white dark:bg-slate-700 text-[--accent-600] dark:text-[--accent-400] shadow' : 'text-slate-600 dark:text-slate-300'
                }`}
            >
                Editor Mode
            </button>
            <button
                onClick={() => handleModeChange('meeting')}
                className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all duration-200 ${
                mode === 'meeting' ? 'bg-white dark:bg-slate-700 text-[--accent-600] dark:text-[--accent-400] shadow' : 'text-slate-600 dark:text-slate-300'
                }`}
            >
                Meeting Mode
            </button>
            </div>
        )}
      </div>
      <ReportDiffModal 
        isOpen={isDiffModalOpen} 
        onClose={() => setIsDiffModalOpen(false)} 
        currentModules={modules}
        snapshots={snapshots}
      />
    </header>
  );
};
