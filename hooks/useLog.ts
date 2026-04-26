import { useContext } from 'react';
import { LogContext } from '../context/LogContext';
import { LogContextType } from '../types';

export const useLog = (): LogContextType => {
  const context = useContext(LogContext);
  if (context === undefined) {
    throw new Error('useLog must be used within a LogProvider');
  }
  return context;
};