
import React, { useState, useMemo, useEffect } from 'react';
import { 
    AssessmentInstance, 
    AssessmentTemplate,
    AssessmentSectionTemplate, 
    AssessmentCategoryTemplate, 
    AssessmentQuestionTemplate,
    AssessmentRiskLevel,
    AssessmentAnswer,
    AssessmentQuestionType,
    PermissionMatrix,
    ModuleType,
    Report,
    RiskItem,
    RecommendationItem,
    RoadmapItem,
} from '../types';
import { useAssessments } from '../hooks/useAssessments';
import { useSettings, usePermissions } from '../hooks/useSettings';
import { useReports } from '../hooks/useReports';
import { useCompany } from '../hooks/useCompany';
import { useDocuments } from '../hooks/useDocuments';
import { useAuth } from '../hooks/useAuth';
import { 
    LightBulbIcon, 
    EyeIcon, 
    EyeSlashIcon, 
    PencilSquareIcon, 
    ClipboardDocumentIcon, 
    CheckIcon, 
    ChevronDownIcon, 
    ShieldExclamationIcon, 
    FlagIcon, 
    CheckCircleIcon, 
    XCircleIcon,
    ArrowRightStartOnRectangleIcon,
    PrinterIcon,
    XMarkIcon,
    Bars3Icon,
    ChevronRightIcon,
    FolderIcon
} from './icons/IconComponents';


interface AssessmentRunnerProps {
    assessmentId: string;
    onBack: () => void;
}

// ... (ScoreGauge, CodeBlock, GuidanceContentRenderer, PushToVantageModal, ClientReportModal, ResultsView remain unchanged) ...
const ScoreGauge: React.FC<{ score: number }> = ({ score }) => {
    const roundedScore = Math.round(score);
    const circumference = 2 * Math.PI * 52;
    const offset = circumference - (roundedScore / 100) * circumference;

    return (
        <div className="relative w-48 h-48">
            <svg className="w-full h-full" viewBox="0 0 120 120">
                <circle className="text-slate-200 dark:text-slate-700" strokeWidth="8" stroke="currentColor" fill="transparent" r="52" cx="60" cy="60"/>
                <circle
                    className="text-[--accent-600]" strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset}
                    strokeLinecap="round" stroke="currentColor" fill="transparent" r="52" cx="60" cy="60"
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

const CodeBlock: React.FC<{ code: string }> = ({ code }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative my-4 rounded-md bg-slate-900 text-slate-50 font-mono text-sm overflow-hidden border border-slate-700">
            <div className="flex justify-between items-center px-4 py-2 bg-slate-800 border-b border-slate-700">
                <span className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Code Snippet</span>
                <button onClick={handleCopy} className="flex items-center space-x-1 text-xs text-slate-400 hover:text-white transition-colors">
                    {copied ? <CheckIcon className="w-3 h-3 text-green-400" /> : <ClipboardDocumentIcon className="w-3 h-3" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
            </div>
            <div className="p-4 overflow-x-auto">
                <pre><code>{code}</code></pre>
            </div>
        </div>
    );
};

const GuidanceContentRenderer: React.FC<{ content: string }> = ({ content }) => {
    const parts = content.split(/(```[\s\S]*?```)/g);

    return (
        <div className="space-y-4">
            {parts.map((part, index) => {
                if (part.startsWith('```') && part.endsWith('```')) {
                    const code = part.slice(3, -3).trim();
                    return <CodeBlock key={index} code={code} />;
                } else {
                    const lines = part.split('\n');
                    return (
                        <div key={index} className="space-y-2">
                            {lines.map((line, lineIdx) => {
                                const trimmed = line.trim();
                                if (!trimmed) return null;

                                const ytMatch = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})(?:\S+)?$/);
                                if (ytMatch) {
                                    return (
                                        <div key={lineIdx} className="aspect-w-16 aspect-h-9 my-4 rounded-lg overflow-hidden shadow-sm">
                                            <iframe 
                                                src={`https://www.youtube.com/embed/${ytMatch[1]}`} 
                                                className="w-full h-full"
                                                title="YouTube video player" 
                                                frameBorder="0" 
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                                allowFullScreen
                                            ></iframe>
                                        </div>
                                    );
                                }

                                const urlMatch = trimmed.match(/^(https?:\/\/[^\s]+)$/);
                                if (urlMatch) {
                                    return (
                                        <p key={lineIdx}>
                                            <a href={urlMatch[1]} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline break-all">
                                                {urlMatch[1]}
                                            </a>
                                        </p>
                                    );
                                }

                                return <p key={lineIdx} className="text-slate-600 dark:text-slate-300 text-sm whitespace-pre-wrap">{line}</p>;
                            })}
                        </div>
                    );
                }
            })}
        </div>
    );
};

// --- PUSH MODAL ---
const PushToVantageModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    reports: Report[];
    onConfirm: (reportId: string) => void;
    title: string;
}> = ({ isOpen, onClose, reports, onConfirm, title }) => {
    const [selectedReportId, setSelectedReportId] = useState<string>(reports[0]?.id || '');

    useEffect(() => {
        if (reports.length > 0 && !selectedReportId) {
            setSelectedReportId(reports[0].id);
        }
    }, [reports]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[70] flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md p-6">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">{title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Select the target report to add this item to:</p>
                
                {reports.length > 0 ? (
                    <div className="space-y-4">
                        <select 
                            value={selectedReportId} 
                            onChange={e => setSelectedReportId(e.target.value)}
                            className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100"
                        >
                            {reports.map(r => (
                                <option key={r.id} value={r.id}>{r.title}</option>
                            ))}
                        </select>
                        <div className="flex justify-end space-x-2">
                            <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md">Cancel</button>
                            <button onClick={() => onConfirm(selectedReportId)} className="px-4 py-2 text-sm bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">Push to Report</button>
                        </div>
                    </div>
                ) : (
                    <div className="text-center">
                        <p className="text-sm text-red-500 mb-4">No active reports found for this company.</p>
                        <button onClick={onClose} className="px-4 py-2 text-sm bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-md">Close</button>
                    </div>
                )}
            </div>
        </div>
    );
};

// --- CLIENT REPORT MODAL ---
const ClientReportModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    assessment: AssessmentInstance;
    template: AssessmentTemplate;
    answersToDisplay: { question: AssessmentQuestionTemplate, answer?: AssessmentAnswer }[];
    onSummaryChange: (text: string) => void;
    onSaveToDocuments: () => void;
    score: number;
}> = ({ isOpen, onClose, assessment, template, answersToDisplay, onSummaryChange, onSaveToDocuments, score }) => {
    if (!isOpen) return null;

    const handlePrint = () => {
        window.print();
    };

    const displayItems = answersToDisplay.filter(item => item.answer?.includeInReport);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-[80] flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white text-slate-900 rounded-xl shadow-2xl w-full max-w-4xl min-h-[90vh] flex flex-col relative print:shadow-none print:w-full print:max-w-none print:h-auto print:absolute print:top-0 print:left-0">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center no-print bg-slate-50 rounded-t-xl">
                    <h2 className="text-lg font-bold">Client Report Preview</h2>
                    <div className="flex space-x-2">
                        <button onClick={onSaveToDocuments} className="flex items-center px-3 py-1.5 bg-slate-200 text-slate-800 text-sm font-semibold rounded-md hover:bg-slate-300 transition-colors">
                            <FolderIcon className="w-4 h-4 mr-2" /> Save to Documents
                        </button>
                        <button onClick={handlePrint} className="flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-700">
                            <PrinterIcon className="w-4 h-4 mr-2" /> Print / PDF
                        </button>
                        <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-200">
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="p-12 flex-1 space-y-8 print:p-0">
                    <div className="text-center border-b-2 border-slate-900 pb-6 mb-8">
                        <h1 className="text-4xl font-bold uppercase tracking-wide">{assessment.title}</h1>
                        <p className="text-slate-500 mt-2 text-lg">Assessment Report &bull; {new Date().toLocaleDateString()}</p>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-lg border border-slate-200 print:border-0 print:bg-transparent print:p-0">
                        <h3 className="text-lg font-bold text-slate-900 mb-2 uppercase tracking-wide border-b border-slate-300 pb-1">Executive Summary</h3>
                        <textarea 
                            value={assessment.clientReportSummary || ''} 
                            onChange={(e) => onSummaryChange(e.target.value)} 
                            placeholder="Enter executive summary here..."
                            className="w-full p-2 bg-transparent border-none focus:ring-0 text-slate-700 resize-none overflow-hidden min-h-[100px] print:hidden"
                            rows={6}
                        />
                        <div className="hidden print:block text-slate-700 whitespace-pre-wrap">
                            {assessment.clientReportSummary}
                        </div>
                    </div>

                    <div className="flex items-center justify-between bg-slate-900 text-white p-6 rounded-lg print:bg-slate-100 print:text-black print:border print:border-black">
                        <div>
                            <h3 className="text-xl font-bold uppercase">Overall Score</h3>
                            <p className="text-slate-400 print:text-slate-600">Based on assessed controls</p>
                        </div>
                        <div className="text-5xl font-bold">{score}<span className="text-2xl text-slate-500">/100</span></div>
                    </div>

                    <div>
                        <h3 className="text-lg font-bold text-slate-900 mb-4 uppercase tracking-wide border-b border-slate-300 pb-1">Key Findings</h3>
                        {displayItems.length > 0 ? (
                            <div className="space-y-6">
                                {displayItems.map(({ question, answer }) => (
                                    <div key={question.id} className="break-inside-avoid">
                                        <div className="flex items-start justify-between">
                                            <h4 className="font-semibold text-slate-800 text-base">{question.text}</h4>
                                            <span className={`px-2 py-0.5 text-xs font-bold uppercase rounded-sm border ${answer?.answer === 'Yes' ? 'border-green-600 text-green-700' : 'border-red-600 text-red-700'}`}>
                                                {answer?.answer}
                                            </span>
                                        </div>
                                        {answer?.notes && answer.isNotePublic && (
                                            <p className="mt-1 text-sm text-slate-600 italic bg-slate-50 p-2 border-l-4 border-slate-300 print:bg-transparent">
                                                {answer.notes}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-500 italic">No items selected for report.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};


const ResultsView: React.FC<{
    assessment: AssessmentInstance;
    template: any;
    onRetake: () => void;
    isReviewMode: boolean;
    setIsReviewMode: (isReviewing: boolean) => void;
    permissions: PermissionMatrix;
    onToggleHidden: (itemId: string) => void;
    onNotesChange: (questionId: string, notes: string) => void;
    onNotePublicToggle: (questionId: string, isPublic: boolean) => void;
    onRiskOverride: (questionId: string, riskLevel: AssessmentRiskLevel) => void;
    onToggleIncludeInReport: (questionId: string, include: boolean) => void;
    onToggleRiskAccepted: (questionId: string, accepted: boolean) => void;
    onToggleNotApplicable: (questionId: string, notApplicable: boolean) => void;
    onPushToModule: (type: 'Risk' | 'Rec' | 'Roadmap', questionId: string, headline: string, details: string) => void;
    onSummaryChange: (text: string) => void;
}> = (props) => {
    const { assessment, template, onRetake, isReviewMode, setIsReviewMode, permissions, onToggleHidden, onNotesChange, onNotePublicToggle, onRiskOverride, onToggleIncludeInReport, onToggleRiskAccepted, onToggleNotApplicable, onPushToModule, onSummaryChange } = props;
    const { answers, score = 0, hiddenItemIds = [] } = assessment;
    const [answerFilter, setAnswerFilter] = useState<'all' | 'yes' | 'no' | 'unanswered' | 'hidden'>('all');
    const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);
    const [isClientReportOpen, setIsClientReportOpen] = useState(false);
    
    const { addDocument } = useDocuments();
    const { user } = useAuth();
    
    const canReview = permissions.canReviewAssessments;

    const handleSaveToDocuments = () => {
        const defaultTitle = `${assessment.title} Report`;
        const title = prompt("Enter a filename for the report document:", defaultTitle);
        if (!title) return;

        addDocument({
            title: title,
            type: 'pdf',
            companyId: assessment.companyId,
            uploadedBy: user?.id || 'unknown',
            url: '#', // In a real app, this would be the blob URL or S3 link
            tags: ['Assessment', 'Report', 'Auto-Generated'],
            isClientFacing: true // Default to client facing as it is a report
        });
        alert("Report saved to the client's Documents folder.");
        setIsClientReportOpen(false);
    };

    const flatQuestions = useMemo(() => {
        if (!template) return [];
        return template.sections.flatMap((section: AssessmentSectionTemplate) => 
            section.categories.flatMap((category: AssessmentCategoryTemplate) => 
                category.questions.map(question => ({ ...question, sectionId: section.id, categoryId: category.id }))
            )
        );
    }, [template]);

    const answersToDisplay = useMemo(() => {
        if (answerFilter === 'hidden') {
            return flatQuestions.filter(question =>
                hiddenItemIds.includes(question.id) ||
                hiddenItemIds.includes(question.categoryId) ||
                hiddenItemIds.includes(question.sectionId)
            ).map(question => {
                const answer = answers.find(a => a.questionId === question.id);
                return { question, answer };
            });
        }

        const visibleQuestions = flatQuestions.filter(question =>
            !hiddenItemIds.includes(question.id) &&
            !hiddenItemIds.includes(question.categoryId) &&
            !hiddenItemIds.includes(question.sectionId)
        );
        
        const questionStates = visibleQuestions.map(question => {
            const answer = answers.find(a => a.questionId === question.id);
            return { question, answer };
        });

        switch (answerFilter) {
            case 'yes':
                return questionStates.filter(item => item.answer?.answer === 'Yes');
            case 'no':
                return questionStates.filter(item => item.answer?.answer === 'No');
            case 'unanswered':
                return questionStates.filter(item => !item.answer || item.answer.answer === null || item.answer.answer === undefined);
            case 'all':
            default:
                return questionStates;
        }
    }, [answerFilter, flatQuestions, answers, hiddenItemIds]);

    const getAnswerRowClass = (answer: AssessmentAnswer | undefined, isHidden: boolean, questionType: AssessmentQuestionType) => {
        if (isHidden) {
            return 'border-slate-500 bg-slate-100 dark:bg-slate-700/50';
        }
        if (questionType === 'ScoreInput') {
            return 'border-[--accent-500] bg-[--accent-100] dark:bg-[--accent-900-50]';
        }
        
        if (answer?.riskAccepted) return 'border-slate-400 bg-slate-100 dark:bg-slate-800 border-l-8 border-l-green-500';
        if (answer?.notApplicable) return 'border-slate-300 bg-slate-50 dark:bg-slate-900 text-slate-400';

        if (answer?.answer === 'Yes') {
            return 'border-green-500 bg-green-50 dark:bg-green-900/20';
        }
        if (answer?.answer === 'No') {
            return 'border-red-500 bg-red-50 dark:bg-red-900/20';
        }
        // Unanswered style
        return 'border-slate-300 bg-white dark:bg-slate-800 border-l-4';
    };

    const isScoreInputTemplate = useMemo(() =>
        template.sections.some((s: any) => s.categories.some((c: any) => c.questions.some((q: any) => q.questionType === 'ScoreInput')))
    , [template]);

    if (isScoreInputTemplate) {
        return (
            <div className="max-w-4xl mx-auto py-8 text-center">
                <h1 className="text-3xl font-bold mb-2 text-slate-800 dark:text-slate-100">Assessment Results</h1>
                <h2 className="text-xl text-slate-600 dark:text-slate-300 mb-8">{assessment.title}</h2>
                <div className="flex justify-center">
                    <ScoreGauge score={score} />
                </div>
                <div className="mt-12">
                    <button onClick={onRetake} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-md">Enter New Score</button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto py-8">
            <div className="mb-8 flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Assessment Results</h1>
                    <h2 className="text-xl text-slate-600 dark:text-slate-300 mt-1">{assessment.title}</h2>
                </div>
                <div className="text-right">
                    <div className="text-4xl font-bold text-[--accent-600] dark:text-[--accent-400]">{score} <span className="text-lg text-slate-500 dark:text-slate-400">/ 100</span></div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Final Score</p>
                </div>
            </div>

            <div className="flex justify-between items-center mb-4">
                <div className="flex space-x-2">
                    <button onClick={() => setAnswerFilter('all')} className={`px-3 py-1.5 text-sm font-medium rounded-md ${answerFilter === 'all' ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>All</button>
                    <button onClick={() => setAnswerFilter('yes')} className={`px-3 py-1.5 text-sm font-medium rounded-md ${answerFilter === 'yes' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>Passed (Yes)</button>
                    <button onClick={() => setAnswerFilter('no')} className={`px-3 py-1.5 text-sm font-medium rounded-md ${answerFilter === 'no' ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>Failed (No)</button>
                    <button onClick={() => setAnswerFilter('unanswered')} className={`px-3 py-1.5 text-sm font-medium rounded-md ${answerFilter === 'unanswered' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>Unanswered</button>
                    <button onClick={() => setAnswerFilter('hidden')} className={`px-3 py-1.5 text-sm font-medium rounded-md ${answerFilter === 'hidden' ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>Hidden</button>
                </div>
                <div className="flex space-x-3">
                    <button onClick={() => setIsClientReportOpen(true)} className="flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-md hover:bg-indigo-700 transition-colors">
                        <PrinterIcon className="w-4 h-4 mr-2" /> Report Preview
                    </button>
                    {isReviewMode ? (
                        <button onClick={() => setIsReviewMode(false)} className="px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-md hover:bg-green-700 transition-colors">Finish Review</button>
                    ) : (
                        canReview && <button onClick={() => setIsReviewMode(true)} className="px-4 py-2 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700] transition-colors">Review Findings</button>
                    )}
                </div>
            </div>

            <div className="space-y-4">
                {answersToDisplay.map(({ question, answer }) => {
                    const isHidden = answerFilter === 'hidden';
                    const isExpanded = expandedReviewId === question.id;
                    const rowClass = getAnswerRowClass(answer, isHidden, question.questionType);
                    const displayAnswer = answer?.answer === undefined || answer?.answer === null ? 'Unanswered' : (question.questionType === 'ScoreInput' ? `Score: ${answer.answer}` : `Answer: ${answer.answer}`);

                    return (
                        <div key={question.id} className={`border-l-4 rounded-r-md shadow-sm overflow-hidden ${rowClass} transition-all duration-200`}>
                            <div className="p-4 flex items-start justify-between cursor-pointer" onClick={() => setExpandedReviewId(isExpanded ? null : question.id)}>
                                <div className="flex-1 pr-4">
                                    <div className="flex items-center mb-1">
                                        <h4 className="font-semibold text-slate-800 dark:text-slate-100">{question.text}</h4>
                                        {answer?.riskAccepted && <span className="ml-2 px-2 py-0.5 text-[10px] bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 rounded-full font-bold uppercase tracking-wide border border-green-200 dark:border-green-800">Risk Accepted</span>}
                                        {answer?.notApplicable && <span className="ml-2 px-2 py-0.5 text-[10px] bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400 rounded-full font-bold uppercase tracking-wide">N/A</span>}
                                        {answer?.includeInReport && <span className="ml-2 px-2 py-0.5 text-[10px] bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300 rounded-full font-bold uppercase tracking-wide flex items-center"><PrinterIcon className="w-3 h-3 mr-1"/>Report</span>}
                                    </div>
                                    <p className={`text-sm ${displayAnswer === 'Unanswered' ? 'text-amber-600 dark:text-amber-400 font-medium' : 'text-slate-600 dark:text-slate-300'}`}>{displayAnswer}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {isReviewMode && (
                                        <button onClick={(e) => { e.stopPropagation(); onToggleHidden(question.id); }} className="p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400">
                                            {isHidden ? <EyeIcon className="w-5 h-5"/> : <EyeSlashIcon className="w-5 h-5"/>}
                                        </button>
                                    )}
                                    <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                </div>
                            </div>

                            {isExpanded && isReviewMode && canReview && (
                                <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 space-y-4">
                                    {/* Workflow Toggles */}
                                    <div className="flex flex-wrap gap-4 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={!!answer?.includeInReport} onChange={(e) => onToggleIncludeInReport(question.id, e.target.checked)} className="rounded text-indigo-600 focus:ring-indigo-500" />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Include in Client Report</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={!!answer?.riskAccepted} onChange={(e) => onToggleRiskAccepted(question.id, e.target.checked)} className="rounded text-green-600 focus:ring-green-500" />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Risk Accepted (Override Fail)</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input type="checkbox" checked={!!answer?.notApplicable} onChange={(e) => onToggleNotApplicable(question.id, e.target.checked)} className="rounded text-slate-500 focus:ring-slate-500" />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Not Applicable (Remove from Score)</span>
                                        </label>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Internal Notes</label>
                                            <textarea 
                                                value={answer?.notes || ''} 
                                                onChange={(e) => onNotesChange(question.id, e.target.value)} 
                                                className="w-full p-2 text-sm border border-slate-300 dark:border-slate-600 rounded-md dark:bg-slate-700 dark:text-slate-200 h-24 focus:ring-2 focus:ring-indigo-500 outline-none"
                                                placeholder="Add private technical notes..."
                                            />
                                            <div className="mt-2 flex items-center">
                                                <input type="checkbox" checked={!!answer?.isNotePublic} onChange={(e) => onNotePublicToggle(question.id, e.target.checked)} id={`public-${question.id}`} className="rounded text-indigo-600 focus:ring-indigo-500" />
                                                <label htmlFor={`public-${question.id}`} className="ml-2 text-xs text-slate-600 dark:text-slate-400">Make note visible in report</label>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Risk Level Override</label>
                                                <select 
                                                    value={answer?.overriddenRiskLevel || question.riskLevel} 
                                                    onChange={(e) => onRiskOverride(question.id, e.target.value as AssessmentRiskLevel)}
                                                    className="w-full p-2 text-sm border border-slate-300 dark:border-slate-600 rounded-md dark:bg-slate-700 dark:text-slate-200"
                                                >
                                                    <option value="Low">Low</option>
                                                    <option value="Medium">Medium</option>
                                                    <option value="High">High</option>
                                                </select>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Push to Roadmap/Vantage</p>
                                                <div className="flex gap-2">
                                                    <button onClick={() => onPushToModule('Risk', question.id, question.text, answer?.notes || '')} className="flex-1 py-1.5 px-3 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 text-xs font-semibold rounded hover:bg-red-200 dark:hover:bg-red-900/50 flex items-center justify-center">
                                                        <ShieldExclamationIcon className="w-3 h-3 mr-1"/> Risk
                                                    </button>
                                                    <button onClick={() => onPushToModule('Rec', question.id, question.text, answer?.notes || '')} className="flex-1 py-1.5 px-3 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 text-xs font-semibold rounded hover:bg-yellow-200 dark:hover:bg-yellow-900/50 flex items-center justify-center">
                                                        <LightBulbIcon className="w-3 h-3 mr-1"/> Rec
                                                    </button>
                                                    <button onClick={() => onPushToModule('Roadmap', question.id, question.text, answer?.notes || '')} className="flex-1 py-1.5 px-3 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-semibold rounded hover:bg-blue-200 dark:hover:bg-blue-900/50 flex items-center justify-center">
                                                        <FlagIcon className="w-3 h-3 mr-1"/> Init
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <ClientReportModal 
                isOpen={isClientReportOpen} 
                onClose={() => setIsClientReportOpen(false)}
                assessment={assessment}
                template={template}
                answersToDisplay={flatQuestions.map(q => ({ question: q, answer: answers.find(a => a.questionId === q.id) }))}
                onSummaryChange={onSummaryChange}
                onSaveToDocuments={handleSaveToDocuments}
                score={score}
            />
        </div>
    );
};

// --- SIDEBAR COMPONENT ---
const AssessmentSidebar: React.FC<{
    template: AssessmentTemplate;
    answers: AssessmentAnswer[];
    currentQuestionId: string;
    onJumpToQuestion: (id: string) => void;
    isOpen: boolean;
    onToggle: () => void;
    hiddenItemIds: string[];
}> = ({ template, answers, currentQuestionId, onJumpToQuestion, isOpen, onToggle, hiddenItemIds }) => {
    
    // Helper to check question status
    const getQuestionStatus = (qId: string) => {
        if (hiddenItemIds.includes(qId)) return 'hidden';
        const answer = answers.find(a => a.questionId === qId);
        if (!answer || answer.answer === undefined || answer.answer === null) return 'unanswered';
        return answer.answer === 'Yes' ? 'yes' : 'no';
    };

    return (
        <aside 
            className={`
                bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col
                transition-all duration-300 ease-in-out
                ${isOpen ? 'w-80' : 'w-0 overflow-hidden'}
            `}
        >
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <h3 className="font-bold text-slate-800 dark:text-slate-100 truncate">Questions</h3>
                <button onClick={onToggle} className="p-1 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                    <XMarkIcon className="w-5 h-5" />
                </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {template.sections.map(section => (
                    <div key={section.id} className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{section.title}</h4>
                        <div className="space-y-4 pl-2">
                            {section.categories.map(category => (
                                <div key={category.id} className="space-y-1">
                                    <h5 className="text-sm font-semibold text-slate-700 dark:text-slate-300 px-2">{category.title}</h5>
                                    <ul className="space-y-0.5 border-l-2 border-slate-200 dark:border-slate-700 ml-2">
                                        {category.questions.map(question => {
                                            const status = getQuestionStatus(question.id);
                                            const isActive = question.id === currentQuestionId;
                                            
                                            let statusIndicator = <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600"></span>;
                                            if (status === 'yes') statusIndicator = <CheckCircleIcon className="w-4 h-4 text-green-500" />;
                                            if (status === 'no') statusIndicator = <XCircleIcon className="w-4 h-4 text-red-500" />;
                                            if (status === 'hidden') statusIndicator = <EyeSlashIcon className="w-4 h-4 text-slate-400" />;
                                            if (status === 'unanswered') statusIndicator = <span className="w-2 h-2 rounded-full border-2 border-slate-300 dark:border-slate-500"></span>;

                                            return (
                                                <li key={question.id}>
                                                    <button
                                                        onClick={() => onJumpToQuestion(question.id)}
                                                        className={`w-full text-left flex items-start p-2 rounded-r-md transition-colors text-xs hover:bg-slate-50 dark:hover:bg-slate-700/50 ${isActive ? 'bg-[--accent-50] dark:bg-[--accent-900-50] border-l-2 border-[--accent-500] -ml-[2px]' : ''} ${status === 'hidden' ? 'opacity-50' : ''}`}
                                                    >
                                                        <span className="mt-0.5 mr-2 flex-shrink-0">{statusIndicator}</span>
                                                        <span className={`line-clamp-2 ${isActive ? 'text-[--accent-700] dark:text-[--accent-300] font-medium' : 'text-slate-600 dark:text-slate-400'}`}>
                                                            {question.text}
                                                        </span>
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </aside>
    );
};

export const AssessmentRunner: React.FC<AssessmentRunnerProps> = ({ assessmentId, onBack }) => {
    const { assessments, updateAssessment } = useAssessments();
    const { assessmentTemplates } = useSettings();
    const { reports, updateReport } = useReports();
    const permissions = usePermissions();

    const assessment = assessments.find(a => a.id === assessmentId);
    const template = assessmentTemplates.find(t => t.id === assessment?.templateId);

    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState<AssessmentAnswer[]>(assessment?.answers || []);
    const [isReviewMode, setIsReviewMode] = useState(false);
    
    // Sidebar State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Push Modal State
    const [pushModalOpen, setPushModalOpen] = useState(false);
    const [pushData, setPushData] = useState<{ type: 'Risk' | 'Rec' | 'Roadmap', headline: string, details: string, questionId: string } | null>(null);

    // Flatten structure for sequential runner
    const flatQuestions = useMemo(() => {
        if (!template) return [];
        return template.sections.flatMap((section: AssessmentSectionTemplate) => 
            section.categories.flatMap((category: AssessmentCategoryTemplate) => 
                category.questions.map(question => ({ 
                    ...question, 
                    sectionTitle: section.title, 
                    categoryTitle: category.title 
                }))
            )
        );
    }, [template]);

    // Map question ID to index for jumping
    const questionIndexMap = useMemo(() => {
        const map = new Map<string, number>();
        flatQuestions.forEach((q, idx) => map.set(q.id, idx));
        return map;
    }, [flatQuestions]);

    useEffect(() => {
        if (assessment) {
            setAnswers(assessment.answers);
        }
    }, [assessment]);

    if (!assessment || !template) return <div>Assessment not found</div>;

    const companyReports = reports.filter(r => r.companyId === assessment.companyId && !r.isArchived);

    // --- LOGIC ---

    const calculateScore = (currentAnswers: AssessmentAnswer[]) => {
        // Special case: Single ScoreInput question
        const scoreInput = currentAnswers.find(a => typeof a.answer === 'number');
        if (scoreInput) return scoreInput.answer as number;

        // Standard logic
        let totalScore = 0;
        let totalQuestions = 0;

        flatQuestions.forEach(q => {
            if (!q.isScored) return;
            const ans = currentAnswers.find(a => a.questionId === q.id);
            
            // Skip N/A or Hidden items
            if (ans?.notApplicable || assessment.hiddenItemIds?.includes(q.id)) return;

            totalQuestions++;
            if (ans?.answer === 'Yes' || ans?.riskAccepted) {
                totalScore++;
            }
        });

        return totalQuestions === 0 ? 0 : Math.round((totalScore / totalQuestions) * 100);
    };

    const handleAnswer = (questionId: string, answerValue: 'Yes' | 'No' | number) => {
        const newAnswers = [...answers];
        const existingIndex = newAnswers.findIndex(a => a.questionId === questionId);
        
        const newAnswerObj: AssessmentAnswer = { 
            questionId, 
            answer: answerValue as any,
            // Preserve other fields if updating
            ...(existingIndex > -1 ? newAnswers[existingIndex] : {}) 
        };
        // Ensure answer value is updated
        newAnswerObj.answer = answerValue as any;

        if (existingIndex > -1) {
            newAnswers[existingIndex] = newAnswerObj;
        } else {
            newAnswers.push(newAnswerObj);
        }
        
        setAnswers(newAnswers);
        
        // Auto-save progress
        updateAssessment(assessmentId, { 
            answers: newAnswers, 
            status: 'In Progress',
            score: calculateScore(newAnswers)
        });
    };

    const handleNext = () => {
        if (currentStep < flatQuestions.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            // Finish
            updateAssessment(assessmentId, { 
                status: 'Completed', 
                completedAt: new Date().toISOString(),
                score: calculateScore(answers)
            });
        }
    };

    const handlePrevious = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleJumpToQuestion = (questionId: string) => {
        const index = questionIndexMap.get(questionId);
        if (index !== undefined) {
            setCurrentStep(index);
            // Optionally close sidebar on mobile if needed, but keeping open for desktop is fine
        }
    };

    // --- Review Mode Handlers ---
    const handleToggleHidden = (itemId: string) => {
        const currentHidden = assessment.hiddenItemIds || [];
        const newHidden = currentHidden.includes(itemId) 
            ? currentHidden.filter(id => id !== itemId)
            : [...currentHidden, itemId];
        
        updateAssessment(assessmentId, { hiddenItemIds: newHidden, score: calculateScore(answers) });
    };

    const handleUpdateAnswerField = (questionId: string, updates: Partial<AssessmentAnswer>) => {
        const newAnswers = answers.map(a => a.questionId === questionId ? { ...a, ...updates } : a);
        setAnswers(newAnswers);
        updateAssessment(assessmentId, { answers: newAnswers, score: calculateScore(newAnswers) });
    };

    const handlePushToModuleInit = (type: 'Risk' | 'Rec' | 'Roadmap', questionId: string, headline: string, details: string) => {
        setPushData({ type, headline, details, questionId });
        setPushModalOpen(true);
    };

    const handlePushConfirm = (reportId: string) => {
        if (!pushData) return;
        const { type, headline, details, questionId } = pushData;
        
        const targetReport = reports.find(r => r.id === reportId);
        if (!targetReport) return;

        let modules = [...targetReport.modules];
        let targetModuleType = type === 'Risk' ? ModuleType.RISK_MANAGEMENT : type === 'Rec' ? ModuleType.RECOMMENDATIONS : ModuleType.ROAD_MAP;
        
        let targetModule = modules.find(m => m.type === targetModuleType);
        
        // If module doesn't exist, skip for now.
        if (!targetModule) {
            alert(`The target report does not have a ${targetModuleType} module. Please add one to the report first.`);
            setPushModalOpen(false);
            return;
        }

        // Add Item to Module Data
        if (type === 'Risk') {
            const newRisk: RiskItem = {
                id: `risk-${Date.now()}`,
                headline: headline,
                details: details,
                color: 'red',
                categoryId: '',
                potentialSolutions: '',
                showOnDashboard: true,
                isArchived: false,
                statusId: 'risk-s-1', // Open
                sourceAssessmentId: assessmentId,
                sourceQuestionId: questionId
            };
            targetModule.data = { ...targetModule.data, risks: [...(targetModule.data.risks || []), newRisk] };
        } else if (type === 'Rec') {
            const newRec: RecommendationItem = {
                id: `rec-${Date.now()}`,
                headline: headline,
                details: details,
                categoryId: '',
                implementationSteps: '',
                highlightOnDashboard: false,
                isArchived: false,
                statusId: 'rec-s-1',
                sourceAssessmentId: assessmentId,
                sourceQuestionId: questionId
            };
            targetModule.data = { ...targetModule.data, recommendations: [...(targetModule.data.recommendations || []), newRec] };
        } else if (type === 'Roadmap') {
            const newItem: RoadmapItem = {
                id: `rm-${Date.now()}`,
                title: headline,
                description: details,
                ownerId: '',
                startDate: new Date().toISOString(),
                endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString(),
                statusId: 'rs-1',
                isMilestone: false,
                sourceAssessmentId: assessmentId,
                sourceQuestionId: questionId
            };
            targetModule.data = { ...targetModule.data, items: [...(targetModule.data.items || []), newItem] };
        }

        // Save Report
        updateReport(reportId, { modules });
        
        setPushModalOpen(false);
        setPushData(null);
        alert(`Successfully pushed to ${targetReport.title}`);
    };


    // --- RENDER ---

    if (assessment.status === 'Completed' || isReviewMode) {
        return (
            <div className="flex flex-col h-full bg-white dark:bg-slate-900">
                <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <button onClick={onBack} className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200">&larr; Back</button>
                    <h2 className="font-bold text-slate-800 dark:text-slate-100">{assessment.title} - Results</h2>
                    <div className="w-16"></div> 
                </div>
                <div className="flex-1 overflow-y-auto p-4">
                    <ResultsView 
                        assessment={assessment}
                        template={template}
                        onRetake={() => { updateAssessment(assessmentId, { status: 'In Progress' }); setIsReviewMode(false); }}
                        isReviewMode={isReviewMode}
                        setIsReviewMode={setIsReviewMode}
                        permissions={permissions}
                        onToggleHidden={handleToggleHidden}
                        onNotesChange={(qid, note) => handleUpdateAnswerField(qid, { notes: note })}
                        onNotePublicToggle={(qid, pub) => handleUpdateAnswerField(qid, { isNotePublic: pub })}
                        onRiskOverride={(qid, risk) => handleUpdateAnswerField(qid, { overriddenRiskLevel: risk })}
                        onToggleIncludeInReport={(qid, inc) => handleUpdateAnswerField(qid, { includeInReport: inc })}
                        onToggleRiskAccepted={(qid, acc) => handleUpdateAnswerField(qid, { riskAccepted: acc })}
                        onToggleNotApplicable={(qid, na) => handleUpdateAnswerField(qid, { notApplicable: na })}
                        onPushToModule={handlePushToModuleInit}
                        onSummaryChange={(text) => updateAssessment(assessmentId, { clientReportSummary: text })}
                    />
                </div>
                <PushToVantageModal 
                    isOpen={pushModalOpen} 
                    onClose={() => setPushModalOpen(false)} 
                    reports={companyReports} 
                    onConfirm={handlePushConfirm} 
                    title={`Push to ${pushData?.type}`} 
                />
            </div>
        );
    }

    // --- QUESTION RUNNER VIEW ---
    
    const currentQuestion = flatQuestions[currentStep];
    const currentAnswer = answers.find(a => a.questionId === currentQuestion.id);
    const isQuestionHidden = assessment.hiddenItemIds?.includes(currentQuestion.id);

    return (
        <div className="flex h-full bg-slate-100 dark:bg-slate-900">
            {/* Navigation Sidebar */}
            <AssessmentSidebar 
                template={template} 
                answers={answers} 
                currentQuestionId={currentQuestion.id} 
                onJumpToQuestion={handleJumpToQuestion}
                isOpen={isSidebarOpen}
                onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
                hiddenItemIds={assessment.hiddenItemIds || []}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full min-w-0">
                {/* Header */}
                <div className="bg-white dark:bg-slate-800 p-4 shadow-sm border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        {!isSidebarOpen && (
                            <button onClick={() => setIsSidebarOpen(true)} className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">
                                <Bars3Icon className="w-5 h-5" />
                            </button>
                        )}
                        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200">Cancel</button>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">{currentQuestion.sectionTitle}</span>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{currentQuestion.categoryTitle}</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => handleToggleHidden(currentQuestion.id)}
                            className={`p-1.5 rounded-md flex items-center space-x-1.5 text-xs font-semibold border ${
                                isQuestionHidden 
                                    ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800' 
                                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600 dark:hover:bg-slate-600'
                            }`}
                            title={isQuestionHidden ? "Question is hidden from final score" : "Hide this question from scoring"}
                        >
                            {isQuestionHidden ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                            <span>{isQuestionHidden ? 'Hidden' : 'Hide'}</span>
                        </button>
                        <div className="text-sm font-medium text-slate-500">{currentStep + 1} / {flatQuestions.length}</div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1">
                    <div className="bg-[--accent-600] h-1 transition-all duration-300" style={{ width: `${((currentStep + 1) / flatQuestions.length) * 100}%` }}></div>
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-y-auto relative">
                    {isQuestionHidden && (
                        <div className="absolute top-4 w-full max-w-2xl text-center">
                            <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full dark:bg-amber-900/50 dark:text-amber-200 shadow-sm border border-amber-200 dark:border-amber-800">
                                This question is hidden and excluded from scoring
                            </span>
                        </div>
                    )}
                    
                    <div className={`max-w-2xl w-full space-y-8 transition-opacity duration-200 ${isQuestionHidden ? 'opacity-50' : 'opacity-100'}`}>
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{currentQuestion.text}</h2>
                            {currentQuestion.guidance && (
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border-l-4 border-blue-500">
                                    <div className="flex items-start">
                                        <LightBulbIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 mr-2 flex-shrink-0 mt-0.5" />
                                        <div className="text-sm text-blue-800 dark:text-blue-200">
                                            <h4 className="font-bold mb-1">Guidance</h4>
                                            <GuidanceContentRenderer content={currentQuestion.guidance} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-6">
                            {currentQuestion.questionType === 'ScoreInput' ? (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Enter Score (0-100)</label>
                                    <input 
                                        type="number" 
                                        min="0" 
                                        max="100" 
                                        value={typeof currentAnswer?.answer === 'number' ? currentAnswer.answer : ''} 
                                        onChange={(e) => handleAnswer(currentQuestion.id, parseInt(e.target.value))}
                                        className="w-full p-3 text-lg border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white"
                                    />
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4">
                                    <button 
                                        onClick={() => handleAnswer(currentQuestion.id, 'Yes')}
                                        className={`p-6 rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-200 ${currentAnswer?.answer === 'Yes' ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-green-300 dark:hover:border-green-700'}`}
                                    >
                                        <CheckCircleIcon className="w-12 h-12 mb-2" />
                                        <span className="text-lg font-bold">Yes / Pass</span>
                                    </button>
                                    <button 
                                        onClick={() => handleAnswer(currentQuestion.id, 'No')}
                                        className={`p-6 rounded-xl border-2 flex flex-col items-center justify-center transition-all duration-200 ${currentAnswer?.answer === 'No' ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-red-300 dark:hover:border-red-700'}`}
                                    >
                                        <XCircleIcon className="w-12 h-12 mb-2" />
                                        <span className="text-lg font-bold">No / Fail</span>
                                    </button>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Notes (Optional)</label>
                                <textarea 
                                    value={currentAnswer?.notes || ''}
                                    onChange={(e) => {
                                        const newAnswers = [...answers];
                                        const idx = newAnswers.findIndex(a => a.questionId === currentQuestion.id);
                                        if (idx > -1) {
                                            newAnswers[idx].notes = e.target.value;
                                        } else {
                                            newAnswers.push({ questionId: currentQuestion.id, answer: null, notes: e.target.value });
                                        }
                                        setAnswers(newAnswers);
                                    }}
                                    className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg dark:bg-slate-800 dark:text-white h-24 resize-none"
                                    placeholder="Add observations or evidence..."
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-white dark:bg-slate-800 p-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <button 
                        onClick={handlePrevious} 
                        disabled={currentStep === 0}
                        className="px-6 py-2.5 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <button 
                        onClick={handleNext}
                        className="px-8 py-2.5 rounded-lg text-sm font-semibold bg-[--accent-600] text-white hover:bg-[--accent-700] shadow-md transition-transform active:scale-95"
                    >
                        {currentStep === flatQuestions.length - 1 ? 'Complete Assessment' : 'Next Question'}
                    </button>
                </div>
            </div>
        </div>
    );
};
