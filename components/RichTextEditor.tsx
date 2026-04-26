
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { BoldIcon, ItalicIcon, UnderlineIcon, StrikethroughIcon, PaintBrushIcon, AlignLeftIcon, AlignCenterIcon, AlignRightIcon, ListBulletIcon, ListOrderedIcon } from './icons/IconComponents';

export const RichTextEditor: React.FC<{ html: string; onChange: (html: string) => void }> = ({ html, onChange }) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const colorInputRef = useRef<HTMLInputElement>(null);
    const [isFocused, setIsFocused] = useState(false);

    const handleToolbarMouseDown = (e: React.MouseEvent) => {
        e.preventDefault();
    };

    const execCommand = useCallback((command: string, value?: string) => {
        if (editorRef.current) {
            editorRef.current.focus();
            document.execCommand(command, false, value);
        }
    }, []);

    const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        execCommand('foreColor', e.target.value);
    };

    const handleHeadingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        execCommand('formatBlock', e.target.value);
    }
    
    // Sync HTML content manually to prevent cursor jumping
    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== html) {
            editorRef.current.innerHTML = html;
        }
    }, [html]);

    const handleInput = () => {
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    return (
        <div className="relative">
            {isFocused && (
                <div className="sticky top-2 z-10 flex items-center flex-wrap gap-1 p-1.5 bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md mb-2 w-full shadow-sm">
                    <select onChange={handleHeadingChange} onMouseDown={handleToolbarMouseDown} className="p-1.5 text-xs rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none text-slate-800 dark:text-slate-200">
                        <option value="p">Paragraph</option>
                        <option value="h1">Heading 1</option>
                        <option value="h2">Heading 2</option>
                        <option value="h3">Heading 3</option>
                    </select>
                    <div className="w-px h-5 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('bold')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><BoldIcon className="w-4 h-4" /></button>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('italic')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><ItalicIcon className="w-4 h-4" /></button>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('underline')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><UnderlineIcon className="w-4 h-4" /></button>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('strikeThrough')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><StrikethroughIcon className="w-4 h-4" /></button>
                    <div className="w-px h-5 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                     <div className="relative" onMouseDown={handleToolbarMouseDown}>
                        <button onClick={() => colorInputRef.current?.click()} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><PaintBrushIcon className="w-4 h-4" /></button>
                        <input type="color" ref={colorInputRef} onChange={handleColorChange} className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"/>
                    </div>
                    <div className="w-px h-5 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('justifyLeft')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><AlignLeftIcon className="w-4 h-4" /></button>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('justifyCenter')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><AlignCenterIcon className="w-4 h-4" /></button>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('justifyRight')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><AlignRightIcon className="w-4 h-4" /></button>
                    <div className="w-px h-5 bg-slate-300 dark:bg-slate-600 mx-1"></div>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('insertUnorderedList')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><ListBulletIcon className="w-4 h-4" /></button>
                    <button onMouseDown={handleToolbarMouseDown} onClick={() => execCommand('insertOrderedList')} className="p-1.5 rounded hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"><ListOrderedIcon className="w-4 h-4" /></button>
                </div>
            )}
            <div
                ref={editorRef}
                contentEditable
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onInput={handleInput}
                className="prose prose-sm dark:prose-invert max-w-none w-full p-3 bg-slate-50 dark:bg-slate-700/80 border border-slate-200 dark:border-slate-600 rounded-md min-h-[120px] focus:outline-none focus:ring-2 focus:ring-[--accent-500]"
            />
        </div>
    );
};
