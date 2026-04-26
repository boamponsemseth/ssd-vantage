import React from 'react';
import { ModuleEditorPanel } from './ModuleEditorPanel';
import { Storyboard } from './Storyboard';
import { StoryboardHeader } from './StoryboardHeader';
import { StoryboardProvider } from '../context/StoryboardContext';

interface StoryboardPageProps {
    reportId: string;
    onBack: () => void;
    isVantagePage?: boolean;
}

const StoryboardLayout: React.FC<{ onBack: () => void; isVantagePage?: boolean }> = ({ onBack, isVantagePage }) => {
  return (
    <div className="flex flex-col h-full">
      <StoryboardHeader onBack={onBack} isVantagePage={isVantagePage} />
      <div className="flex flex-1 overflow-hidden">
        <ModuleEditorPanel />
        <Storyboard />
      </div>
    </div>
  );
};

export const StoryboardPage: React.FC<StoryboardPageProps> = ({ reportId, onBack, isVantagePage }) => {
  // Each instance of a storyboard editor gets its own provider, scoped to the specific report it's editing.
  return (
    <StoryboardProvider reportId={reportId}>
      <StoryboardLayout onBack={onBack} isVantagePage={isVantagePage} />
    </StoryboardProvider>
  );
};