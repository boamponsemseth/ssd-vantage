import { useContext } from 'react';
import { VantageContext } from '../context/VantageContext';
import { VantageContextType } from '../types';

// This hook is deprecated and has been replaced by useStoryboard.
export const useVantage = (): VantageContextType => {
  const context = useContext(VantageContext);
  if (context === undefined) {
    throw new Error('useVantage must be used within a VantageProvider');
  }
  return context;
};
