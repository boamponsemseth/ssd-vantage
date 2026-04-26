
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { VantageMode, ModuleType, RiskItem, GoalObjective, RoadmapItem } from '../types';
import { useStoryboard } from '../hooks/useStoryboard';
import { RichTextEditor } from '../components/RichTextEditor';
import { SparklesIcon, CheckCircleIcon, PencilSquareIcon } from '../components/icons/IconComponents';
import { useModulePermissions } from '../hooks/useModulePermissions';

interface ExecutiveSummaryProps {
  mode: VantageMode;
  data: {
    content?: string;
  };
  onDataChange: (data: any) => void;
}

export const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ mode, data, onDataChange }) => {
  const { modules } = useStoryboard();
  const { canEditModuleData } = useModulePermissions();
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Default content or placeholder
  const content = data.content || '';

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      // 1. Aggregate Data from other modules
      const riskModule = modules.find(m => m.type === ModuleType.RISK_MANAGEMENT);
      const goalsModule = modules.find(m => m.type === ModuleType.GOALS);
      const budgetModule = modules.find(m => m.type === ModuleType.BUDGET);
      const roadmapModule = modules.find(m => m.type === ModuleType.ROAD_MAP);
      const healthModule = modules.find(m => m.type === ModuleType.BUSINESS_HEALTH_SCORE);

      const highRisks = (riskModule?.data?.risks as RiskItem[] || [])
        .filter(r => r.color === 'red' && !r.isArchived)
        .map(r => r.headline);

      const activeGoals = (goalsModule?.data?.objectives as GoalObjective[] || [])
        .filter(g => !g.isArchived)
        .map(g => {
            // Simple progress calculation
            const totalProgress = g.keyResults?.reduce((sum, kr) => sum + (kr.progress || 0), 0) || 0;
            const avg = g.keyResults?.length ? Math.round(totalProgress / g.keyResults.length) : 0;
            return `${g.title} (${avg}% complete)`;
        });

      const nextQuarterItems = (roadmapModule?.data?.items as RoadmapItem[] || [])
        .filter(i => {
            const date = new Date(i.startDate);
            const now = new Date();
            const diffTime = date.getTime() - now.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            return diffDays > 0 && diffDays <= 90 && !i.isArchived;
        })
        .map(i => i.title);

      const healthScoreData = healthModule?.data?.selectedAssessmentIds || [];

      // 2. Construct Prompt
      const promptData = {
        High_Risks: highRisks,
        Strategic_Goals: activeGoals,
        Upcoming_Roadmap_Items: nextQuarterItems,
        Has_Budget_Data: !!budgetModule,
      };

      const prompt = `
        You are an expert Virtual CIO. 
        Write a concise, professional executive summary for a Quarterly Business Review based on the following data points.
        
        DATA:
        ${JSON.stringify(promptData, null, 2)}
        
        INSTRUCTIONS:
        - Use HTML formatting (<h3>, <p>, <ul>, <li>, <strong>).
        - Structure with sections: "Executive Overview", "Critical Attention Areas" (if risks exist), "Strategic Progress", and "Forward Outlook".
        - Tone: Professional, strategic, concise.
        - Do not mention "JSON" or "data points" directly. Write it as a business report.
      `;

      // 3. Call Gemini API
      if (!process.env.API_KEY) {
        throw new Error("API Key is missing. Please configure process.env.API_KEY.");
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // FIX: Use gemini-3-flash-preview for text tasks as per guidelines
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      // FIX: Use .text property instead of text() method as per guidelines
      const generatedText = response.text || "<p>Could not generate summary.</p>";
      
      onDataChange({ content: generatedText });
      setIsEditing(true); // Switch to edit mode so user can review/refine immediately

    } catch (err) {
      console.error(err);
      setError("Failed to generate summary. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (mode === 'editor' || isEditing) {
    return (
        <div className="space-y-4 relative">
             {mode === 'meeting' && (
                <div className="flex justify-end mb-2">
                    <button onClick={() => setIsEditing(false)} className="text-green-600 hover:text-green-700 dark:text-green-400 flex items-center text-sm font-semibold">
                        <CheckCircleIcon className="w-5 h-5 mr-1" /> Done
                    </button>
                </div>
            )}
            
            <div className="flex items-center justify-between p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-800">
                <div className="flex items-center space-x-3">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-800 text-indigo-600 dark:text-indigo-300 rounded-full">
                        <SparklesIcon className="w-6 h-6" />
                    </div>
                    <div>
                        <h4 className="font-bold text-indigo-900 dark:text-indigo-200">AI Generator</h4>
                        <p className="text-xs text-indigo-700 dark:text-indigo-300">Auto-generate a summary based on Risks, Goals, and Roadmap.</p>
                    </div>
                </div>
                <button 
                    onClick={handleGenerate} 
                    disabled={isGenerating}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-md shadow-sm disabled:opacity-50 flex items-center"
                >
                    {isGenerating ? 'Generating...' : 'Generate Draft'}
                </button>
            </div>

            {error && (
                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
                    {error}
                </div>
            )}

            <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white dark:bg-slate-800 min-h-[300px]">
                <RichTextEditor html={content} onChange={(html) => onDataChange({ content: html })} />
            </div>
        </div>
    );
  }

  // Meeting Mode
  return (
    <div className="relative group min-h-[100px]">
        {canEditModuleData && (
            <button 
                onClick={() => setIsEditing(true)} 
                className="absolute top-0 right-0 text-slate-400 hover:text-[--accent-600] opacity-0 group-hover:opacity-100 transition-opacity p-2"
                title="Edit Summary"
            >
                <PencilSquareIcon className="w-5 h-5" />
            </button>
        )}
        {content ? (
            <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
        ) : (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                <SparklesIcon className="w-8 h-8 mb-2 opacity-50" />
                <p>No summary generated yet.</p>
                {canEditModuleData && <p className="text-xs">Switch to edit mode to generate one.</p>}
            </div>
        )}
    </div>
  );
};
