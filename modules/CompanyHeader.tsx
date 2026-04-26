
import React, { useEffect } from 'react';
import { VantageMode } from '../types';
import { useStoryboard } from '../hooks/useStoryboard';
import { useCompany } from '../hooks/useCompany';
import { useReports } from '../hooks/useReports';
import { BuildingOfficeIcon } from '../components/icons/IconComponents';

interface CompanyHeaderProps {
  mode: VantageMode;
  data: {
    clientName?: string;
    logoUrl?: string;
    byLine?: string;
    showDate?: boolean;
    dateType?: 'dynamic' | 'static';
    staticDate?: string;
  };
  onDataChange: (data: any) => void;
}

export const CompanyHeader: React.FC<CompanyHeaderProps> = ({ mode, data, onDataChange }) => {
  const { activeSnapshotId, snapshots, reportId } = useStoryboard();
  const { reports } = useReports();
  const { companies } = useCompany();

  // Resolve the company associated with this report
  const report = reports.find(r => r.id === reportId);
  const company = companies.find(c => c.id === report?.companyId);

  const { 
    logoUrl = '',
    clientName = 'Innovate Corp',
    byLine = 'by Starstream Data',
    showDate = true,
    dateType = 'dynamic',
    staticDate = new Date().toISOString().split('T')[0],
  } = data;

  // Sync logo from Company Profile
  useEffect(() => {
    // Only sync if we are NOT viewing a snapshot (live mode) AND we have a valid company
    if (!activeSnapshotId && company) {
        // Always keep the module data synced with company profile
        if (company.logoUrl !== logoUrl) {
            onDataChange({ ...data, logoUrl: company.logoUrl });
        }
    }
  }, [activeSnapshotId, company, logoUrl, data, onDataChange]);

  const getDisplayDate = () => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    if (activeSnapshotId) {
      const snapshot = snapshots.find(s => s.id === activeSnapshotId);
      return snapshot ? new Date(snapshot.createdAt).toLocaleDateString('en-US', options) : 'Snapshot Date';
    }
    if (dateType === 'static' && staticDate) {
        return new Date(`${staticDate}T00:00:00`).toLocaleDateString('en-US', options);
    }
    return new Date().toLocaleDateString('en-US', options);
  };

  const handleDataChange = (field: keyof CompanyHeaderProps['data'], value: string | boolean) => {
    onDataChange({ ...data, [field]: value });
  };

  const MeetingViewContent = () => (
    <div className="text-center flex flex-col items-center space-y-4">
      {byLine && <p className="text-lg font-medium text-slate-600 dark:text-slate-300">{byLine}</p>}
      <div className="h-16 flex items-center justify-center">
        {logoUrl ? (
          <img src={logoUrl} alt="Client Logo" className="max-h-16 object-contain" />
        ) : (
          <div className="w-48 h-12 bg-slate-200 dark:bg-slate-700 rounded-md flex items-center justify-center text-sm text-slate-500">
            {company?.name || 'Client'} Logo
          </div>
        )}
      </div>
      <p className="text-xl font-semibold text-slate-700 dark:text-slate-200">{clientName}</p>
      {showDate && <p className="text-md text-slate-500 dark:text-slate-400 -mt-2">{getDisplayDate()}</p>}
    </div>
  );

  if (mode === 'editor') {
    return (
      <div className="grid md:grid-cols-2 gap-8 items-start">
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Configuration</h4>
          <div className="space-y-4">
              
              {/* Logo Source Indicator */}
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-100 dark:border-blue-800 flex items-start space-x-3">
                  <BuildingOfficeIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Logo Source: Company Profile</p>
                      <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                          The client logo is automatically synced from the company settings for <strong>{company?.name || 'this client'}</strong>.
                      </p>
                  </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Client Name (Display)</label>
                <input
                    type="text"
                    value={clientName}
                    onChange={(e) => handleDataChange('clientName', e.target.value)}
                    className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                    placeholder="Enter client company name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">By-line Text</label>
                <input
                    type="text"
                    value={byLine}
                    onChange={(e) => handleDataChange('byLine', e.target.value)}
                    className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                    placeholder="e.g., by Starstream Data"
                />
              </div>
               <div className="flex items-center space-x-2">
                 <input
                    type="checkbox"
                    id="showDateToggle"
                    checked={showDate}
                    onChange={(e) => handleDataChange('showDate', e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-[--accent-600] focus:ring-[--accent-500]"
                 />
                 <label htmlFor="showDateToggle" className="text-sm font-medium text-slate-600 dark:text-slate-300">Show Date</label>
              </div>
              {showDate && (
                <div className="pl-6 space-y-3 pt-2 border-l-2 border-slate-200 dark:border-slate-600">
                    <div className="space-y-2">
                         <label className="flex items-center space-x-2 cursor-pointer">
                             <input type="radio" name="dateType" value="dynamic" checked={dateType === 'dynamic'} onChange={() => handleDataChange('dateType', 'dynamic')} className="text-[--accent-600] focus:ring-[--accent-500]"/>
                             <span className="text-sm text-slate-600 dark:text-slate-300">Dynamic Date (today)</span>
                         </label>
                         <label className="flex items-center space-x-2 cursor-pointer">
                             <input type="radio" name="dateType" value="static" checked={dateType === 'static'} onChange={() => handleDataChange('dateType', 'static')} className="text-[--accent-600] focus:ring-[--accent-500]"/>
                             <span className="text-sm text-slate-600 dark:text-slate-300">Static Date</span>
                         </label>
                    </div>
                    {dateType === 'static' && (
                        <div>
                             <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Select date</label>
                             <input
                                type="date"
                                value={staticDate}
                                onChange={(e) => handleDataChange('staticDate', e.target.value)}
                                className="w-full p-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"
                            />
                        </div>
                    )}
                </div>
              )}
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-slate-700 dark:text-slate-200 mb-2">Live Preview</h4>
          <div className="p-4 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
            <MeetingViewContent />
          </div>
        </div>
      </div>
    );
  }

  return <MeetingViewContent />;
};
