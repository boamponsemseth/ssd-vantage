
import React, { useState, useMemo } from 'react';
import { VantageMode, GoalObjective, ModuleType, LogItemType } from '../types';
import { useStoryboard } from '../hooks/useStoryboard';
import { useLog } from '../hooks/useLog';
import { PencilIcon, XMarkIcon } from '../components/icons/IconComponents';
import { usePermissions } from '../hooks/useSettings';

interface GoalReviewProps {
  mode: VantageMode;
  data: { selectedObjectiveIds?: string[] };
  onDataChange: (data: { selectedObjectiveIds: string[] }) => void;
  moduleId: string;
}

const calculateObjectiveProgress = (objective: GoalObjective) => {
    if (!objective.keyResults || objective.keyResults.length === 0) return 0;
    const totalProgress = objective.keyResults.reduce((sum, kr) => sum + kr.progress, 0);
    return Math.round(totalProgress / objective.keyResults.length);
};

const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => (
    <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-2.5">
        <div className="bg-sky-500 h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
    </div>
);

// --- VIEWS ---

const EditorView: React.FC<{
    allObjectives: GoalObjective[];
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
}> = ({ allObjectives, selectedIds, onSelectionChange }) => {

    const handleToggle = (id: string) => {
        const newSelectedIds = new Set(selectedIds);
        if (newSelectedIds.has(id)) {
            newSelectedIds.delete(id);
        } else {
            newSelectedIds.add(id);
        }
        onSelectionChange(Array.from(newSelectedIds));
    };

    return (
        <div className="space-y-3">
            <h4 className="font-semibold text-slate-700 dark:text-slate-200">Select Objectives to Review</h4>
            <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-700 max-h-80 overflow-y-auto">
                {allObjectives.length > 0 ? allObjectives.map(obj => (
                    <label key={obj.id} className="flex items-center p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-600/50 cursor-pointer">
                        <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-gray-300 dark:border-slate-500 text-sky-600 focus:ring-sky-500"
                            checked={selectedIds.includes(obj.id)}
                            onChange={() => handleToggle(obj.id)}
                        />
                        <span className="ml-3 text-sm text-slate-800 dark:text-slate-200">{obj.title}</span>
                    </label>
                )) : (
                    <p className="text-sm text-center text-slate-500 dark:text-slate-400 p-4">No objectives found in the 'Goals' module. Please add some goals first.</p>
                )}
            </div>
        </div>
    );
};

const ObjectiveSelectionModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    allObjectives: GoalObjective[];
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
}> = ({ isOpen, onClose, allObjectives, selectedIds, onSelectionChange }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Select Objectives</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"><XMarkIcon /></button>
                </header>
                <div className="p-6 flex-1 overflow-y-auto">
                    <EditorView 
                        allObjectives={allObjectives}
                        selectedIds={selectedIds}
                        onSelectionChange={onSelectionChange}
                    />
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">Close</button>
                </footer>
            </div>
        </div>
    );
}

const MeetingView: React.FC<{
    objectivesToReview: GoalObjective[];
    moduleId: string;
}> = ({ objectivesToReview, moduleId }) => {
    const { addLogItem } = useLog();
    const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

    const handleCommitNote = (objective: GoalObjective) => {
        const noteContent = reviewNotes[objective.id];
        if (!noteContent || !noteContent.trim()) return;

        addLogItem({
            type: LogItemType.NOTE,
            content: `Review Note for Objective: "${objective.title}"`,
            details: noteContent,
            createdAt: new Date().toISOString(),
            createdBy: 'user-sp-1', // Mock user
            moduleId,
            linkedItemId: objective.id,
        });
        
        // Clear the note after committing
        setReviewNotes(prev => ({...prev, [objective.id]: ''}));
        alert("Note committed successfully!");
    };

    return (
        <div className="space-y-6">
            {objectivesToReview.map(obj => {
                const progress = calculateObjectiveProgress(obj);
                return (
                    <div key={obj.id} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{obj.title}</h3>
                        <div className="mt-3 flex items-center space-x-3">
                            <ProgressBar progress={progress} />
                            <span className="font-semibold text-sm text-slate-600 dark:text-slate-300">{progress}%</span>
                        </div>
                        <div className="mt-4">
                             <textarea
                                value={reviewNotes[obj.id] || ''}
                                onChange={(e) => setReviewNotes(prev => ({...prev, [obj.id]: e.target.value}))}
                                rows={3}
                                placeholder="Add review notes here..."
                                className="w-full p-2 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500"
                            />
                            <div className="text-right mt-2">
                                <button
                                    onClick={() => handleCommitNote(obj)}
                                    disabled={!reviewNotes[obj.id]?.trim()}
                                    className="px-3 py-1.5 text-xs bg-sky-600 text-white font-semibold rounded-md hover:bg-sky-700 disabled:opacity-50"
                                >
                                    Save Note
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
            {objectivesToReview.length === 0 && (
                <p className="text-center text-sm text-slate-500 dark:text-slate-400">No objectives selected for review.</p>
            )}
        </div>
    );
};

export const GoalReview: React.FC<GoalReviewProps> = ({ mode, data, onDataChange, moduleId }) => {
    const { modules } = useStoryboard();
    const { canEditReports } = usePermissions();
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Get objectives from the Goals module within the same storyboard
    const allObjectives = useMemo(() => {
        const goalsModule = modules.find(m => m.type === ModuleType.GOALS);
        return (goalsModule?.data?.objectives || []) as GoalObjective[];
    }, [modules]);

    const selectedIds = data.selectedObjectiveIds || [];

    const objectivesToReview = useMemo(() => 
        allObjectives.filter(obj => selectedIds.includes(obj.id))
    , [allObjectives, selectedIds]);

    const handleSelectionChange = (ids: string[]) => {
        onDataChange({ selectedObjectiveIds: ids });
    };

    const isEditable = canEditReports;

    if (mode === 'editor') {
        return <EditorView allObjectives={allObjectives} selectedIds={selectedIds} onSelectionChange={handleSelectionChange} />;
    }

    return (
        <div>
            {mode === 'meeting' && isEditable && (
                <div className="flex justify-end mb-4">
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center px-3 py-1.5 text-sm font-semibold text-[--accent-600] hover:text-[--accent-700] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors">
                        <PencilIcon className="w-4 h-4 mr-1.5"/> Select Objectives
                    </button>
                </div>
            )}
            <MeetingView objectivesToReview={objectivesToReview} moduleId={moduleId} />
            
            <ObjectiveSelectionModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                allObjectives={allObjectives}
                selectedIds={selectedIds}
                onSelectionChange={handleSelectionChange}
            />
        </div>
    );
};
