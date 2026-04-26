import { useContext } from 'react';
import { AuditLogContext } from '../context/AuditLogContext';
import { AuditLogContextType } from '../types';

export const useAuditLog = (): AuditLogContextType => {
  const context = useContext(AuditLogContext);
  if (context === undefined) {
    throw new Error('useAuditLog must be used within a AuditLogProvider');
  }
  return context;
};