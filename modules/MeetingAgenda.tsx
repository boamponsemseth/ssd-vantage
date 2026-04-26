

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { VantageMode, AgendaTemplate } from '../types';
import { TrashIcon, PlusCircleIcon, DragHandleIcon, DocumentDuplicateIcon, PencilSquareIcon, CheckCircleIcon } from '../components/icons/IconComponents';
import { useSettings } from '../hooks/useSettings';
import { useModulePermissions } from '../hooks/useModulePermissions';

interface MeetingAgendaProps {
  mode: VantageMode;
  data: {
    items?: string[];
  };
  onDataChange: (data: any) => void;
}

const TemplateMenu: React.FC<{ onSelectTemplate: (template: AgendaTemplate) => void }> = ({ onSelectTemplate }) => {
    const { templates } = useSettings();
    const activeTemplates = useMemo(() => templates.filter(t => !t.isArchived), [templates]);
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (activeTemplates.length === 0) {
        return (
             <button
                className="flex items-center space-x-1.5 text-sm text-slate-500 font-semibold cursor-not-allowed"
                disabled
                title="No templates available. Create one on the Settings page."
            >
                <DocumentDuplicateIcon className="w-4 h-4" />
                <span>Load Template</span>
            </button>
        );
    }

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-1.5 text-sm text-[--accent-600] hover:text-[--accent-700] dark:text-[--accent-400] dark:hover:text-[--accent-100] font-semibold"
            >
                <DocumentDuplicateIcon className="w-4 h-4" />
                <span>Load Template</span>
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-lg shadow-xl z-20 border border-slate-200 dark:border-slate-700">
                    <ul className="p-1 max-h-60 overflow-y-auto">
                        {activeTemplates.map(template => (
                            <li
                                key={template.id}
                                onClick={() => {
                                    onSelectTemplate(template);
                                    setIsOpen(false);
                                }}
                                className="px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md cursor-pointer"
                            >
                                {template.name}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export const MeetingAgenda: React.FC<MeetingAgendaProps> = ({ mode, data, onDataChange }) => {
  const items = data.items || [];
  const [newItemText, setNewItemText] = useState('');
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const { canEditModuleData } = useModulePermissions();

  const handleDataChange = (newItems: string[]) => {
    onDataChange({ ...data, items: newItems });
  };

  const handleItemTextChange = (index: number, newText: string) => {
    const newItems = [...items];
    newItems[index] = newText;
    handleDataChange(newItems);
  };
  
  const handleAddItem = () => {
    if (newItemText.trim() === '') return;
    handleDataChange([...items, newItemText]);
    setNewItemText('');
  };

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    handleDataChange(newItems);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleAddItem();
    }
  }

  const handleLoadTemplate = (template: AgendaTemplate) => {
    handleDataChange(template.items);
  };
  
  // --- Drag and Drop Handlers ---
  const handleDragStart = (index: number) => setDraggingIndex(index);
  
  const handleDragEnter = (index: number) => {
    if (draggingIndex === null || draggingIndex === index) return;
    const newItems = [...items];
    const [movedItem] = newItems.splice(draggingIndex, 1);
    newItems.splice(index, 0, movedItem);
    handleDataChange(newItems);
    setDraggingIndex(index);
  };

  const handleDragEnd = () => setDraggingIndex(null);

  // Editor View (Used in Editor Mode OR when explicitly editing in Meeting Mode)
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
            <div className="flex justify-between items-center pb-2 mb-2 border-b border-slate-200 dark:border-slate-700">
                <h4 className="font-semibold text-slate-700 dark:text-slate-200">Agenda Items</h4>
                <TemplateMenu onSelectTemplate={handleLoadTemplate} />
            </div>
            <div className="space-y-3">
                {items.map((item, index) => (
                    <div
                        key={index}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragEnter={() => handleDragEnter(index)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => e.preventDefault()}
                        className={`flex items-center group bg-slate-50 dark:bg-slate-700/50 p-2 rounded-lg transition-all duration-200 ${draggingIndex === index ? 'opacity-50 shadow-lg' : 'opacity-100'}`}
                    >
                        <div className="cursor-grab text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-1 mr-2">
                            <DragHandleIcon className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-slate-500 dark:text-slate-400 mr-2">{index + 1}.</span>
                        <input
                            type="text"
                            value={item}
                            onChange={(e) => handleItemTextChange(index, e.target.value)}
                            className="flex-1 p-1 bg-transparent focus:outline-none focus:bg-white dark:focus:bg-slate-800 rounded text-slate-800 dark:text-slate-100"
                        />
                         <button onClick={() => handleRemoveItem(index)} className="ml-2 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-red-500 dark:hover:text-red-400 transition-opacity">
                            <TrashIcon />
                        </button>
                    </div>
                ))}
            </div>
            <div className="flex items-center pt-4 border-t border-slate-100 dark:border-slate-700">
                <input
                    type="text"
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Add new agenda item..."
                    className="flex-1 p-2 bg-slate-100 dark:bg-slate-700 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-[--accent-500] text-slate-800 dark:text-slate-100"
                />
                <button onClick={handleAddItem} className="ml-2 text-[--accent-600] hover:text-[--accent-700] dark:text-[--accent-400] dark:hover:text-[--accent-100]">
                    <PlusCircleIcon className="w-7 h-7" />
                </button>
            </div>
        </div>
    );
  }

  // Read-Only Meeting View
  return (
    <div className="space-y-4 relative group">
        {canEditModuleData && (
            <button 
                onClick={() => setIsEditing(true)} 
                className="absolute top-0 right-0 text-slate-400 hover:text-[--accent-600] opacity-0 group-hover:opacity-100 transition-opacity"
                title="Edit Agenda"
            >
                <PencilSquareIcon className="w-5 h-5" />
            </button>
        )}
        {items.map((item, index) => (
            <div key={index} className="flex items-start bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[--accent-100] dark:bg-[--accent-900-50] flex items-center justify-center mr-4">
                    <span className="font-bold text-[--accent-600] dark:text-[--accent-400]">{index + 1}</span>
                </div>
                <p className="flex-1 text-slate-800 dark:text-slate-100 pt-1">{item}</p>
            </div>
        ))}
        {items.length === 0 && (
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-8">The agenda is empty.</p>
        )}
    </div>
  );
};