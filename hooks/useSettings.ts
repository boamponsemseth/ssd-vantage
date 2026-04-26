
import { useContext, useMemo } from 'react';
import { SettingsContext } from '../context/SettingsContext';
import { PermissionMatrix, SettingsContextType, PermissionName } from '../types';
import { useCompany } from './useCompany';
import { useAuth } from './useAuth';
import { DEFAULT_PERMISSIONS } from '../constants';

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const usePermissions = (): PermissionMatrix => {
    const { user } = useAuth();
    const { impersonatedUserId, companyUsers } = useCompany();
    const { roles, serviceProviderUsers } = useSettings();

    return useMemo(() => {
        // 1. Handling Impersonation (View As)
        if (impersonatedUserId) {
            const targetUser = companyUsers.find(u => u.id === impersonatedUserId);
            if (targetUser) {
                const role = roles.find(r => r.id === targetUser.roleId);
                if (role) return role.permissions;
            }
            return DEFAULT_PERMISSIONS;
        }

        // 2. Handling Guest / Not Logged In
        if (!user) return DEFAULT_PERMISSIONS;

        // 3. Handling Service Provider (Internal Team)
        if (user.role === 'Service Provider') {
            const spUser = serviceProviderUsers.find(u => u.id === user.id);
            
            // Default Matrix for Super Admin (all true)
            const allAllowedMatrix = Object.keys(DEFAULT_PERMISSIONS).reduce((acc, key) => {
                acc[key as PermissionName] = true;
                return acc;
            }, {} as PermissionMatrix);

            if (!spUser) {
                // Initial load fallback: if user is admin@example.com (prototype default), give full access
                if (user.email === 'admin@example.com') return allAllowedMatrix;
                return DEFAULT_PERMISSIONS;
            }

            if (spUser.hasGlobalAccess) return allAllowedMatrix;

            // Construct specific matrix from user's custom permissions array
            const customMatrix = { ...DEFAULT_PERMISSIONS };
            (spUser.permissions || []).forEach(p => {
                customMatrix[p] = true;
            });
            return customMatrix;
        }

        // 4. Handling Client (Normal Login)
        if (user.role === 'Client') {
            const clientUser = companyUsers.find(u => u.id === user.id);
            if (clientUser) {
                const role = roles.find(r => r.id === clientUser.roleId);
                if (role) return role.permissions;
            }
        }

        return DEFAULT_PERMISSIONS;
    }, [user, impersonatedUserId, companyUsers, roles, serviceProviderUsers]);
};
