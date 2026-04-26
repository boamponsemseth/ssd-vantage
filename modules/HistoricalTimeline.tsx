import React, { useMemo } from 'react';
import { VantageMode, HistoricalAssessment } from '../types';
import { MOCK_HISTORICAL_ASSESSMENTS } from '../constants';
import { PlusCircleIcon, TrashIcon } from '../components/icons/IconComponents';

// --- TYPE DEFINITIONS ---
interface Timeline {
    id: string;
    assessmentType?: string;
    fromId?: string;
    toId?: string;
}

interface HistoricalTimelineProps {
  mode: VantageMode;
  data: {
    timelines?: Timeline[];
  };
  onDataChange: (data: { timelines: Timeline[] }) => void;
}

const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

// --- Editor View Component ---
const TimelineEditor: React.FC<{
    timeline: Timeline;
    onUpdate: (updates: Partial<Timeline>) => void;
    onRemove: () => void;
}> = ({ timeline, onUpdate, onRemove }) => {
    const assessmentTypes = useMemo(() => [...new Set(MOCK_HISTORICAL_ASSESSMENTS.map(a => a.type))], []);
    
    const availableAssessments = useMemo(() =>
        MOCK_HISTORICAL_ASSESSMENTS
            .filter(a => a.type === timeline.assessmentType)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
        [timeline.assessmentType]
    );

    const handleDataChange = (field: keyof Timeline, value: string) => {
        const updates: Partial<Timeline> = { [field]: value };
        
        if(field === 'assessmentType') {
            updates.fromId = '';
            updates.toId = '';
        }

        onUpdate(updates);
    };

    return (
        <div className="p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg relative group">
            <button onClick={onRemove} className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <TrashIcon className="w-4 h-4" />
            </button>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Assessment Type</label>
                    <select
                        value={timeline.assessmentType || ''}
                        onChange={e => handleDataChange('assessmentType', e.target.value)}
                        className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
                    >
                        <option value="" disabled>Select a type...</option>
                        {assessmentTypes.map(type => <option key={type} value={type}>{type}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">From Date</label>
                    <select
                        value={timeline.fromId || ''}
                        onChange={e => handleDataChange('fromId', e.target.value)}
                        disabled={!timeline.assessmentType}
                        className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500] disabled:opacity-50"
                    >
                        <option value="" disabled>Select start date...</option>
                        {availableAssessments.map(a => <option key={a.id} value={a.id}>{formatDate(a.date)}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">To Date</label>
                    <select
                        value={timeline.toId || ''}
                        onChange={e => handleDataChange('toId', e.target.value)}
                        disabled={!timeline.assessmentType}
                        className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500] disabled:opacity-50"
                    >
                        <option value="" disabled>Select end date...</option>
                        {availableAssessments.map(a => <option key={a.id} value={a.id}>{formatDate(a.date)}</option>)}
                    </select>
                </div>
            </div>
        </div>
    );
};

// --- Meeting View Components ---
const TimelineNode: React.FC<{ assessment: HistoricalAssessment }> = ({ assessment }) => (
    <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-white dark:bg-slate-700 border-4 border-[--accent-600] flex items-center justify-center z-10">
            <span className="text-xl font-bold text-slate-900 dark:text-white">{assessment.score}</span>
        </div>
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-2">{formatDate(assessment.date)}</p>
    </div>
);

const TimelineConnector: React.FC<{ diff: number }> = ({ diff }) => {
    const absDiff = Math.abs(diff);
    let performance: 'up' | 'down' | 'level' = diff > 0 ? 'up' : diff < 0 ? 'down' : 'level';
    
    const colors = {
        up: { line: 'bg-green-400 dark:bg-green-600', bubble: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-200', arrow: '#34d399' },
        down: { line: 'bg-red-400 dark:bg-red-600', bubble: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200', arrow: '#f87171' },
        level: { line: 'bg-slate-300 dark:bg-slate-600', bubble: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300', arrow: '#cbd5e1' }
    };
    const theme = colors[performance];
    const text = diff > 0 ? `+${absDiff}` : diff < 0 ? `-${absDiff}` : `±0`;

    return (
        <div className="flex-1 flex items-center relative h-16" style={{ minWidth: '120px' }}>
            <div className={`h-1 w-full ${theme.line}`} />
            <div style={{
                position: 'absolute', right: '-1px', top: '50%', transform: 'translateY(-50%)',
                width: 0, height: 0,
                borderTop: '6px solid transparent',
                borderBottom: '6px solid transparent',
                borderLeft: `8px solid ${theme.arrow}`
            }} />
            <div className="absolute left-1/2 -translate-x-1/2 bottom-1/2 mb-2">
                <div className={`px-3 py-1 rounded-full text-sm font-bold shadow-md ${theme.bubble}`}>
                    <span>{text}</span>
                </div>
            </div>
        </div>
    );
};

const MeetingView: React.FC<{ timelineData: HistoricalAssessment[]; assessmentType?: string; }> = ({ timelineData, assessmentType }) => (
    <div className="flex flex-col items-center">
        {assessmentType && (
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-6 text-center">
                {assessmentType}
            </h3>
        )}
        <div className="w-full overflow-x-auto py-4">
            <div className="flex items-start justify-center min-w-max px-4">
                {timelineData.map((assessment, index) => (
                    <React.Fragment key={assessment.id}>
                        <TimelineNode assessment={assessment} />
                        {index < timelineData.length - 1 && (
                            <TimelineConnector diff={timelineData[index + 1].score - assessment.score} />
                        )}
                    </React.Fragment>
                ))}
            </div>
        </div>
    </div>
);


// --- Main Module Component ---
export const HistoricalTimeline: React.FC<HistoricalTimelineProps> = ({ mode, data, onDataChange }) => {
    const timelines = data.timelines || [];

    const handleAddTimeline = () => {
        const newTimeline: Timeline = { id: `tl-${Date.now()}` };
        onDataChange({ timelines: [...timelines, newTimeline] });
    };

    const handleUpdateTimeline = (id: string, updates: Partial<Timeline>) => {
        const newTimelines = timelines.map(t => t.id === id ? { ...t, ...updates } : t);
        onDataChange({ timelines: newTimelines });
    };

    const handleRemoveTimeline = (id: string) => {
        const newTimelines = timelines.filter(t => t.id !== id);
        onDataChange({ timelines: newTimelines });
    };

    if (mode === 'editor') {
        return (
             <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 mb-2 border-b border-slate-200 dark:border-slate-700">
                    <h4 className="font-semibold text-slate-700 dark:text-slate-200">Timeline Configuration</h4>
                    <button 
                        onClick={handleAddTimeline}
                        className="flex items-center space-x-1.5 text-sm text-[--accent-600] hover:text-[--accent-700] dark:text-[--accent-400] dark:hover:text-[--accent-100] font-semibold"
                    >
                        <PlusCircleIcon className="w-5 h-5" />
                        <span>Add Timeline</span>
                    </button>
                </div>
                {timelines.map(timeline => (
                    <TimelineEditor
                        key={timeline.id}
                        timeline={timeline}
                        onUpdate={(updates) => handleUpdateTimeline(timeline.id, updates)}
                        onRemove={() => handleRemoveTimeline(timeline.id)}
                    />
                ))}
                 {timelines.length === 0 && (
                     <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-4">No timelines configured. Click "Add Timeline" to start.</p>
                 )}
            </div>
        );
    }
    
    const validTimelines = useMemo(() => {
        return timelines.map(timeline => {
            const { assessmentType, fromId, toId } = timeline;
            if (!assessmentType || !fromId || !toId) return { ...timeline, timelineData: [], isValid: false };
            
            const fromDate = new Date(MOCK_HISTORICAL_ASSESSMENTS.find(a => a.id === fromId)?.date || 0);
            const toDate = new Date(MOCK_HISTORICAL_ASSESSMENTS.find(a => a.id === toId)?.date || 0);

            const timelineData = MOCK_HISTORICAL_ASSESSMENTS
                .filter(a => {
                    const aDate = new Date(a.date);
                    return a.type === assessmentType && aDate >= fromDate && aDate <= toDate;
                })
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
            return { ...timeline, timelineData, isValid: timelineData.length > 0 };
        }).filter(t => t.isValid);
    }, [timelines]);
    
    if (validTimelines.length === 0) {
        return (
            <div className="text-center p-8 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <p className="text-slate-500 dark:text-slate-400">Please configure the timeline(s) in Editor Mode.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {validTimelines.map((timeline, index) => (
                 <div key={timeline.id}>
                    {index > 0 && <hr className="my-8 border-slate-200 dark:border-slate-700" />}
                    <MeetingView timelineData={timeline.timelineData} assessmentType={timeline.assessmentType} />
                </div>
            ))}
        </div>
    );
};