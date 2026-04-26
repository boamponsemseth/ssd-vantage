import { useMemo } from 'react';
import { useCompany } from './useCompany';
import { useSettings } from './useSettings';

export const useAssignableUsers = () => {
    const { companyUsers, activeCompanyId } = useCompany();
    const { serviceProviderUsers } = useSettings();

    return useMemo(() => {
        const spUsers = serviceProviderUsers.map(u => ({ id: u.id, name: `${u.name} (SP)` }));
        
        const clientUsers = activeCompanyId 
            ? companyUsers
                .filter(u => u.companyId === activeCompanyId)
                .map(u => ({ id: u.id, name: u.name }))
            : [];
            
        return [...spUsers, ...clientUsers].sort((a, b) => a.name.localeCompare(b.name));
    }, [companyUsers, serviceProviderUsers, activeCompanyId]);
};
