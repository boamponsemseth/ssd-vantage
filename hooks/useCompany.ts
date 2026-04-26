import { useContext } from 'react';
import { CompanyContext } from '../context/CompanyContext';
import { CompanyContextType } from '../types';

export const useCompany = (): CompanyContextType => {
  const context = useContext(CompanyContext);
  if (context === undefined) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};