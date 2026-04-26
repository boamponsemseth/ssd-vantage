
import React, { useState, useEffect, useMemo } from 'react';
import { 
    AssessmentTemplate,
    AssessmentSectionTemplate, 
    AssessmentCategoryTemplate, 
    AssessmentQuestionTemplate,
    AssessmentRiskLevel,
    AssessmentQuestionType,
} from '../types';
import { XMarkIcon, PencilIcon, TrashIcon, DragHandleIcon, PlusCircleIcon, CloudArrowUpIcon, ArrowDownTrayIcon, CheckCircleIcon } from './icons/IconComponents';

const QuestionEditorModal: React.FC<{
    question: Partial<AssessmentQuestionTemplate> | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (question: Partial<AssessmentQuestionTemplate>) => void;
}> = ({ question, isOpen, onClose, onSave }) => {
    const [editedQuestion, setEditedQuestion] = useState(question);

    useEffect(() => { setEditedQuestion(question) }, [question]);

    if (!isOpen || !editedQuestion) return null;

    const handleSave = () => { onSave(editedQuestion); onClose(); };
    const handleFieldChange = (field: keyof AssessmentQuestionTemplate, value: any) => {
        setEditedQuestion(prev => {
            if (!prev) return null;
            const newState = { ...prev, [field]: value };
            if (field === 'questionType' && value === 'ScoreInput') {
                newState.isScored = false;
            }
            return newState;
        });
    };
    
    const riskLevels: AssessmentRiskLevel[] = ['Low', 'Medium', 'High'];
    const riskLevelConfig: Record<AssessmentRiskLevel, { classes: string }> = {
        High: { classes: 'bg-red-600 text-white' },
        Medium: { classes: 'bg-amber-400 text-amber-900' },
        Low: { classes: 'bg-yellow-400 text-yellow-900' },
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Edit Question</h2>
                    <button onClick={onClose}><XMarkIcon/></button>
                </header>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <textarea value={editedQuestion.text || ''} onChange={e => handleFieldChange('text', e.target.value)} rows={3} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-slate-800 dark:text-slate-100" placeholder="Question text..."/>
                    <textarea value={editedQuestion.guidance || ''} onChange={e => handleFieldChange('guidance', e.target.value)} rows={6} className="w-full p-2 bg-slate-50 dark:bg-slate-700 rounded-md text-slate-800 dark:text-slate-100 font-mono text-sm" placeholder="Guidance for team member... (Supports markdown-like links and ```code blocks```)"/>
                     <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Default Risk Level</label>
                        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-700 p-1 rounded-lg">
                           {riskLevels.map(level => {
                                const isActive = editedQuestion.riskLevel === level;
                                const config = riskLevelConfig[level];
                                return (
                                <button
                                    key={level}
                                    onClick={() => handleFieldChange('riskLevel', level)}
                                    className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition-all ${
                                        isActive ? `${config.classes} shadow` : `text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-600/50`
                                    }`}
                                >
                                    {level}
                                </button>
                                );
                           })}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <select value={editedQuestion.questionType || 'YesNo'} onChange={e => handleFieldChange('questionType', e.target.value as AssessmentQuestionType)} className="w-full p-2 bg-white dark:bg-slate-700 rounded-md text-slate-800 dark:text-slate-100">
                            <option value="YesNo">Yes / No</option>
                            <option value="ScoreInput">Score Input (0-100)</option>
                        </select>
                         {editedQuestion.questionType !== 'ScoreInput' && (
                            <label className="flex items-center space-x-2 justify-center text-sm text-slate-700 dark:text-slate-200"><input type="checkbox" checked={editedQuestion.isScored} onChange={e => handleFieldChange('isScored', e.target.checked)} /><span>Include in scoring</span></label>
                        )}
                    </div>
                </div>
                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end space-x-2">
                    <button onClick={onClose} className="px-4 py-2 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700">Save Question</button>
                </footer>
            </div>
        </div>
    );
};

// --- CSV Helper Functions ---
function parseCSVLine(line: string): string[] {
    const result = [];
    let current = '';
    let inQuote = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuote = !inQuote;
        } else if (char === ',' && !inQuote) {
            result.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
    return result;
}

// --- CSV Import Modal ---
const CSVImportModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onImport: (data: any) => void;
}> = ({ isOpen, onClose, onImport }) => {
    const [step, setStep] = useState<'upload' | 'map' | 'preview'>('upload');
    const [csvData, setCsvData] = useState<string[][]>([]);
    const [headers, setHeaders] = useState<string[]>([]);
    
    const targetFields = [
        { key: 'section', label: 'Section Title', required: true },
        { key: 'category', label: 'Category Title', required: true },
        { key: 'question', label: 'Question Text', required: true },
        { key: 'guidance', label: 'Guidance', required: false },
        { key: 'type', label: 'Question Type (YesNo/ScoreInput)', required: false },
        { key: 'risk', label: 'Risk Level (Low/Medium/High)', required: false },
        { key: 'scored', label: 'Is Scored (Yes/No/True/False)', required: false },
    ];

    const [mapping, setMapping] = useState<Record<string, number>>({});

    useEffect(() => {
        if (!isOpen) {
            setStep('upload');
            setCsvData([]);
            setHeaders([]);
            setMapping({});
        }
    }, [isOpen]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            const text = evt.target?.result as string;
            const lines = text.split(/\r?\n/).filter(l => l.trim() !== '');
            if (lines.length < 2) {
                alert("CSV file is empty or missing data rows.");
                return;
            }
            const parsedHeaders = parseCSVLine(lines[0]);
            const parsedData = lines.slice(1).map(parseCSVLine);
            
            setHeaders(parsedHeaders);
            setCsvData(parsedData);
            
            // Auto-map
            const initialMapping: Record<string, number> = {};
            targetFields.forEach(field => {
                const index = parsedHeaders.findIndex(h => h.toLowerCase().includes(field.key.toLowerCase()) || h.toLowerCase().includes(field.label.toLowerCase()));
                if (index !== -1) {
                    initialMapping[field.key] = index;
                }
            });
            setMapping(initialMapping);
            setStep('map');
        };
        reader.readAsText(file);
    };

    const downloadTemplate = () => {
        const headers = ['Section', 'Category', 'Question', 'Guidance', 'Type', 'Risk', 'Scored'];
        const rows = [
            ['Access Control', 'Password Policy', 'Is there a password policy?', 'Check for complexity requirements.', 'YesNo', 'High', 'Yes'],
            ['Access Control', 'MFA', 'Is MFA enabled for admins?', 'Verify across all systems.', 'YesNo', 'High', 'Yes']
        ];
        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', 'assessment_template_import.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleMappingChange = (key: string, index: string) => {
        setMapping(prev => ({ ...prev, [key]: parseInt(index) }));
    };

    const handleImport = () => {
        // Transform data based on mapping
        const sectionsMap: Record<string, { 
            title: string, 
            categoriesMap: Record<string, { title: string, questions: any[] }> 
        }> = {};

        csvData.forEach(row => {
            const sectionTitle = row[mapping['section']];
            const categoryTitle = row[mapping['category']];
            const questionText = row[mapping['question']];
            
            if (!sectionTitle || !categoryTitle || !questionText) return;

            if (!sectionsMap[sectionTitle]) {
                sectionsMap[sectionTitle] = { title: sectionTitle, categoriesMap: {} };
            }
            if (!sectionsMap[sectionTitle].categoriesMap[categoryTitle]) {
                sectionsMap[sectionTitle].categoriesMap[categoryTitle] = { title: categoryTitle, questions: [] };
            }

            const typeRaw = mapping['type'] !== undefined ? row[mapping['type']] : '';
            const riskRaw = mapping['risk'] !== undefined ? row[mapping['risk']] : '';
            const scoredRaw = mapping['scored'] !== undefined ? row[mapping['scored']] : '';
            const guidance = mapping['guidance'] !== undefined ? row[mapping['guidance']] : '';

            const questionType = typeRaw.toLowerCase().includes('score') ? 'ScoreInput' : 'YesNo';
            let riskLevel: AssessmentRiskLevel = 'Low';
            if (riskRaw.toLowerCase() === 'medium') riskLevel = 'Medium';
            if (riskRaw.toLowerCase() === 'high') riskLevel = 'High';
            
            const isScored = !scoredRaw || ['yes', 'true', '1'].includes(scoredRaw.toLowerCase());

            sectionsMap[sectionTitle].categoriesMap[categoryTitle].questions.push({
                id: `q-${Date.now()}-${Math.random().toString(36).substr(2,9)}`,
                text: questionText,
                guidance: guidance,
                questionType,
                riskLevel,
                isScored,
                tags: []
            });
        });

        const sections = Object.values(sectionsMap).map(s => ({
            id: `s-${Date.now()}-${Math.random().toString(36).substr(2,9)}`,
            title: s.title,
            isScored: true,
            categories: Object.values(s.categoriesMap).map(c => ({
                id: `c-${Date.now()}-${Math.random().toString(36).substr(2,9)}`,
                title: c.title,
                isScored: true,
                questions: c.questions
            }))
        }));

        onImport(sections);
        onClose();
    };

    const getSampleValue = (colIndex: number) => {
        if (colIndex === undefined || colIndex === -1) return <span className="text-xs text-red-500 italic">Not mapped</span>;
        const val = csvData[0]?.[colIndex];
        return <span className="text-xs text-slate-500 italic truncate max-w-[150px] inline-block align-bottom" title={val}>{val || '(Empty)'}</span>;
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Import Questions from CSV</h2>
                    <button onClick={onClose}><XMarkIcon/></button>
                </header>
                
                <div className="p-6 flex-1 overflow-y-auto">
                    {step === 'upload' && (
                        <div className="space-y-8">
                            <div className="text-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                                <CloudArrowUpIcon className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                                <p className="text-slate-600 dark:text-slate-300 mb-4">Upload your CSV file to import questions.</p>
                                <label className="cursor-pointer px-4 py-2 bg-sky-600 text-white font-semibold rounded-md hover:bg-sky-700">
                                    <span>Choose File</span>
                                    <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
                                </label>
                            </div>
                            <div className="flex justify-center">
                                <button onClick={downloadTemplate} className="flex items-center space-x-2 text-sm font-semibold text-slate-500 hover:text-sky-600 transition-colors">
                                    <ArrowDownTrayIcon className="w-4 h-4" />
                                    <span>Download Template CSV</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 'map' && (
                        <div className="space-y-6">
                            <p className="text-sm text-slate-600 dark:text-slate-300">Please verify that the columns from your CSV file match the required fields.</p>
                            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
                                <div className="grid grid-cols-12 gap-4 p-3 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 font-semibold text-sm text-slate-700 dark:text-slate-200">
                                    <div className="col-span-4">System Field</div>
                                    <div className="col-span-4">CSV Header</div>
                                    <div className="col-span-4">Preview Value (Row 1)</div>
                                </div>
                                {targetFields.map(field => {
                                    const mappedIndex = mapping[field.key];
                                    const isMapped = mappedIndex !== undefined && mappedIndex !== -1;
                                    return (
                                        <div key={field.key} className="grid grid-cols-12 gap-4 p-3 items-center border-b border-slate-100 dark:border-slate-700/50 last:border-0">
                                            <div className="col-span-4 flex items-center">
                                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{field.label}</span>
                                                {field.required && <span className="text-red-500 ml-1">*</span>}
                                                {isMapped && <CheckCircleIcon className="w-4 h-4 text-green-500 ml-2" />}
                                            </div>
                                            <div className="col-span-4">
                                                <select 
                                                    value={mappedIndex !== undefined ? mappedIndex : -1}
                                                    onChange={e => handleMappingChange(field.key, e.target.value)}
                                                    className={`w-full p-1.5 text-sm border rounded-md focus:outline-none focus:ring-1 focus:ring-sky-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 ${!isMapped && field.required ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : 'border-slate-300'}`}
                                                >
                                                    <option value="-1">-- Select Column --</option>
                                                    {headers.map((h, idx) => (
                                                        <option key={idx} value={idx}>{h}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-span-4">
                                                {getSampleValue(mappedIndex)}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                <footer className="p-4 bg-slate-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t border-slate-200 dark:border-slate-700">
                    {step === 'map' ? (
                        <>
                            <button onClick={() => setStep('upload')} className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 dark:text-slate-300 dark:hover:text-slate-100">Back</button>
                            <button 
                                onClick={handleImport} 
                                disabled={targetFields.filter(f => f.required).some(f => mapping[f.key] === undefined || mapping[f.key] === -1)}
                                className="px-4 py-2 text-sm bg-sky-600 text-white font-semibold rounded-md hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Import Questions
                            </button>
                        </>
                    ) : (
                        <button onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-md hover:bg-slate-200 dark:hover:bg-slate-700">Close</button>
                    )}
                </footer>
            </div>
        </div>
    );
};

export const AssessmentTemplateEditor: React.FC<{
    template: AssessmentTemplate | null;
    onSave: (templateData: AssessmentTemplate | Omit<AssessmentTemplate, 'id'|'version'>) => void;
    onCancel: () => void;
    onDelete: (id: string) => void;
}> = ({ template, onSave, onCancel, onDelete }) => {
    const [editedTemplate, setEditedTemplate] = useState<Partial<AssessmentTemplate> | null>(template);
    const [modalState, setModalState] = useState<{isOpen: boolean; question: Partial<AssessmentQuestionTemplate> | null; path: number[]}>({isOpen: false, question: null, path: []});
    const [importModalOpen, setImportModalOpen] = useState(false);
    const [draggingPath, setDraggingPath] = useState<{ type: 'section' | 'category' | 'question', path: number[] } | null>(null);

    useEffect(() => { 
        if (template) {
            setEditedTemplate(template);
        } else {
            setEditedTemplate({ name: '', description: '', tags: [], sections: [] });
        }
    }, [template]);
    
    const handleDragStart = (e: React.DragEvent, type: 'section' | 'category' | 'question', path: number[]) => {
        e.stopPropagation();
        setDraggingPath({ type, path });
    };

    const handleDragEnter = (e: React.DragEvent, type: 'section' | 'category' | 'question', path: number[]) => {
        e.stopPropagation();
        if (!draggingPath || draggingPath.type !== type) return;

        if (type === 'category' && draggingPath.path[0] !== path[0]) return;
        if (type === 'question' && (draggingPath.path[0] !== path[0] || draggingPath.path[1] !== path[1])) return;
        
        if (JSON.stringify(draggingPath.path) === JSON.stringify(path)) return;

        const newSections = JSON.parse(JSON.stringify(editedTemplate?.sections || []));
        let movedItem;

        if (type === 'section') {
            const dragIdx = draggingPath.path[0];
            const hoverIdx = path[0];
            [movedItem] = newSections.splice(dragIdx, 1);
            newSections.splice(hoverIdx, 0, movedItem);
        } else if (type === 'category') {
            const [sIdx, dragIdx] = draggingPath.path;
            const [, hoverIdx] = path;
            const categories = newSections[sIdx].categories;
            [movedItem] = categories.splice(dragIdx, 1);
            categories.splice(hoverIdx, 0, movedItem);
        } else if (type === 'question') {
            const [sIdx, cIdx, dragIdx] = draggingPath.path;
            const [,, hoverIdx] = path;
            const questions = newSections[sIdx].categories[cIdx].questions;
            [movedItem] = questions.splice(dragIdx, 1);
            questions.splice(hoverIdx, 0, movedItem);
        }
        
        handleTemplateChange({ sections: newSections });
        setDraggingPath({ type, path });
    };

    const handleDragEnd = (e: React.DragEvent) => {
        e.stopPropagation();
        setDraggingPath(null);
    };


    if (!editedTemplate) return null; // Should not happen with the check above

    const handleSave = () => { onSave(editedTemplate as AssessmentTemplate); };

    const handleTemplateChange = (updates: Partial<AssessmentTemplate>) => {
        setEditedTemplate(prev => prev ? { ...prev, ...updates } : null);
    };

    const handleSectionChange = (sIdx: number, updates: Partial<AssessmentSectionTemplate>) => {
        const newSections = [...(editedTemplate.sections || [])];
        newSections[sIdx] = { ...newSections[sIdx], ...updates };
        handleTemplateChange({ sections: newSections });
    };

    const handleCategoryChange = (sIdx: number, cIdx: number, updates: Partial<AssessmentCategoryTemplate>) => {
        const newSections = [...(editedTemplate.sections || [])];
        const newCategories = [...newSections[sIdx].categories];
        newCategories[cIdx] = { ...newCategories[cIdx], ...updates };
        newSections[sIdx] = { ...newSections[sIdx], categories: newCategories };
        handleTemplateChange({ sections: newSections });
    };
    
    const handleQuestionSave = (questionData: Partial<AssessmentQuestionTemplate>) => {
        const [sIdx, cIdx] = modalState.path;
        const newSections = JSON.parse(JSON.stringify(editedTemplate.sections || []));
        const category = newSections[sIdx].categories[cIdx];

        if (questionData.id) { // Existing question
            const questionIndex = category.questions.findIndex((q: AssessmentQuestionTemplate) => q.id === questionData.id);
            if (questionIndex > -1) {
                category.questions[questionIndex] = questionData;
            }
        } else { // New question
            const newQuestion: AssessmentQuestionTemplate = {
                id: `q-${Date.now()}`, text: '', guidance: '', isScored: true,
                questionType: 'YesNo', riskLevel: 'Low', tags: [], ...questionData
            };
            category.questions.push(newQuestion);
        }
        handleTemplateChange({ sections: newSections });
    };

    const handleAddItem = (type: 'section' | 'category' | 'question', sIdx?: number, cIdx?: number) => {
        const newSections = JSON.parse(JSON.stringify(editedTemplate.sections || []));
        if (type === 'section') {
            newSections.push({ id: `s-${Date.now()}`, title: 'New Section', isScored: true, categories: [] });
        } else if (type === 'category' && typeof sIdx === 'number') {
            newSections[sIdx].categories.push({ id: `c-${Date.now()}`, title: 'New Category', isScored: true, questions: [] });
        } else if (type === 'question' && typeof sIdx === 'number' && typeof cIdx === 'number') {
            setModalState({isOpen: true, question: {}, path: [sIdx, cIdx]});
            return;
        }
        handleTemplateChange({ sections: newSections });
    };

    const handleDeleteItem = (type: 'section' | 'category' | 'question', sIdx: number, cIdx?: number, qIdx?: number) => {
        if (!window.confirm("Are you sure?")) return;
        const newSections = JSON.parse(JSON.stringify(editedTemplate.sections || []));
        if (type === 'section') {
            newSections.splice(sIdx, 1);
        } else if (type === 'category' && typeof cIdx === 'number') {
            newSections[sIdx].categories.splice(cIdx, 1);
        } else if (type === 'question' && typeof cIdx === 'number' && typeof qIdx === 'number') {
            newSections[sIdx].categories[cIdx].questions.splice(qIdx, 1);
        }
        handleTemplateChange({ sections: newSections });
    }

    const onImportData = (importedSections: AssessmentSectionTemplate[]) => {
        const newSections = JSON.parse(JSON.stringify(editedTemplate.sections || []));
        
        importedSections.forEach(importedSection => {
            let existingSection = newSections.find((s: AssessmentSectionTemplate) => s.title === importedSection.title);
            if (!existingSection) {
                existingSection = { ...importedSection, id: `s-${Date.now()}-${Math.random().toString(36).substr(2,9)}`, categories: [] };
                newSections.push(existingSection);
            }

            importedSection.categories.forEach(importedCategory => {
                let existingCategory = existingSection.categories.find((c: AssessmentCategoryTemplate) => c.title === importedCategory.title);
                if (!existingCategory) {
                    existingCategory = { ...importedCategory, id: `c-${Date.now()}-${Math.random().toString(36).substr(2,9)}`, questions: [] };
                    existingSection.categories.push(existingCategory);
                }
                
                existingCategory.questions.push(...importedCategory.questions);
            });
        });

        handleTemplateChange({ sections: newSections });
    };

    return (
         <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg flex flex-col h-full max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-4 flex-shrink-0">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{editedTemplate.id ? 'Edit Template' : 'Create New Template'}</h2>
                 <button onClick={onCancel} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
                    <XMarkIcon className="w-6 h-6" />
                </button>
            </div>
            
            <div className="space-y-4 flex-1 overflow-y-auto pr-4 -mr-4 pb-4">
                <div className="bg-slate-50 dark:bg-slate-700/30 p-4 rounded-lg border border-slate-200 dark:border-slate-700 mb-6">
                    <div className="mb-4">
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">Template Name</label>
                        <input type="text" value={editedTemplate.name || ''} onChange={e => handleTemplateChange({ name: e.target.value })} placeholder="Template Name" className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[--accent-500]"/>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1">Description</label>
                        <textarea value={editedTemplate.description || ''} onChange={e => handleTemplateChange({ description: e.target.value })} rows={2} placeholder="Description..." className="w-full p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[--accent-500]"/>
                    </div>
                </div>
                
                <div className="space-y-6">
                    {(editedTemplate.sections || []).map((section, sIdx) => (
                        <div key={section.id} 
                            className={`p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg group transition-opacity border border-slate-200 dark:border-slate-600 ${draggingPath?.type === 'section' && draggingPath.path[0] === sIdx ? 'opacity-30' : ''}`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, 'section', [sIdx])}
                            onDragEnter={(e) => handleDragEnter(e, 'section', [sIdx])}
                            onDragEnd={handleDragEnd}
                            onDragOver={(e) => e.preventDefault()}
                        >
                            <div className="flex items-center mb-4">
                                <DragHandleIcon className="w-6 h-6 mr-3 text-slate-400 cursor-grab opacity-50 group-hover:opacity-100 transition-opacity" />
                                <input type="text" value={section.title} onChange={e => handleSectionChange(sIdx, { title: e.target.value })} className="text-lg font-bold bg-transparent flex-1 text-slate-800 dark:text-slate-100 focus:outline-none border-b border-transparent focus:border-[--accent-500]"/>
                                <label className="text-sm flex items-center mx-4 text-slate-600 dark:text-slate-300 cursor-pointer"><input type="checkbox" checked={section.isScored} onChange={e => handleSectionChange(sIdx, { isScored: e.target.checked })} className="mr-2 h-4 w-4 rounded text-[--accent-600]"/>Scored</label>
                                <button onClick={() => handleDeleteItem('section', sIdx)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-white dark:hover:bg-slate-600 rounded-full transition-colors"><TrashIcon className="w-5 h-5"/></button>
                            </div>
                            <div className="pl-6 space-y-4 border-l-2 border-slate-200 dark:border-slate-600 ml-3">
                                {section.categories.map((cat, cIdx) => (
                                    <div key={cat.id} 
                                        className={`p-3 bg-white dark:bg-slate-700 rounded-md shadow-sm group transition-opacity ${draggingPath?.type === 'category' && draggingPath.path[0] === sIdx && draggingPath.path[1] === cIdx ? 'opacity-30' : ''}`}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, 'category', [sIdx, cIdx])}
                                        onDragEnter={(e) => handleDragEnter(e, 'category', [sIdx, cIdx])}
                                        onDragEnd={handleDragEnd}
                                        onDragOver={(e) => e.preventDefault()}
                                    >
                                        <div className="flex items-center mb-2 pb-2 border-b border-slate-100 dark:border-slate-600">
                                            <DragHandleIcon className="w-5 h-5 mr-2 text-slate-400 cursor-grab opacity-50 group-hover:opacity-100 transition-opacity" />
                                            <input type="text" value={cat.title} onChange={e => handleCategoryChange(sIdx, cIdx, { title: e.target.value })} className="font-semibold text-base bg-transparent flex-1 text-slate-800 dark:text-slate-100 focus:outline-none focus:text-[--accent-600]"/>
                                            <label className="text-xs flex items-center mx-3 text-slate-500 dark:text-slate-400 cursor-pointer"><input type="checkbox" checked={cat.isScored} onChange={e => handleCategoryChange(sIdx, cIdx, { isScored: e.target.checked })} className="mr-1"/>Scored</label>
                                            <button onClick={() => handleDeleteItem('category', sIdx, cIdx)} className="text-slate-400 hover:text-red-500"><TrashIcon className="w-4 h-4"/></button>
                                        </div>
                                        <ul className="space-y-2">
                                            {cat.questions.map((q, qIdx) => (
                                                <li key={q.id} 
                                                    className={`text-sm flex justify-between items-start p-2 rounded hover:bg-slate-50 dark:hover:bg-slate-600 group transition-opacity border border-transparent hover:border-slate-200 dark:hover:border-slate-500 ${draggingPath?.type === 'question' && draggingPath.path[0] === sIdx && draggingPath.path[1] === cIdx && draggingPath.path[2] === qIdx ? 'opacity-30' : ''}`}
                                                    draggable
                                                    onDragStart={(e) => handleDragStart(e, 'question', [sIdx, cIdx, qIdx])}
                                                    onDragEnter={(e) => handleDragEnter(e, 'question', [sIdx, cIdx, qIdx])}
                                                    onDragEnd={handleDragEnd}
                                                    onDragOver={(e) => e.preventDefault()}
                                                >
                                                    <div className="flex items-start flex-1 pr-4">
                                                        <DragHandleIcon className="w-4 h-4 mr-2 text-slate-400 cursor-grab opacity-0 group-hover:opacity-50 transition-opacity mt-0.5" />
                                                        <div>
                                                            <span className="text-slate-700 dark:text-slate-200 font-medium block">{q.text}</span>
                                                            {q.guidance && <span className="text-xs text-slate-400 italic truncate block max-w-md">{q.guidance.substring(0, 60)}{q.guidance.length > 60 ? '...' : ''}</span>}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => setModalState({isOpen: true, question: q, path: [sIdx, cIdx, qIdx]})} className="p-1 text-slate-400 hover:text-[--accent-600]"><PencilIcon className="w-4 h-4"/></button>
                                                        <button onClick={() => handleDeleteItem('question', sIdx, cIdx, qIdx)} className="p-1 text-slate-400 hover:text-red-500"><TrashIcon className="w-4 h-4"/></button>
                                                    </div>
                                                </li>
                                            ))}
                                             <button onClick={() => handleAddItem('question', sIdx, cIdx)} className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-[--accent-600] hover:bg-slate-50 dark:hover:bg-slate-600 rounded border-2 border-dashed border-slate-200 dark:border-slate-600 flex items-center justify-center transition-colors"><PlusCircleIcon className="w-4 h-4 mr-1"/>Add Question</button>
                                        </ul>
                                    </div>
                                ))}
                                <button onClick={() => handleAddItem('category', sIdx)} className="text-sm font-semibold text-slate-500 hover:text-[--accent-600] flex items-center px-2 py-1 rounded hover:bg-white dark:hover:bg-slate-700 transition-colors"><PlusCircleIcon className="w-5 h-5 mr-1"/>Add Category</button>
                            </div>
                        </div>
                    ))}
                    <div className="flex space-x-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <button onClick={() => handleAddItem('section')} className="flex-1 py-3 text-sm font-bold text-[--accent-600] bg-[--accent-50] dark:bg-[--accent-900/20] dark:text-[--accent-400] rounded-lg border-2 border-dashed border-[--accent-200] dark:border-[--accent-800] hover:bg-[--accent-100] dark:hover:bg-[--accent-900/40] flex items-center justify-center transition-colors"><PlusCircleIcon className="w-6 h-6 mr-2"/>Add New Section</button>
                        <button onClick={() => setImportModalOpen(true)} className="px-6 py-3 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 flex items-center justify-center transition-colors"><CloudArrowUpIcon className="w-6 h-6 mr-2"/>Import CSV</button>
                    </div>
                </div>

            </div>

             <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
                 <div>
                    {editedTemplate?.id && (
                        <button onClick={() => onDelete(editedTemplate.id as string)} className="text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 font-semibold flex items-center">
                            <TrashIcon className="w-4 h-4 mr-1"/> Delete Template
                        </button>
                    )}
                </div>
                <div className="flex items-center space-x-3">
                    <button onClick={onCancel} className="px-6 py-2 text-sm font-semibold rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200">Cancel</button>
                    <button onClick={handleSave} className="px-6 py-2 text-sm bg-[--accent-600] text-white font-semibold rounded-md hover:bg-[--accent-700] shadow-md">Save Template</button>
                </div>
            </div>
             <QuestionEditorModal isOpen={modalState.isOpen} question={modalState.question} onClose={() => setModalState({isOpen: false, question: null, path: []})} onSave={handleQuestionSave}/>
             <CSVImportModal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} onImport={onImportData} />
        </div>
    );
};
