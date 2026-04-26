import React, { useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import { AVAILABLE_MODULES } from '../constants';
import { ModuleInstance } from '../types';
import { PlusCircleIcon, TrashIcon, DragHandleIcon } from './icons/IconComponents';

export const DashboardEditor: React.FC = () => {
    const { dashboardLayouts, updateDefaultDashboardLayout } = useSettings();
    const [activeTab, setActiveTab] = useState<'sp' | 'client'>('sp');
    const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);

    const layout = dashboardLayouts.defaults[activeTab];
    const setLayout = (newLayout: ModuleInstance[]) => {
        updateDefaultDashboardLayout(activeTab, newLayout);
    };

    const availableWidgets = AVAILABLE_MODULES.filter(m => {
        if (!m.isDashboardWidget) return false;
        if (activeTab === 'sp') {
            return !m.name.includes('(Client)');
        } else {
            return !m.name.includes('(SP)');
        }
    });

    const addWidget = (type: ModuleInstance['type']) => {
        const moduleDef = AVAILABLE_MODULES.find(m => m.type === type);
        if (!moduleDef) return;

        const newWidget: ModuleInstance = {
            id: `wdg-${Date.now()}`,
            type,
            title: moduleDef.name,
            isVisible: true,
            data: { colSpan: 1 },
        };
        setLayout([...layout, newWidget]);
    };
    
    const removeWidget = (id: string) => {
        setLayout(layout.filter(w => w.id !== id));
        if (selectedWidgetId === id) {
            setSelectedWidgetId(null);
        }
    };
    
    const updateWidget = (id: string, updates: Partial<ModuleInstance['data']>) => {
        setLayout(layout.map(w => w.id === id ? { ...w, data: { ...w.data, ...updates } } : w));
    };

    const selectedWidget = layout.find(w => w.id === selectedWidgetId);

    return (
        <div className="flex h-full">
            <main className="flex-1 p-8 overflow-y-auto">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">Default Dashboard Layouts</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Customize the default home page dashboards for new Service Providers and Clients.</p>

                <div className="border-b border-slate-200 dark:border-slate-700 mb-6">
                    <nav className="flex space-x-4">
                        <button onClick={() => setActiveTab('sp')} className={`px-3 py-2 text-sm font-semibold ${activeTab === 'sp' ? 'border-b-2 border-[--accent-500] text-[--accent-600]' : 'text-slate-500'}`}>Service Provider</button>
                        <button onClick={() => setActiveTab('client')} className={`px-3 py-2 text-sm font-semibold ${activeTab === 'client' ? 'border-b-2 border-[--accent-500] text-[--accent-600]' : 'text-slate-500'}`}>Client</button>
                    </nav>
                </div>

                <div className="grid grid-cols-3 gap-4 p-4 bg-slate-200 dark:bg-slate-900 rounded-lg min-h-[300px]">
                    {layout.map(widget => {
                         const def = AVAILABLE_MODULES.find(m => m.type === widget.type);
                         return (
                            <div
                                key={widget.id}
                                onClick={() => setSelectedWidgetId(widget.id)}
                                className={`relative group p-4 rounded-lg bg-white dark:bg-slate-800 cursor-pointer border-2 ${selectedWidgetId === widget.id ? 'border-[--accent-500]' : 'border-transparent'}`}
                                style={{ gridColumn: `span ${widget.data.colSpan || 1} / span ${widget.data.colSpan || 1}`}}
                            >
                                <p className="font-semibold text-slate-700 dark:text-slate-200">{def?.name}</p>
                                <p className="text-xs text-slate-500">Col Span: {widget.data.colSpan || 1}</p>
                                <button onClick={(e) => { e.stopPropagation(); removeWidget(widget.id); }} className="absolute top-2 right-2 p-1 bg-white/50 dark:bg-slate-900/50 rounded-full opacity-0 group-hover:opacity-100">
                                    <TrashIcon className="w-4 h-4 text-red-500" />
                                </button>
                            </div>
                         );
                    })}
                </div>

            </main>
            <aside className="w-80 bg-white dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700 p-4">
                {selectedWidget ? (
                     <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100">Widget Settings</h3>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Column Span</label>
                            <select 
                                value={selectedWidget.data.colSpan || 1}
                                onChange={e => updateWidget(selectedWidget.id, { colSpan: parseInt(e.target.value) })}
                                className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-md"
                            >
                                <option value="1">1 Column</option>
                                <option value="2">2 Columns</option>
                                <option value="3">3 Columns</option>
                            </select>
                        </div>
                         <button onClick={() => setSelectedWidgetId(null)} className="mt-4 text-sm w-full text-center">Done</button>
                    </div>
                ) : (
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-slate-100">Add Widgets</h3>
                         <div className="space-y-2 mt-4">
                            {availableWidgets.map(def => (
                                <div key={def.type} className="p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-start">
                                    <div>
                                        <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">{def.name}</h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{def.description}</p>
                                    </div>
                                    <button onClick={() => addWidget(def.type)} className="ml-2 text-[--accent-600]">
                                        <PlusCircleIcon className="w-6 h-6" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </aside>
        </div>
    );
};