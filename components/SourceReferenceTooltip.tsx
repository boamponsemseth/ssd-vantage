
import React, { useMemo } from 'react';
import { useAssessments } from '../hooks/useAssessments';
import { useSettings } from '../hooks/useSettings';
import { InformationCircleIcon } from './icons/IconComponents';

interface SourceReferenceTooltipProps {
    assessmentId: string;
    questionId: string;
}

export const SourceReferenceTooltip: React.FC<SourceReferenceTooltipProps> = ({ assessmentId, questionId }) => {
    const { assessments } = useAssessments();
    const { assessmentTemplates } = useSettings();

    const sourceData = useMemo(() => {
        const assessment = assessments.find(a => a.id === assessmentId);
        if (!assessment) return null;

        const template = assessmentTemplates.find(t => t.id === assessment.templateId);
        if (!template) return { assessmentTitle: assessment.title, questionText: 'Template not found' };

        let questionText = 'Question not found';
        
        // Find question in template
        for (const section of template.sections) {
            for (const category of section.categories) {
                const question = category.questions.find(q => q.id === questionId);
                if (question) {
                    questionText = question.text;
                    break;
                }
            }
        }

        return {
            assessmentTitle: assessment.title,
            questionText: questionText
        };
    }, [assessments, assessmentTemplates, assessmentId, questionId]);

    if (!sourceData) return null;

    return (
        <div className="relative group inline-block ml-2 align-middle">
            <InformationCircleIcon className="w-4 h-4 text-slate-400 hover:text-[--accent-600] cursor-help transition-colors" />
            
            {/* Tooltip Content */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-3 bg-slate-800 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                <div className="font-bold mb-1 border-b border-slate-600 pb-1">Source Assessment</div>
                <p className="mb-2 text-slate-300">{sourceData.assessmentTitle}</p>
                <div className="font-bold mb-1 border-b border-slate-600 pb-1">Original Question</div>
                <p className="text-slate-300 italic">{sourceData.questionText}</p>
                
                {/* Arrow */}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-8 border-transparent border-t-slate-800"></div>
            </div>
        </div>
    );
};
