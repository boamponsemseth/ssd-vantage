

import React, { useState } from 'react';
import { VantageMode, SwotData, SwotCategory, SwotItem } from '../types';
import { PlusCircleIcon, TrashIcon, TrophyIcon, ChainBrokenIcon, LightBulbIcon, ShieldExclamationIcon, ChevronDownIcon, PencilSquareIcon, CheckCircleIcon } from '../components/icons/IconComponents';
import { useModulePermissions } from '../hooks/useModulePermissions';

interface SwotAnalysisProps {
  mode: VantageMode;
  data: Partial<SwotData>;
  onDataChange: (data: SwotData) => void;
}

// --- CONFIGURATION ---
const swotConfig = {
  strengths: { title: 'Strengths', Icon: TrophyIcon, colorClass: 'text-green-600 dark:text-green-400', bgClass: 'bg-green-50 dark:bg-green-900/20' },
  weaknesses: { title: 'Weaknesses', Icon: ChainBrokenIcon, colorClass: 'text-red-600 dark:text-red-400', bgClass: 'bg-red-50 dark:bg-red-900/20' },
  opportunities: { title: 'Opportunities', Icon: LightBulbIcon, colorClass: 'text-[--accent-600] dark:text-[--accent-400]', bgClass: 'bg-[--accent-100]/50 dark:bg-[--accent-900-50]' },
  threats: { title: 'Threats', Icon: ShieldExclamationIcon, colorClass: 'text-amber-600 dark:text-amber-400', bgClass: 'bg-amber-50 dark:bg-amber-900/20' },
};

// --- EDITOR COMPONENT ---
const SwotEditorList: React.FC<{
  category: SwotCategory;
  items: SwotItem[];
  onItemsChange: (newItems: SwotItem[]) => void;
}> = ({ category, items, onItemsChange }) => {
    const config = swotConfig[category];

    const handleAddItem = () => {
        const newItem: SwotItem = { id: `swot-${category}-${Date.now()}`, headline: '', content: '' };
        onItemsChange([...items, newItem]);
    };
    
    const handleUpdateItem = (id: string, field: 'headline' | 'content', value: string) => {
        onItemsChange(items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    const handleRemoveItem = (id: string) => {
        onItemsChange(items.filter(item => item.id !== id));
    };

    return (
        <div className={`p-4 rounded-lg ${config.bgClass}`}>
            <div className="flex items-center mb-3">
                <config.Icon className={`w-6 h-6 mr-2 ${config.colorClass}`} />
                <h3 className={`font-bold text-lg ${config.colorClass}`}>{config.title}</h3>
            </div>
            <div className="space-y-3">
                {items.map(item => (
                    <div key={item.id} className="p-3 bg-white/50 dark:bg-black/20 border border-slate-200 dark:border-slate-600/50 rounded-lg relative group">
                         <button onClick={() => handleRemoveItem(item.id)} className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            <TrashIcon className="w-4 h-4" />
                        </button>
                        <div className="space-y-2">
                             <input
                                type="text"
                                value={item.headline}
                                onChange={(e) => handleUpdateItem(item.id, 'headline', e.target.value)}
                                placeholder="Headline..."
                                className="w-full p-2 font-semibold bg-transparent border-b border-slate-300/50 dark:border-slate-500/50 focus:outline-none focus:border-[--accent-500] text-slate-800 dark:text-slate-100"
                            />
                             <textarea
                                value={item.content}
                                onChange={(e) => handleUpdateItem(item.id, 'content', e.target.value)}
                                placeholder="Content..."
                                rows={2}
                                className="w-full p-2 bg-transparent focus:outline-none text-sm text-slate-600 dark:text-slate-300 resize-none"
                            />
                        </div>
                    </div>
                ))}
                <button onClick={handleAddItem} className={`w-full flex items-center justify-center p-2 text-sm font-semibold text-[--accent-600] hover:bg-[--accent-100] dark:text-[--accent-400] dark:hover:bg-[--accent-900-50] rounded-md transition-colors`}>
                    <PlusCircleIcon className="w-5 h-5 mr-1" />
                    Add {config.title.toLowerCase().slice(0, -1)}
                </button>
            </div>
        </div>
    );
};

// --- MEETING VIEW COMPONENT ---
const SwotMeetingCard: React.FC<{
    category: SwotCategory;
    items: SwotItem[];
    onItemsChange: (newItems: SwotItem[]) => void;
    isEditable: boolean;
}> = ({ category, items, onItemsChange, isEditable }) => {
    const config = swotConfig[category];
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);

    const toggleItem = (id: string) => {
        setExpandedId(prevId => (prevId === id ? null : id));
    };

    const handleAddItem = () => {
        const newItem: SwotItem = { id: `swot-${category}-${Date.now()}`, headline: 'New Item', content: '' };
        onItemsChange([...items, newItem]);
        setEditingId(newItem.id);
        setExpandedId(newItem.id);
    };

    const handleUpdateItem = (id: string, field: 'headline' | 'content', value: string) => {
        onItemsChange(items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };

    const handleRemoveItem = (id: string) => {
        if(window.confirm("Delete this item?")) {
            onItemsChange(items.filter(item => item.id !== id));
        }
    };

    return (
        <div className={`p-4 rounded-lg ${config.bgClass} relative`}>
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                    <config.Icon className={`w-6 h-6 mr-2 ${config.colorClass}`} />
                    <h3 className={`font-bold text-lg ${config.colorClass}`}>{config.title}</h3>
                </div>
                {isEditable && (
                    <button onClick={handleAddItem} className={`p-1 text-[--accent-600] hover:text-[--accent-700] dark:text-[--accent-400] dark:hover:text-[--accent-200]`} title="Add Item">
                        <PlusCircleIcon className="w-5 h-5" />
                    </button>
                )}
            </div>
            
            <div className="space-y-2">
                {items.map(item => (
                    <div key={item.id} className="bg-white/50 dark:bg-black/20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600/50 group">
                        {editingId === item.id ? (
                            <div className="p-3 space-y-2">
                                <input
                                    type="text"
                                    value={item.headline}
                                    onChange={(e) => handleUpdateItem(item.id, 'headline', e.target.value)}
                                    className="w-full p-1 font-semibold bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded text-slate-800 dark:text-slate-100"
                                    autoFocus
                                />
                                <textarea
                                    value={item.content}
                                    onChange={(e) => handleUpdateItem(item.id, 'content', e.target.value)}
                                    rows={3}
                                    className="w-full p-1 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded text-slate-600 dark:text-slate-300 resize-none"
                                />
                                <div className="flex justify-end space-x-2 mt-2">
                                    <button onClick={() => handleRemoveItem(item.id)} className="text-red-500 hover:text-red-600 p-1"><TrashIcon className="w-4 h-4"/></button>
                                    <button onClick={() => setEditingId(null)} className="text-green-600 hover:text-green-700 p-1"><CheckCircleIcon className="w-5 h-5"/></button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="w-full flex justify-between items-center text-left p-3">
                                    <div onClick={() => toggleItem(item.id)} className="flex-1 cursor-pointer">
                                        <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">{item.headline}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        {isEditable && (
                                            <button onClick={() => { setEditingId(item.id); setExpandedId(item.id); }} className="p-1 text-slate-400 hover:text-[--accent-600] opacity-0 group-hover:opacity-100 transition-opacity">
                                                <PencilSquareIcon className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button onClick={() => toggleItem(item.id)}>
                                            <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${expandedId === item.id ? 'rotate-180' : ''}`} />
                                        </button>
                                    </div>
                                </div>
                                {expandedId === item.id && (
                                    <div className="p-3 border-t border-slate-200 dark:border-slate-600/50">
                                        <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{item.content}</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                ))}
                {items.length === 0 && <p className="text-sm text-slate-500 dark:text-slate-400 italic p-2">No items yet.</p>}
            </div>
        </div>
    );
};

// --- MAIN MODULE COMPONENT ---
export const SwotAnalysis: React.FC<SwotAnalysisProps> = ({ mode, data, onDataChange }) => {
  const { canEditModuleData } = useModulePermissions();
  
  const swotData: SwotData = {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
    ...data,
  };

  const handleCategoryChange = (category: SwotCategory, newItems: SwotItem[]) => {
    onDataChange({ ...swotData, [category]: newItems });
  };
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {(Object.keys(swotConfig) as SwotCategory[]).map(category => (
        mode === 'editor' ? (
          <SwotEditorList 
            key={category}
            category={category}
            items={swotData[category]}
            onItemsChange={(items) => handleCategoryChange(category, items)}
          />
        ) : (
          <SwotMeetingCard
            key={category}
            category={category}
            items={swotData[category]}
            onItemsChange={(items) => handleCategoryChange(category, items)}
            isEditable={canEditModuleData}
          />
        )
      ))}
    </div>
  );
};