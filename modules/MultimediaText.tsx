
import React, { useState, useRef } from 'react';
import { VantageMode, ContentBlock, BlockType, TextBlock, ImageBlock, IframeBlock, BannerBlock } from '../types';
import { DocumentTextIcon, PhotoIcon, CodeBracketIcon, MegaphoneIcon, TrashIcon, DragHandleIcon, PencilSquareIcon, CheckCircleIcon } from '../components/icons/IconComponents';
import { useSettings } from '../hooks/useSettings';
import { useModulePermissions } from '../hooks/useModulePermissions';
import { RichTextEditor } from '../components/RichTextEditor';

interface MultimediaTextProps {
  mode: VantageMode;
  data: { blocks?: ContentBlock[] };
  onDataChange: (data: { blocks: ContentBlock[] }) => void;
}

// --- EDITOR COMPONENTS ---
const BlockEditor: React.FC<{
    block: ContentBlock;
    updateBlock: (updates: Partial<ContentBlock>) => void;
}> = ({ block, updateBlock }) => {
    const { bannerStyles } = useSettings();
    const commonInputClass = "w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[--accent-500]";
    
    switch (block.type) {
        case 'text':
            return <RichTextEditor html={(block as TextBlock).content} onChange={content => updateBlock({ content })} />;
        case 'image':
            return <div className="space-y-2">
                <input type="text" value={(block as ImageBlock).url} onChange={e => updateBlock({ url: e.target.value })} className={commonInputClass} placeholder="Image URL..."/>
                <input type="text" value={(block as ImageBlock).caption} onChange={e => updateBlock({ caption: e.target.value })} className={commonInputClass} placeholder="Optional caption..."/>
            </div>;
        case 'iframe':
            return <input type="text" value={(block as IframeBlock).url} onChange={e => updateBlock({ url: e.target.value })} className={commonInputClass} placeholder="Embed URL (e.g., YouTube, Google Maps)..."/>
        case 'banner':
            const bannerBlock = block as BannerBlock;
            return <div className="space-y-2">
                <input type="text" value={bannerBlock.text} onChange={e => updateBlock({ text: e.target.value })} className={commonInputClass} placeholder="Banner text..."/>
                <select value={bannerBlock.styleId} onChange={e => updateBlock({ styleId: e.target.value })} className={commonInputClass}>
                    {bannerStyles.map(style => (
                        <option key={style.id} value={style.id}>{style.name}</option>
                    ))}
                </select>
            </div>;
        default:
            return null;
    }
};

// --- VIEWER COMPONENTS ---
const BlockViewer: React.FC<{ block: ContentBlock }> = ({ block }) => {
    const { bannerStyles } = useSettings();
    switch (block.type) {
        case 'text':
            return <div className="prose prose-sm dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: block.content }} />;
        case 'image':
            return <figure>
                <img src={block.url} alt={block.caption || 'Embedded image'} className="max-w-full rounded-lg mx-auto" />
                {block.caption && <figcaption className="text-center text-sm text-slate-500 dark:text-slate-400 mt-2">{block.caption}</figcaption>}
            </figure>;
        case 'iframe':
            return <div className="aspect-w-16 aspect-h-9">
                <iframe src={block.url} className="w-full h-80 border-0 rounded-lg" allowFullScreen title="Embedded Content" />
            </div>;
        case 'banner':
            const style = bannerStyles.find(s => s.id === block.styleId);
            if (!style) return <div className="p-4 border-l-4 rounded-r-lg bg-slate-100 border-slate-300 text-slate-800">{block.text}</div>;
            
            const color = style.color;
            const bgColor = `${color}20`; 
            const borderColor = color;
            
            return <div className={`p-4 border-l-4 rounded-r-lg`} style={{ backgroundColor: bgColor, borderColor: borderColor, color: color }}>
                <span className="dark:text-white/80" style={{color: ''}}>{block.text}</span>
            </div>;
        default:
            return null;
    }
};

// --- MAIN MODULE COMPONENT ---
export const MultimediaText: React.FC<MultimediaTextProps> = ({ mode, data, onDataChange }) => {
    const { bannerStyles } = useSettings();
    const { canEditModuleData } = useModulePermissions();
    const blocks = data?.blocks || [];
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const dragOverItem = useRef<string | null>(null);

    const updateBlocks = (newBlocks: ContentBlock[]) => {
        onDataChange({ blocks: newBlocks });
    };

    const addBlock = (type: BlockType) => {
        const id = `block-${Date.now()}`;
        let newBlock: ContentBlock;
        switch (type) {
            case 'text':
                newBlock = { id, type, content: '<p>Start writing here...</p>' };
                break;
            case 'image':
                newBlock = { id, type, url: '', caption: '' };
                break;
            case 'iframe':
                newBlock = { id, type, url: '' };
                break;
            case 'banner':
                newBlock = { id, type, text: '', styleId: bannerStyles[0]?.id || '' };
                break;
            default:
                return; 
        }
        updateBlocks([...blocks, newBlock]);
    };

    const updateBlock = (id: string, updates: Partial<ContentBlock>) => {
        updateBlocks(blocks.map(b => b.id === id ? { ...b, ...updates } as ContentBlock : b));
    };

    const removeBlock = (id: string) => {
        updateBlocks(blocks.filter(b => b.id !== id));
    };
    
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, id: string) => {
        setDraggingId(id);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragEnter = (id: string) => {
        dragOverItem.current = id;
    };
    
    const handleDragEnd = () => {
        if (draggingId && dragOverItem.current && draggingId !== dragOverItem.current) {
            const dragItemIndex = blocks.findIndex(b => b.id === draggingId);
            const hoverItemIndex = blocks.findIndex(b => b.id === dragOverItem.current);
            const newBlocks = [...blocks];
            const [draggedItem] = newBlocks.splice(dragItemIndex, 1);
            newBlocks.splice(hoverItemIndex, 0, draggedItem);
            updateBlocks(newBlocks);
        }
        setDraggingId(null);
        dragOverItem.current = null;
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
                {blocks.length > 0 ? (
                    blocks.map((block) => (
                        <div
                            key={block.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, block.id)}
                            onDragEnter={() => handleDragEnter(block.id)}
                            onDragEnd={handleDragEnd}
                            onDragOver={(e) => e.preventDefault()}
                            className={`flex items-start group transition-opacity ${draggingId === block.id ? 'opacity-50' : ''}`}
                        >
                            <div className="cursor-grab text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-2 mt-2">
                                <DragHandleIcon className="w-5 h-5" />
                            </div>
                            <div className="flex-1 p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg relative">
                                <button onClick={() => removeBlock(block.id)} className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                                <BlockEditor block={block} updateBlock={(updates) => updateBlock(block.id, updates)} />
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        <p className="text-sm text-slate-500 dark:text-slate-400">This module is empty.</p>
                    </div>
                )}
                <div className="flex flex-wrap gap-2 mt-6">
                    <button onClick={() => addBlock('text')} className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg">
                        <DocumentTextIcon className="w-4 h-4" /> Add Text
                    </button>
                    <button onClick={() => addBlock('image')} className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg">
                        <PhotoIcon className="w-4 h-4" /> Add Image
                    </button>
                    <button onClick={() => addBlock('iframe')} className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg">
                        <CodeBracketIcon className="w-4 h-4" /> Add Embed
                    </button>
                    <button onClick={() => addBlock('banner')} className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg">
                        <MegaphoneIcon className="w-4 h-4" /> Add Banner
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {blocks.length > 0 ? (
                blocks.map((block) => (
                    <div key={block.id} className="mb-4">
                        <BlockViewer block={block} />
                    </div>
                ))
            ) : (
                <div className="text-center py-8">
                    <p className="text-sm text-slate-500 dark:text-slate-400">This module is empty.</p>
                </div>
            )}
            {canEditModuleData && (
                <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 text-sm rounded-lg mt-4">
                    <PencilSquareIcon className="w-4 h-4" /> Edit
                </button>
            )}
        </div>
    );
};