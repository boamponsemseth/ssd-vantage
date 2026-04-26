
import { useContext } from 'react';
import { AssessmentContextType } from '../types';
import { AssessmentContext } from '../context/AssessmentContext';

export const useAssessments = (): AssessmentContextType => {
  const context = useContext(AssessmentContext);
  if (context === undefined) {
    throw new Error('useAssessments must be used within an AssessmentProvider');
  }
  return context;
};
