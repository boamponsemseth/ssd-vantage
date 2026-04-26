import { useContext } from 'react';
import { ReportContext } from '../context/ReportContext';
import { ReportContextType } from '../types';

export const useReports = (): ReportContextType => {
  const context = useContext(ReportContext);
  if (context === undefined) {
    throw new Error('useReports must be used within a ReportProvider');
  }
  return context;
};
