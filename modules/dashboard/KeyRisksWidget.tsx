import React, { useMemo } from 'react';
import { Page, ModuleType, RiskColor } from '../../types';
import { useReports } from '../../hooks/useReports';
import { useCompany } from '../../hooks/useCompany';
import { ShieldExclamationIcon } from '../../components/icons/IconComponents';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className}`}>
        {children}
    </div>
);

interface KeyRisksWidgetProps {
    handleNav: (page: Page) => void;
}

export const KeyRisksWidget: React.FC<KeyRisksWidgetProps> = ({ handleNav }) => {
    const { reports } = useReports();
    const { activeCompanyId } = useCompany();

    const keyRisks = useMemo(() => {
        const vantageReport = reports.find(r => r.companyId === activeCompanyId && r.isVantageReport);
        const riskModule = vantageReport?.modules.find(m => m.type === ModuleType.RISK_MANAGEMENT);
        if (!riskModule?.data?.risks) return [];
        return riskModule.data.risks.filter((r: any) => r.showOnDashboard && !r.isArchived).slice(0, 4);
    }, [reports, activeCompanyId]);

    const colorClasses: Record<RiskColor, string> = {
        red: 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200',
        yellow: 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200',
        green: 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200',
    }

    return (
        <Widget>
             <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Key Risks</h2>
             <div className="space-y-3">
                 {keyRisks.length > 0 ? keyRisks.map((risk: any) => (
                    <div key={risk.id} className={`p-3 border-l-4 rounded-r-md flex items-center space-x-3 ${colorClasses[risk.color]}`}>
                        <ShieldExclamationIcon className="w-5 h-5 flex-shrink-0" />
                        <p className="font-semibold text-sm">{risk.headline}</p>
                    </div>
                 )) : <p className="text-sm text-slate-500 dark:text-slate-400">No key risks are currently highlighted on your dashboard.</p>}
             </div>
             <button onClick={() => handleNav(Page.VANTAGE)} className="w-full mt-4 text-center text-sm font-semibold text-[--accent-600] dark:text-[--accent-400] hover:underline">Go to Vantage for Details</button>
        </Widget>
    );
};
