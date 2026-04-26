import React from 'react';
import { Page } from '../../types';
import { useCompany } from '../../hooks/useCompany';
import { ArrowLongRightIcon } from '../../components/icons/IconComponents';

const Widget: React.FC<{ children: React.ReactNode, className?: string }> = ({ children, className = "" }) => (
    <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 ${className}`}>
        {children}
    </div>
);

interface ClientOverviewWidgetProps {
    handleNav: (page: Page) => void;
}

export const ClientOverviewWidget: React.FC<ClientOverviewWidgetProps> = ({ handleNav }) => {
    const { companies, setActiveCompanyId } = useCompany();
    const clientCompanies = companies.filter(c => !c.isInternal);

    const handleSelectClient = (companyId: string) => {
        setActiveCompanyId(companyId);
        handleNav(Page.VANTAGE);
    };

    return (
        <Widget>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Client Overview</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {clientCompanies.map(company => (
                    <div key={company.id} onClick={() => handleSelectClient(company.id)} className="group p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex items-center justify-between cursor-pointer hover:bg-[--accent-100] dark:hover:bg-[--accent-900-50] transition-colors">
                        <div className="flex items-center">
                            <span className="font-semibold text-slate-700 dark:text-slate-200">{company.name}</span>
                        </div>
                        <ArrowLongRightIcon className="w-6 h-6 text-slate-400 dark:text-slate-500 group-hover:text-[--accent-600] dark:group-hover:text-[--accent-400] transition-transform group-hover:translate-x-1" />
                    </div>
                ))}
            </div>
        </Widget>
    );
};
