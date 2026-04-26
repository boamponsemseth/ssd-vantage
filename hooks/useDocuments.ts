
import { useContext } from 'react';
import { DocumentContext } from '../context/DocumentContext';
import { DocumentContextType } from '../types';

export const useDocuments = (): DocumentContextType => {
  const context = useContext(DocumentContext);
  if (context === undefined) {
    throw new Error('useDocuments must be used within a DocumentProvider');
  }
  return context;
};
