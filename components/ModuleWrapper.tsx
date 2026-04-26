
import React, { useState, useEffect } from 'react';
import { ModuleInstance, Page } from '../types';
import { useStoryboard } from '../hooks/useStoryboard';
import { CompanyHeader } from '../modules/CompanyHeader';
import { MeetingAgenda } from '../modules/MeetingAgenda';
import { SwotAnalysis } from '../modules/SwotAnalysis';
import { PlaceholderModule } from '../modules/PlaceholderModule';
import { ModuleType } from '../types';
import { MultimediaText } from '../modules/MultimediaText';
import { BusinessHealthScore } from '../modules/BusinessHealthScore';
import { BenchmarkComparison } from '../modules/BenchmarkComparison';
import { ScoreComparison } from '../modules/ScoreComparison';
import { HistoricalTimeline } from '../modules/HistoricalTimeline';
import { MeetingSummary } from '../modules/MeetingSummary';
import { DecisionsActionsNotes } from '../modules/DecisionsActionsNotes';
import { RoadMap } from '../modules/RoadMap';
import { RiskManagement } from '../modules/RiskManagement';
import { Recommendations } from '../modules/Recommendations';
import { Metrics } from '../modules/Metrics';
import { Goals } from '../modules/Goals';
import { GoalReview } from '../modules/GoalReview';
import { Milestones } from '../modules/Milestones';
import { Budget } from '../modules/Budget';
import { CompanyVisionMission } from '../modules/CompanyVisionMission';
import { CompanyDetails } from '../modules/CompanyDetails';
import { ExecutiveSummary } from '../modules/ExecutiveSummary'; // Imported
import { AVAILABLE_MODULES } from '../constants';

// Dashboard Widgets
import { WelcomeWidget } from '../modules/dashboard/WelcomeWidget';
import { ClientOverviewWidget } from '../modules/dashboard/ClientOverviewWidget';
import { TasksSummaryWidget } from '../modules/dashboard/TasksSummaryWidget';
import { RecentReportsWidget } from '../modules/dashboard/RecentReportsWidget';
import { HealthScoreWidget } from '../modules/dashboard/HealthScoreWidget';
import { KeyRisksWidget } from '../modules/dashboard/KeyRisksWidget';
import { ReportScoreWidget } from '../modules/dashboard/ReportScoreWidget';
import { AggregateScoresWidget } from '../modules/dashboard/AggregateScoresWidget';
import { ScoreCardsWidget } from '../modules/dashboard/ScoreCardsWidget';


const moduleComponentMap: { [key in ModuleType]?: React.FC<any> } = {
    [ModuleType.COMPANY_HEADER]: CompanyHeader,
    [ModuleType.COMPANY_VISION_MISSION]: CompanyVisionMission,
    [ModuleType.COMPANY_DETAILS]: CompanyDetails,
    [ModuleType.MEETING_AGENDA]: MeetingAgenda,
    [ModuleType.SWOT_ANALYSIS]: SwotAnalysis,
    [ModuleType.MULTIMEDIA_TEXT]: MultimediaText,
    [ModuleType.BUSINESS_HEALTH_SCORE]: BusinessHealthScore,
    [ModuleType.BENCHMARK_COMPARISON]: BenchmarkComparison,
    [ModuleType.SCORE_COMPARISON]: ScoreComparison,
    [ModuleType.HISTORICAL_TIMELINE]: HistoricalTimeline,
    [ModuleType.MEETING_SUMMARY]: MeetingSummary,
    [ModuleType.DECISIONS_ACTIONS_NOTES]: DecisionsActionsNotes,
    [ModuleType.ROAD_MAP]: RoadMap,
    [ModuleType.RISK_MANAGEMENT]: RiskManagement,
    [ModuleType.RECOMMENDATIONS]: Recommendations,
    [ModuleType.METRICS]: Metrics,
    [ModuleType.GOALS]: Goals,
    [ModuleType.GOAL_REVIEW]: GoalReview,
    [ModuleType.MILESTONES]: Milestones,
    [ModuleType.BUDGET]: Budget,
    [ModuleType.EXECUTIVE_SUMMARY]: ExecutiveSummary, // Mapped
    // Dashboard Widgets
    [ModuleType.DASHBOARD_WELCOME]: WelcomeWidget,
    [ModuleType.DASHBOARD_CLIENT_OVERVIEW]: ClientOverviewWidget,
    [ModuleType.DASHBOARD_TASKS_SUMMARY]: TasksSummaryWidget,
    [ModuleType.DASHBOARD_RECENT_REPORTS]: RecentReportsWidget,
    [ModuleType.DASHBOARD_HEALTH_SCORE]: HealthScoreWidget,
    [ModuleType.DASHBOARD_KEY_RISKS]: KeyRisksWidget,
    [ModuleType.DASHBOARD_REPORT_SCORE]: ReportScoreWidget,
    [ModuleType.DASHBOARD_AGGREGATE_SCORES]: AggregateScoresWidget,
    [ModuleType.DASHBOARD_SCORE_CARDS]: ScoreCardsWidget,
};

interface ModuleWrapperProps {
  module: ModuleInstance;
  handleNav?: (page: Page) => void;
  handleSelectReport?: (reportId: string) => void;
  onDataChange?: (data: any) => void;
}

export const ModuleWrapper: React.FC<ModuleWrapperProps> = ({ module, handleNav, handleSelectReport, onDataChange }) => {
  // useStoryboard can fail if not in a storyboard context (e.g. on HomePage)
  // We use a try-catch to gracefully handle this.
  let storyboardContext;
  try {
    storyboardContext = useStoryboard();
  } catch (e) {
    storyboardContext = null;
  }

  const { mode = 'meeting', updateModule = () => {}, activeSnapshotId = null } = storyboardContext || {};
  const [title, setTitle] = useState(module.title);

  const isSnapshotView = !!activeSnapshotId;
  const effectiveMode = isSnapshotView ? 'meeting' : mode;

  useEffect(() => {
    setTitle(module.title);
  }, [module.title]);

  const handleTitleBlur = () => {
    if (title !== module.title) {
      updateModule(module.id, { title: title });
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };
  
  const ModuleComponent = moduleComponentMap[module.type] || PlaceholderModule;
  const isDashboardWidget = AVAILABLE_MODULES.find(m => m.type === module.type)?.isDashboardWidget;

  const handleDataChange = (data: any) => {
    if (!isSnapshotView) {
        updateModule(module.id, { data });
    }
  };
  
  if (isDashboardWidget) {
    return (
        <div id={`module-wrapper-${module.id}`}>
             <ModuleComponent 
                data={module.data}
                handleNav={handleNav}
                handleSelectReport={handleSelectReport}
                onDataChange={onDataChange}
            />
        </div>
    );
  }

  // Determine if title should be shown.
  // In editor mode, always show input (even if empty, so it can be edited).
  // In meeting mode, hide if title is empty.
  const showTitle = effectiveMode === 'editor' || (module.title && module.title.trim() !== '');

  return (
    <div
      id={`module-wrapper-${module.id}`}
      className={`bg-white dark:bg-slate-800 rounded-xl shadow-lg transition-all duration-300 ${mode === 'editor' && !module.isVisible ? 'opacity-40' : 'opacity-100'}`}
    >
      {showTitle && (
        <div className="px-6 pt-6">
            {effectiveMode === 'editor' ? (
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleTitleBlur}
                onKeyDown={handleTitleKeyDown}
                placeholder="Module Title (Hidden if empty in Meeting Mode)"
                className="text-2xl font-bold text-slate-800 dark:text-slate-50 w-full bg-transparent focus:outline-none focus:bg-slate-100 dark:focus:bg-slate-700 rounded-md p-1 -m-1"
            />
            ) : (
            <h2 className={`text-2xl font-bold text-slate-800 dark:text-slate-50 ${
                effectiveMode === 'meeting' && 
                (module.type === ModuleType.BUSINESS_HEALTH_SCORE || module.type === ModuleType.COMPANY_HEADER)
                ? 'text-center' : ''
                }`}>{module.title}</h2>
            )}
        </div>
      )}
      <div className={`px-6 ${showTitle ? 'pt-4' : 'pt-6'} pb-6`}>
        <ModuleComponent 
            mode={effectiveMode}
            data={module.data}
            onDataChange={handleDataChange}
            moduleType={module.type}
            moduleId={module.id}
        />
      </div>
    </div>
  );
};