import React, { useMemo } from 'react';
import { HistoricalAssessment, VantageMode } from '../types';
import { MOCK_HISTORICAL_ASSESSMENTS } from '../constants';
import { ArrowUpIcon, ArrowDownIcon, MinusIcon, PlusCircleIcon, TrashIcon } from '../components/icons/IconComponents';

// --- TYPE DEFINITIONS ---
interface Comparison {
    id: string;
    assessmentType?: string;
    fromId?: string;
    toId?: string;
}

interface ScoreComparisonProps {
  mode: VantageMode;
  data: { comparisons?: Comparison[] };
  onDataChange: (data: { comparisons: Comparison[] }) => void;
}

// --- VIEW COMPONENTS (UNCHANGED) ---
const ComparisonTile: React.FC<{ title: string; score: number }> = ({ title, score }) => {
    const roundedScore = Math.round(score);
    return (
        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg text-center flex-1">
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{title}</p>
            <p className="text-4xl font-bold text-slate-900 dark:text-white mt-2">{roundedScore}</p>
            <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-2.5 mt-4 overflow-hidden">
                <div
                    className="bg-[--accent-600] h-2.5 rounded-full"
                    style={{ width: `${roundedScore}%`, transition: 'width 0.5s ease-in-out' }}
                />
            </div>
        </div>
    );
};

const ComparisonSummary: React.FC<{ from: HistoricalAssessment; to: HistoricalAssessment }> = ({ from, to }) => {
    const diff = Math.round(to.score) - Math.round(from.score);
    const absDiff = Math.abs(diff);

    let performance: 'up' | 'down' | 'level';
    let indicatorClasses = '';
    let IconComponent = MinusIcon;
    const pointText = `${absDiff} ${absDiff === 1 ? 'point' : 'points'}`;
    let highlightClass = '';
    let narrative = '';

    if (diff > 0) {
        performance = 'up';
        indicatorClasses = 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300';
        highlightClass = 'text-green-600 dark:text-green-400 font-semibold';
        narrative = `there was an improvement of`;
        IconComponent = ArrowUpIcon;
    } else if (diff < 0) {
        performance = 'down';
        indicatorClasses = 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300';
        highlightClass = 'text-red-600 dark:text-red-400 font-semibold';
        narrative = `there was a decrease of`;
        IconComponent = ArrowDownIcon;
    } else {
        performance = 'level';
        indicatorClasses = 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-300';
        narrative = `there was no change in the score`;
        IconComponent = MinusIcon;
    }
    
    const fromDate = new Date(from.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    const toDate = new Date(to.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    return (
        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg flex justify-between items-center mt-4">
            <p className="text-base text-slate-800 dark:text-slate-100">
                From {fromDate} to {toDate}, {narrative} {diff !== 0 && <span className={highlightClass}>{pointText}</span>}.
            </p>
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-bold ${indicatorClasses}`}>
                <IconComponent className="w-4 h-4" />
                <span>{performance.charAt(0).toUpperCase() + performance.slice(1)}</span>
            </div>
        </div>
    );
}

// --- NEW EDITOR COMPONENT ---
const ComparisonEditor: React.FC<{
    comparison: Comparison;
    onUpdate: (updates: Partial<Comparison>) => void;
    onRemove: () => void;
}> = ({ comparison, onUpdate, onRemove }) => {
    const assessmentTypes = useMemo(() => [...new Set(MOCK_HISTORICAL_ASSESSMENTS.map(a => a.type))], []);
    const availableAssessments = useMemo(() =>
        MOCK_HISTORICAL_ASSESSMENTS
            .filter(a => a.type === comparison.assessmentType)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        [comparison.assessmentType]
    );

    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

    return (
        <div className="p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg relative group">
             <button onClick={onRemove} className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <TrashIcon className="w-4 h-4" />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Assessment Type</label>
                    <select
                        value={comparison.assessmentType || ''}
                        onChange={e => onUpdate({ assessmentType: e.target.value, fromId: '', toId: '' })} // Reset dates on type change
                        className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                    >
                        <option value="" disabled>Select a type...</option>
                        {assessmentTypes.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Compare From</label>
                    <select
                        value={comparison.fromId || ''}
                        onChange={e => onUpdate({ fromId: e.target.value })}
                        disabled={!comparison.assessmentType}
                        className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500] disabled:opacity-50"
                    >
                        <option value="" disabled>Select date...</option>
                        {availableAssessments.map(a => <option key={a.id} value={a.id}>{formatDate(a.date)}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">Compare To</label>
                    <select
                        value={comparison.toId || ''}
                        onChange={e => onUpdate({ toId: e.target.value })}
                        disabled={!comparison.assessmentType}
                        className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500] disabled:opacity-50"
                    >
                        <option value="" disabled>Select date...</option>
                        {availableAssessments.map(a => <option key={a.id} value={a.id}>{formatDate(a.date)}</option>)}
                    </select>
                </div>
            </div>
        </div>
    );
};

// --- MAIN MODULE RE-ARCHITECTED ---
export const ScoreComparison: React.FC<ScoreComparisonProps> = ({ mode, data, onDataChange }) => {
    const comparisons = data.comparisons || [];

    const handleAddComparison = () => {
        const newComparison: Comparison = { id: `comp-${Date.now()}` };
        onDataChange({ comparisons: [...comparisons, newComparison] });
    };

    const handleUpdateComparison = (id: string, updates: Partial<Comparison>) => {
        const newComparisons = comparisons.map(c => c.id === id ? { ...c, ...updates } : c);
        onDataChange({ comparisons: newComparisons });
    };
    
    const handleRemoveComparison = (id: string) => {
        const newComparisons = comparisons.filter(c => c.id !== id);
        onDataChange({ comparisons: newComparisons });
    };

    if (mode === 'editor') {
        return (
            <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 mb-2 border-b border-slate-200 dark:border-slate-700">
                    <h4 className="font-semibold text-slate-700 dark:text-slate-200">Comparison Configuration</h4>
                    <button 
                        onClick={handleAddComparison}
                        className="flex items-center space-x-1.5 text-sm text-[--accent-600] hover:text-[--accent-700] dark:text-[--accent-400] dark:hover:text-[--accent-100] font-semibold"
                    >
                        <PlusCircleIcon className="w-5 h-5" />
                        <span>Add Comparison</span>
                    </button>
                </div>
                {comparisons.map(comp => (
                    <ComparisonEditor
                        key={comp.id}
                        comparison={comp}
                        onUpdate={(updates) => handleUpdateComparison(comp.id, updates)}
                        onRemove={() => handleRemoveComparison(comp.id)}
                    />
                ))}
                 {comparisons.length === 0 && (
                     <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-4">No comparisons configured. Click "Add Comparison" to start.</p>
                 )}
            </div>
        );
    }

    const validComparisons = comparisons.map(comp => {
        const fromAssessment = MOCK_HISTORICAL_ASSESSMENTS.find(a => a.id === comp.fromId);
        const toAssessment = MOCK_HISTORICAL_ASSESSMENTS.find(a => a.id === comp.toId);
        return { ...comp, fromAssessment, toAssessment, isValid: !!(fromAssessment && toAssessment) };
    }).filter(c => c.isValid);

    if (validComparisons.length === 0) {
         return (
            <div className="text-center p-8 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <p className="text-slate-500 dark:text-slate-400">Please configure the assessments to compare in Editor Mode.</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-8">
            {validComparisons.map((comp, index) => (
                <div key={comp.id}>
                    {index > 0 && <hr className="my-8 border-slate-200 dark:border-slate-700" />}
                     <h3 className="text-center text-lg font-semibold text-slate-700 dark:text-slate-200 mb-4">{comp.assessmentType}</h3>
                    <div className="flex flex-col md:flex-row gap-6">
                        <ComparisonTile title={new Date(comp.fromAssessment!.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} score={comp.fromAssessment!.score} />
                        <ComparisonTile title={new Date(comp.toAssessment!.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} score={comp.toAssessment!.score} />
                    </div>
                    <ComparisonSummary from={comp.fromAssessment!} to={comp.toAssessment!} />
                </div>
            ))}
        </div>
    );
};