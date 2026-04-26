

import React from 'react';
import { VantageMode } from '../types';
import { getMaturityLevel } from '../constants';
import { useAssessments } from '../hooks/useAssessments';
import { useCompany } from '../hooks/useCompany';

interface BusinessHealthScoreProps {
  mode: VantageMode;
  data: {
    selectedAssessmentIds?: string[];
  };
  onDataChange: (data: any) => void;
}

const ScoreGauge: React.FC<{ score: number }> = ({ score }) => {
    const roundedScore = Math.round(score);
    const circumference = 2 * Math.PI * 52; // 2 * pi * r
    const offset = circumference - (roundedScore / 100) * circumference;

    return (
        <div className="relative w-48 h-48">
            <svg className="w-full h-full" viewBox="0 0 120 120">
                <circle
                    className="text-slate-200 dark:text-slate-700"
                    strokeWidth="6"
                    stroke="currentColor"
                    fill="transparent"
                    r="52"
                    cx="60"
                    cy="60"
                />
                <circle
                    className="text-[--accent-600]"
                    strokeWidth="6"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="52"
                    cx="60"
                    cy="60"
                    style={{ transition: 'stroke-dashoffset 0.5s ease-in-out', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-slate-900 dark:text-white">{roundedScore}</span>
                <span className="text-sm text-slate-500 dark:text-slate-400">/ 100</span>
            </div>
        </div>
    );
};

interface EditorViewProps extends BusinessHealthScoreProps {
    score: number;
    availableAssessments: {id: string, name: string, score: number}[];
}

const EditorView: React.FC<EditorViewProps> = ({ data, onDataChange, score, availableAssessments }) => {
    const selectedIds = new Set(data.selectedAssessmentIds || []);

    const handleSelectionChange = (assessmentId: string) => {
        const newSelectedIds = new Set(selectedIds);
        if (newSelectedIds.has(assessmentId)) {
            newSelectedIds.delete(assessmentId);
        } else {
            newSelectedIds.add(assessmentId);
        }
        onDataChange({ ...data, selectedAssessmentIds: Array.from(newSelectedIds) });
    };

    return (
        <div className="flex flex-col md:flex-row items-start gap-8">
            <div className="flex-shrink-0 w-full md:w-48 flex flex-col items-center">
                <h3 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-3 text-center">Live Score Preview</h3>
                <ScoreGauge score={score} />
            </div>
            <div className="flex-1 w-full">
                <h3 className="text-md font-semibold text-slate-700 dark:text-slate-200 mb-2">Assessment Configuration</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Select which completed assessments contribute to the overall health score. The preview will update in real-time.</p>
                <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto">
                    {availableAssessments.length > 0 ? (
                        availableAssessments.map(assessment => (
                        <label key={assessment.id} className="flex items-center p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-600/50 cursor-pointer">
                            <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-gray-300 dark:border-slate-500 text-[--accent-600] focus:ring-[--accent-500] bg-transparent dark:bg-slate-600"
                                checked={selectedIds.has(assessment.id)}
                                onChange={() => handleSelectionChange(assessment.id)}
                            />
                            <span className="ml-3 text-sm text-slate-800 dark:text-slate-200 flex-1">{assessment.name}</span>
                            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{assessment.score}</span>
                        </label>
                    ))
                    ) : (
                        <p className="text-sm text-center text-slate-500 dark:text-slate-400 p-4">No completed assessments found for this client.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

const MeetingView: React.FC<{ score: number }> = ({ score }) => {
    const maturityLevel = getMaturityLevel(score);

    return (
        <div className="flex flex-col items-center justify-center text-center space-y-6">
            <ScoreGauge score={score} />
            <div className="w-full">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Business Maturity Level</p>
                <div className={`mt-2 inline-flex items-center space-x-3 px-4 py-2 rounded-lg ${maturityLevel.bgColor}`}>
                    <maturityLevel.Icon className={`w-6 h-6 ${maturityLevel.textColor}`} />
                    <h3 className={`text-xl font-bold ${maturityLevel.textColor}`}>{maturityLevel.level}</h3>
                </div>
            </div>
        </div>
    );
};

export const BusinessHealthScore: React.FC<BusinessHealthScoreProps> = ({ mode, data, onDataChange }) => {
    const { assessments } = useAssessments();
    const { activeCompanyId } = useCompany();

    const companyCompletedAssessments = React.useMemo(() => {
        return assessments
            .filter(a => a.companyId === activeCompanyId && a.status === 'Completed' && typeof a.score === 'number')
            .map(a => ({ id: a.id, name: a.title, score: a.score! }));
    }, [assessments, activeCompanyId]);
    
    const calculateScore = () => {
        const selectedIds = data.selectedAssessmentIds || [];
        if (selectedIds.length === 0) return 0;

        const relevantAssessments = companyCompletedAssessments.filter(a => selectedIds.includes(a.id));
        if (relevantAssessments.length === 0) return 0;
        
        const totalScore = relevantAssessments.reduce((sum, a) => sum + a.score, 0);
        const average = totalScore / relevantAssessments.length;
        return isNaN(average) ? 0 : average;
    };
    
    const score = calculateScore();

    if (mode === 'editor') {
        // FIX: Pass the 'mode' prop to EditorView to satisfy its props type.
        return <EditorView mode={mode} data={data} onDataChange={onDataChange} score={score} availableAssessments={companyCompletedAssessments} />;
    }

    return <MeetingView score={score} />;
};