
import { useContext } from 'react';
import { StoryboardContext, StoryboardContextType } from '../context/StoryboardContext';

export const useStoryboard = (): StoryboardContextType => {
  const context = useContext(StoryboardContext);
  if (context === undefined) {
    throw new Error('useStoryboard must be used within a StoryboardProvider');
  }
  return context;
};