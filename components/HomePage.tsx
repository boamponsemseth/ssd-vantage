
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Page, ModuleInstance, ModuleType } from '../types';
import { useCompany } from '../hooks/useCompany';
import { useSettings } from '../hooks/useSettings';
import { ModuleWrapper } from './ModuleWrapper';
import { PencilSquareIcon, CheckCircleIcon, PlusCircleIcon, TrashIcon, DragHandleIcon } from './icons/IconComponents';
import { AVAILABLE_MODULES } from '../constants';

// Sidebar component for adding new widgets in edit mode
const AddWidgetSidebar: React.FC<{ onAddWidget: (type: ModuleType) => void; userRole: 'sp' | 'client' }> = ({ onAddWidget, userRole }) => {
    const availableWidgets = useMemo(() => AVAILABLE_MODULES.filter(m => {
        if (!m.isDashboardWidget) return false;
        if (userRole === 'sp') return !m.name.includes('(Client)');
        return !m.name.includes('(SP)');
    }), [userRole]);

    return (
        <aside className="w-80 bg-white dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700 p-4 flex flex-col flex-shrink-0">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Add Widgets</h3>
            <div className="space-y-2 overflow-y-auto">
                {availableWidgets.map(def => (
                    <div key={def.type} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg flex justify-between items-start hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                        <div>
                            <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">{def.name}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{def.description}</p>
                        </div>
                        <button onClick={() => onAddWidget(def.type)} className="ml-4 text-[--accent-600] hover:text-[--accent-700]" title={`Add ${def.name}`}>
                            <PlusCircleIcon className="w-6 h-6" />
                        </button>
                    </div>
                ))}
            </div>
        </aside>
    );
};

// Main HomePage component
export const HomePage: React.FC<{
  handleNav: (page: Page) => void;
  handleSelectReport: (reportId: string) => void;
}> = ({ handleNav, handleSelectReport }) => {
    const { impersonatedUserId } = useCompany();
    const { dashboardLayouts, updateDashboardLayout } = useSettings();

    const [isEditing, setIsEditing] = useState(false);
    const [layout, setLayout] = useState<ModuleInstance[]>([]);
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const dragOverId = useRef<string | null>(null);

    // Determine current user context
    const currentUserId = impersonatedUserId || 'spu-1'; // Mock SP user id
    const userRole = impersonatedUserId ? 'client' : 'sp';

    // Load layout on mount or when user changes
    useEffect(() => {
        const userLayout = dashboardLayouts.userLayouts[currentUserId];
        if (userLayout) {
            setLayout(userLayout);
        } else {
            // Fallback to default layout if no user-specific layout exists
            setLayout(dashboardLayouts.defaults[userRole]);
        }
    }, [currentUserId, userRole, dashboardLayouts]);

    // Handlers for editing
    const handleSaveChanges = () => {
        updateDashboardLayout(currentUserId, layout);
        setIsEditing(false);
    };

    const addWidget = (type: ModuleType) => {
        const moduleDef = AVAILABLE_MODULES.find(m => m.type === type);
        if (!moduleDef) return;
        const newWidget: ModuleInstance = {
            id: `wdg-${Date.now()}`,
            type,
            title: moduleDef.name,
            isVisible: true,
            data: { colSpan: 1 },
        };
        setLayout(prev => [...prev, newWidget]);
    };

    const removeWidget = (id: string) => {
        setLayout(prev => prev.filter(w => w.id !== id));
    };

    const updateWidget = (id: string, dataUpdates: Partial<ModuleInstance['data']>) => {
        setLayout(prev => prev.map(w => w.id === id ? { ...w, data: { ...w.data, ...dataUpdates } } : w));
    };

    // DND Handlers
    const handleDragStart = (id: string) => setDraggingId(id);
    const handleDragEnter = (id: string) => dragOverId.current = id;
    const handleDragEnd = () => {
        if (!draggingId || !dragOverId.current || draggingId === dragOverId.current) {
            setDraggingId(null);
            dragOverId.current = null;
            return;
        }

        const dragItemIndex = layout.findIndex(item => item.id === draggingId);
        const hoverItemIndex = layout.findIndex(item => item.id === dragOverId.current);
        
        if (dragItemIndex === -1 || hoverItemIndex === -1) {
             setDraggingId(null);
             dragOverId.current = null;
             return;
        }

        const newLayout = [...layout];
        const [draggedItem] = newLayout.splice(dragItemIndex, 1);
        newLayout.splice(hoverItemIndex, 0, draggedItem);

        setLayout(newLayout);
        setDraggingId(null);
        dragOverId.current = null;
    };

    const getColSpanClass = (widget: ModuleInstance) => {
        const span = widget.data?.colSpan || 1;
        switch(span) {
            case 1: return 'lg:col-span-1';
            case 2: return 'lg:col-span-2';
            case 3: return 'lg:col-span-3';
            default: return 'lg:col-span-1';
        }
    };

    return (
        <div className="flex h-full">
            <div className="flex-1 p-6 md:p-8 overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Home</h1>
                    {isEditing ? (
                        <button onClick={handleSaveChanges} className="flex items-center px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-md hover:bg-green-700 transition-colors">
                            <CheckCircleIcon className="w-5 h-5 mr-2" /> Done
                        </button>
                    ) : (
                        <button onClick={() => setIsEditing(true)} className="flex items-center px-4 py-2 bg-[--accent-600] text-white text-sm font-semibold rounded-md hover:bg-[--accent-700] transition-colors">
                            <PencilSquareIcon className="w-5 h-5 mr-2" /> Edit Dashboard
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {layout.map(widget => (
                        <div 
                            key={widget.id} 
                            className={`col-span-1 md:col-span-2 ${getColSpanClass(widget)} transition-opacity ${draggingId === widget.id ? 'opacity-30' : ''}`}
                            draggable={isEditing}
                            onDragStart={() => handleDragStart(widget.id)}
                            onDragEnter={() => handleDragEnter(widget.id)}
                            onDragEnd={handleDragEnd}
                            onDragOver={(e) => e.preventDefault()}
                        >
                            <div className={`relative group h-full ${isEditing ? 'border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-1' : ''}`}>
                                {isEditing && (
                                    <div className="absolute top-2 right-2 z-10 flex items-center space-x-1 bg-white/80 dark:bg-slate-900/80 p-1 rounded-full shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="cursor-grab text-slate-500 hover:text-slate-800" title="Drag to reorder">
                                            <DragHandleIcon className="w-5 h-5" />
                                        </div>
                                        <select
                                            value={widget.data.colSpan || 1}
                                            onChange={e => updateWidget(widget.id, { colSpan: parseInt(e.target.value) })}
                                            className="text-xs p-1 rounded bg-transparent focus:outline-none dark:bg-slate-800"
                                        >
                                            <option value="1">1 col</option>
                                            <option value="2">2 col</option>
                                            <option value="3">3 col</option>
                                        </select>
                                        <button onClick={() => removeWidget(widget.id)} className="p-1 text-red-500 hover:text-red-700" title="Remove widget">
                                            <TrashIcon className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                                <div className={isEditing ? 'pointer-events-none' : ''}>
                                    <ModuleWrapper 
                                        module={widget} 
                                        handleNav={handleNav} 
                                        handleSelectReport={handleSelectReport} 
                                        onDataChange={(newData) => updateWidget(widget.id, newData)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {isEditing && <AddWidgetSidebar onAddWidget={addWidget} userRole={userRole} />}
        </div>
    );
};