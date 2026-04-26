
import React, { useMemo } from 'react';
import { ModuleType, VantageMode } from '../types';
import { useStoryboard } from '../hooks/useStoryboard';
import { ArrowUpIcon, ArrowDownIcon, MinusIcon } from '../components/icons/IconComponents';
import { useCompany } from '../hooks/useCompany';
import { useSettings } from '../hooks/useSettings';
import { useAssessments } from '../hooks/useAssessments';
import { useReports } from '../hooks/useReports';

interface BenchmarkComparisonProps {
  mode: VantageMode;
}

const BenchmarkTile: React.FC<{ title: string; score: number }> = ({ title, score }) => {
    const roundedScore = Math.round(score);

    return (
        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg flex flex-col justify-between h-full">
            <div>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{title}</span>
                <span className="block text-3xl font-bold text-slate-900 dark:text-white mt-1">{roundedScore > 0 ? roundedScore : 'N/A'}</span>
            </div>
            <div className="mt-4">
                <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-2.5 overflow-hidden">
                    <div
                        className="bg-[--accent-600] h-2.5 rounded-full"
                        style={{ width: `${roundedScore}%`, transition: 'width 0.5s ease-in-out' }}
                    />
                </div>
            </div>
        </div>
    );
};

const SummaryTile: React.FC<{
    yourScore: number;
    averageScore: number;
    title: string;
    industryName?: string;
}> = ({ yourScore, averageScore, title, industryName = "industry" }) => {
    const hasData = averageScore > 0;
    const diff = Math.round(yourScore) - Math.round(averageScore);
    const absDiff = Math.abs(diff);

    let performance: 'up' | 'down' | 'level';
    let indicatorClasses = '';
    let IconComponent = MinusIcon;
    const pointText = `${absDiff} ${absDiff === 1 ? 'point' : 'points'}`;
    let highlightClass = '';

    if (!hasData) {
        performance = 'level';
        indicatorClasses = 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-300';
        IconComponent = MinusIcon;
    } else if (diff > 0) {
        performance = 'up';
        indicatorClasses = 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300';
        highlightClass = 'text-green-600 dark:text-green-400 font-semibold';
        IconComponent = ArrowUpIcon;
    } else if (diff < 0) {
        performance = 'down';
        indicatorClasses = 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300';
        highlightClass = 'text-red-600 dark:text-red-400 font-semibold';
        IconComponent = ArrowDownIcon;
    } else {
        performance = 'level';
        indicatorClasses = 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-300';
        IconComponent = MinusIcon;
    }

    return (
        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg flex justify-between items-center">
            <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{title}</p>
                <p className="text-base text-slate-800 dark:text-slate-100 mt-1.5">
                    {hasData ? (
                        diff !== 0 ? (
                            <>
                                You are performing <span className={highlightClass}>{pointText}</span> {performance === 'up' ? 'above' : 'below'} the {industryName} average
                            </>
                        ) : (
                            `Your performance is the same as the ${industryName} average`
                        )
                    ) : (
                        "Not enough data for benchmark comparison"
                    )}
                </p>
            </div>
            {hasData && (
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-bold ${indicatorClasses}`}>
                    <IconComponent className="w-4 h-4" />
                    <span>{performance.charAt(0).toUpperCase() + performance.slice(1)}</span>
                </div>
            )}
        </div>
    );
};


export const BenchmarkComparison: React.FC<BenchmarkComparisonProps> = () => {
    const { modules } = useStoryboard();
    const { companies, activeCompanyId } = useCompany();
    const { industries } = useSettings();
    const { assessments } = useAssessments();

    // 1. Get the configuration from the Business Health Score module in the current report
    const healthScoreModule = useMemo(() => 
        modules.find(m => m.type === ModuleType.BUSINESS_HEALTH_SCORE), 
    [modules]);

    const selectedAssessmentIds = useMemo(() => 
        healthScoreModule?.data.selectedAssessmentIds || [], 
    [healthScoreModule]);

    // 2. Identify the templates used by the selected assessments
    const selectedTemplateIds = useMemo(() => {
        const relevantAssessments = assessments.filter(a => selectedAssessmentIds.includes(a.id));
        return new Set(relevantAssessments.map(a => a.templateId));
    }, [assessments, selectedAssessmentIds]);

    // 3. Identify current company details
    const activeCompany = useMemo(() => 
        companies.find(c => c.id === activeCompanyId), 
    [companies, activeCompanyId]);

    const industryName = useMemo(() => {
        if (!activeCompany) return "industry";
        const industry = industries.find(i => i.id === activeCompany.industryId);
        return industry ? `${industry.name} industry` : "industry";
    }, [activeCompany, industries]);

    // Helper to calculate average score for a set of companies based on the *selected templates*
    const calculateAverageScore = (targetCompanyIds: string[]) => {
        if (targetCompanyIds.length === 0 || selectedTemplateIds.size === 0) return 0;

        const matchingAssessments = assessments.filter(a => 
            targetCompanyIds.includes(a.companyId) &&
            selectedTemplateIds.has(a.templateId) &&
            a.status === 'Completed' &&
            typeof a.score === 'number'
        );

        if (matchingAssessments.length === 0) return 0;

        const totalScore = matchingAssessments.reduce((sum, a) => sum + (a.score || 0), 0);
        return totalScore / matchingAssessments.length;
    };

    // 4. Define Company Groups
    const { yourScore, industryAverage, platformAverage } = useMemo(() => {
        if (!activeCompanyId) return { yourScore: 0, industryAverage: 0, platformAverage: 0 };

        // Your Score: Based specifically on the selected assessments in the Health Score module
        const yourRelevantAssessments = assessments.filter(a => selectedAssessmentIds.includes(a.id) && typeof a.score === 'number');
        const yourTotal = yourRelevantAssessments.reduce((sum, a) => sum + (a.score || 0), 0);
        const yourScoreVal = yourRelevantAssessments.length > 0 ? yourTotal / yourRelevantAssessments.length : 0;

        // Platform Companies: All companies EXCEPT current company AND Test Companies
        const platformCompanyIds = companies
            .filter(c => c.id !== activeCompanyId && !c.isTestCompany)
            .map(c => c.id);

        // Industry Companies: Platform companies that share the same industry
        const industryCompanyIds = companies
            .filter(c => 
                c.id !== activeCompanyId && 
                !c.isTestCompany && 
                c.industryId === activeCompany?.industryId
            )
            .map(c => c.id);

        const platformAvg = calculateAverageScore(platformCompanyIds);
        const industryAvg = calculateAverageScore(industryCompanyIds);

        return {
            yourScore: yourScoreVal,
            industryAverage: industryAvg,
            platformAverage: platformAvg
        };
    }, [activeCompanyId, companies, selectedAssessmentIds, assessments, selectedTemplateIds, activeCompany]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <BenchmarkTile title="Your Score" score={yourScore} />
                <BenchmarkTile title="Industry Average" score={industryAverage} />
                <BenchmarkTile title="Platform Average" score={platformAverage} />
            </div>
            <div className="space-y-4">
                <SummaryTile
                    yourScore={yourScore}
                    averageScore={industryAverage}
                    title="vs. Industry Average"
                    industryName={industryName}
                />
                <SummaryTile
                    yourScore={yourScore}
                    averageScore={platformAverage}
                    title="vs. Platform Average"
                    industryName="platform"
                />
            </div>
        </div>
    );
};
