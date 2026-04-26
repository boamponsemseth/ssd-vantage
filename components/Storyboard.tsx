
import React, { useState, useEffect, useCallback } from 'react';
import { useStoryboard } from '../hooks/useStoryboard';
import { ModuleWrapper } from './ModuleWrapper';
import { ModuleInstance } from '../types';
import { XMarkIcon, ChevronRightIcon, ChevronDownIcon } from './icons/IconComponents'; // Reusing ChevronDown as Left by rotating

export const Storyboard: React.FC = () => {
    const { modules, mode, activeSnapshotId, snapshots, isPresentationMode, setIsPresentationMode } = useStoryboard();
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

    const activeSnapshot = snapshots.find(s => s.id === activeSnapshotId);
    const storyboardModules = activeSnapshot ? activeSnapshot.modules : modules;

    // Filter visible modules
    const visibleModules = activeSnapshotId 
        ? storyboardModules
        : storyboardModules.filter(m => !m.isArchived && (mode === 'editor' || m.isVisible));

    // Reset slide index if modules change or mode toggles
    useEffect(() => {
        if (currentSlideIndex >= visibleModules.length) {
            setCurrentSlideIndex(0);
        }
    }, [visibleModules.length, currentSlideIndex]);

    // Navigation Handlers
    const nextSlide = useCallback(() => {
        setCurrentSlideIndex(prev => (prev + 1) % visibleModules.length);
    }, [visibleModules.length]);

    const prevSlide = useCallback(() => {
        setCurrentSlideIndex(prev => (prev - 1 + visibleModules.length) % visibleModules.length);
    }, [visibleModules.length]);

    // Keyboard Shortcuts for Presentation Mode
    useEffect(() => {
        if (!isPresentationMode) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') nextSlide();
            if (e.key === 'ArrowLeft') prevSlide();
            if (e.key === 'Escape') setIsPresentationMode(false);
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isPresentationMode, nextSlide, prevSlide, setIsPresentationMode]);

    if (isPresentationMode) {
        const currentModule = visibleModules[currentSlideIndex];

        return (
            <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col text-white overflow-hidden">
                {/* Header Controls */}
                <div className="absolute top-4 right-4 z-10">
                    <button 
                        onClick={() => setIsPresentationMode(false)}
                        className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
                        title="Exit Presentation (Esc)"
                    >
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex items-center justify-center p-8 md:p-16 relative">
                    {/* Navigation Buttons */}
                    <button 
                        onClick={prevSlide}
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors disabled:opacity-30"
                        disabled={visibleModules.length <= 1}
                    >
                        <ChevronDownIcon className="w-8 h-8 rotate-90" /> {/* Reusing ChevronDown rotated for Left */}
                    </button>
                    
                    <button 
                        onClick={nextSlide}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors disabled:opacity-30"
                        disabled={visibleModules.length <= 1}
                    >
                        <ChevronRightIcon className="w-8 h-8" />
                    </button>

                    {/* Slide Content */}
                    <div className="w-full max-w-6xl max-h-full overflow-y-auto custom-scrollbar rounded-xl bg-white dark:bg-slate-800 shadow-2xl p-1">
                        {currentModule ? (
                            <ModuleWrapper module={currentModule} />
                        ) : (
                            <div className="text-center py-20 text-slate-400">No content to present.</div>
                        )}
                    </div>
                </div>

                {/* Footer Progress */}
                <div className="h-16 bg-black/40 flex items-center justify-between px-8">
                    <span className="text-sm font-medium text-slate-300">
                        {visibleModules.length > 0 ? currentModule?.title : 'Empty Storyboard'}
                    </span>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-slate-300">
                            Slide {visibleModules.length > 0 ? currentSlideIndex + 1 : 0} of {visibleModules.length}
                        </span>
                        <div className="w-32 h-1 bg-slate-600 rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-[--accent-500] transition-all duration-300 ease-out"
                                style={{ width: `${visibleModules.length > 0 ? ((currentSlideIndex + 1) / visibleModules.length) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Default Vertical Scroll View
    return (
        <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-4 sm:p-6 md:p-8 lg:p-12 overflow-y-auto">
            <div className="max-w-4xl mx-auto space-y-8">
                {visibleModules.length > 0 ? (
                    visibleModules.map(module => (
                        <ModuleWrapper key={module.id} module={module} />
                    ))
                ) : (
                    <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-lg shadow">
                        <h2 className="text-2xl font-semibold text-slate-700 dark:text-slate-200">Your Storyboard is Empty</h2>
                        <p className="mt-2 text-slate-500 dark:text-slate-400">
                            {mode === 'editor' ? 'Add modules from the panel on the left to begin.' : 'No modules are visible in meeting mode.'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};
